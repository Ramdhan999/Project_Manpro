import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { createSessionToken } from "@/lib/auth";
import { getRequestOrigin, OIDC_TX_COOKIE, verifyOidcTransactionCookie } from "@/lib/oidc";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const googleClientId = process.env.GOOGLE_CLIENT_ID || "";
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || "";

  const redirectError = (msg: string) => {
    const target = new URL("/login-bk", origin);
    target.searchParams.set("error", msg);
    const res = NextResponse.redirect(target);
    res.cookies.delete(OIDC_TX_COOKIE);
    return res;
  };

  if (!googleClientId || !googleClientSecret) {
    return redirectError("Google OAuth 2.0 belum dikonfigurasi.");
  }

  const txCookie = cookies().get(OIDC_TX_COOKIE)?.value;
  const tx = txCookie ? await verifyOidcTransactionCookie(txCookie) : null;

  if (!tx || !state || tx.state !== state || tx.provider !== "google") {
    await logAuditEvent({
      req,
      actor: { email: "anonymous", role: "guest" },
      action: "GOOGLE_OIDC_CSRF_BLOCKED",
      resourceType: "GoogleOAuthCallback",
      status: "ALERT",
    });
    return redirectError("Parameter state Google OAuth tidak valid.");
  }

  if (!code) {
    return redirectError("Kode otorisasi Google tidak ditemukan.");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: googleClientId,
        client_secret: googleClientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
        code_verifier: tx.codeVerifier,
      }),
    });

    const tokenJson = await tokenRes.json();
    if (!tokenRes.ok || !tokenJson.id_token) {
      return redirectError("Pertukaran token Google OAuth gagal.");
    }

    const { payload } = await jwtVerify(tokenJson.id_token, GOOGLE_JWKS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: googleClientId,
    });

    if (payload.nonce !== tx.nonce || !payload.email || payload.email_verified !== true) {
      return redirectError("Verifikasi ID Token / email Google gagal.");
    }

    const email = String(payload.email).toLowerCase();
    const user = await prisma.userBK.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      await logAuditEvent({
        req,
        actor: { email, role: "guest" },
        action: "GOOGLE_OIDC_UNAUTHORIZED",
        resourceType: "UserBK",
        status: "DENIED",
        details: { reason: "Email Google tidak terdaftar sebagai akun BK aktif" },
      });
      return redirectError("Email Google Anda tidak terdaftar sebagai pengelola BK aktif.");
    }

    await prisma.userBK.update({
      where: { id: user.id },
      data: {
        oauthSubject: String(payload.sub || ""),
        oauthProvider: "google",
      },
    });

    const sessionToken = await createSessionToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      school: user.school,
      assignedGrades: user.assignedGrades,
      isActive: user.isActive,
      authMethod: "google_oauth",
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "GOOGLE_OIDC_LOGIN_SUCCESS",
      resourceType: "SessionBK",
      resourceId: String(user.id),
      status: "SUCCESS",
    });

    const response = NextResponse.redirect(new URL("/guru-bk", origin));
    response.cookies.delete(OIDC_TX_COOKIE);
    response.cookies.set("arah_bk_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    return response;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return redirectError("Gagal memproses login Google OAuth 2.0.");
  }
}
