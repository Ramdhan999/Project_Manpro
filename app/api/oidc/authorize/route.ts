import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOidcClientId, isAllowedRedirectUri } from "@/lib/oidc";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin (CSRF blocked)." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(`oidc_authorize:${ip}`, 10, 5 * 60 * 1000);
    if (!rl.allowed) {
      await logAuditEvent({
        req,
        actor: { email: "anonymous", role: "guest" },
        action: "RATE_LIMIT_TRIGGERED",
        resourceType: "OIDCAuthorize",
        status: "ALERT",
        details: { retryAfterSec: rl.retryAfterSec },
      });
      return NextResponse.json(
        { error: `Terlalu banyak percobaan SSO. Coba lagi dalam ${rl.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      clientId,
      redirectUri,
      responseType,
      scope,
      state,
      nonce,
      codeChallenge,
      codeChallengeMethod,
      email,
      password,
    } = body as Record<string, string | undefined>;

    if (clientId !== getOidcClientId()) {
      await logAuditEvent({
        req,
        actor: { email: email || "unknown", role: "guest" },
        action: "OIDC_AUTHORIZE_DENIED",
        resourceType: "OAuthClient",
        resourceId: clientId,
        status: "ALERT",
        details: { reason: "Invalid client_id" },
      });
      return NextResponse.json({ error: "client_id OAuth tidak terdaftar." }, { status: 400 });
    }

    if (!redirectUri || !isAllowedRedirectUri(redirectUri, req)) {
      await logAuditEvent({
        req,
        actor: { email: email || "unknown", role: "guest" },
        action: "OIDC_OPEN_REDIRECT_BLOCKED",
        resourceType: "OAuthClient",
        resourceId: clientId,
        status: "ALERT",
        details: { attemptedRedirectUri: redirectUri || "" },
      });
      return NextResponse.json(
        { error: "redirect_uri tidak masuk daftar putih (Open Redirect dicegah)." },
        { status: 400 }
      );
    }

    if (responseType !== "code" || !scope?.split(/\s+/).includes("openid")) {
      return NextResponse.json(
        { error: "response_type wajib 'code' dan scope wajib mengandung 'openid'." },
        { status: 400 }
      );
    }

    if (!state || state.length < 16 || !nonce || nonce.length < 16) {
      return NextResponse.json(
        { error: "Parameter keamanan state dan nonce wajib minimal 16 karakter." },
        { status: 400 }
      );
    }

    if (!codeChallenge || codeChallenge.length < 43 || codeChallengeMethod !== "S256") {
      return NextResponse.json(
        { error: "PKCE S256 (code_challenge & code_challenge_method=S256) wajib digunakan." },
        { status: 400 }
      );
    }

    if (!email?.trim() || !password) {
      return NextResponse.json({ error: "Email dan kata sandi wajib diisi." }, { status: 400 });
    }

    const user = await prisma.userBK.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      await logAuditEvent({
        req,
        actor: { email: email.trim().toLowerCase(), role: "guest" },
        action: "OIDC_LOGIN_FAILED",
        resourceType: "UserBK",
        status: "DENIED",
        details: { reason: "Invalid credentials via OIDC" },
      });
      return NextResponse.json({ error: "Email atau kata sandi SSO tidak valid." }, { status: 401 });
    }

    if (!user.isActive) {
      await logAuditEvent({
        req,
        actor: { id: user.id, email: user.email, role: user.role },
        action: "ABAC_DENIED",
        resourceType: "OIDCAuthorize",
        status: "DENIED",
        details: { reason: "Akun nonaktif (isActive=false)" },
      });
      return NextResponse.json({ error: "Akun Guru BK sedang dinonaktifkan oleh Koordinator." }, { status: 403 });
    }

    const code = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 90 * 1000); // 90 detik single-use

    await prisma.oAuthAuthorizationCode.create({
      data: {
        code,
        clientId,
        redirectUri,
        userId: user.id,
        scope,
        nonce,
        codeChallenge,
        codeChallengeMethod: "S256",
        expiresAt,
      },
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "OIDC_AUTHORIZE_GRANTED",
      resourceType: "OAuthAuthorizationCode",
      resourceId: code.slice(0, 10),
      status: "SUCCESS",
      details: { clientId, scope, pkce: "S256" },
    });

    const target = new URL(redirectUri);
    target.searchParams.set("code", code);
    target.searchParams.set("state", state);

    return NextResponse.json({
      success: true,
      redirectTo: target.toString(),
    });
  } catch (error) {
    console.error("OIDC authorize error:", error);
    return NextResponse.json({ error: "Kesalahan internal OIDC Authorize." }, { status: 500 });
  }
}
