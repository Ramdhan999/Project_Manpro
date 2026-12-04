import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSessionToken } from "@/lib/auth";
import {
  exchangeAuthorizationCode,
  getOidcClientId,
  getRequestOrigin,
  OIDC_TX_COOKIE,
  verifyOidcJwt,
  verifyOidcTransactionCookie,
} from "@/lib/oidc";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const oauthError = url.searchParams.get("error");

  const redirectError = (msg: string) => {
    const target = new URL("/login-bk", origin);
    target.searchParams.set("error", msg);
    const res = NextResponse.redirect(target);
    res.cookies.delete(OIDC_TX_COOKIE);
    return res;
  };

  if (oauthError) {
    return redirectError(`Autentikasi SSO dibatalkan (${oauthError}).`);
  }

  const txCookie = cookies().get(OIDC_TX_COOKIE)?.value;
  const tx = txCookie ? await verifyOidcTransactionCookie(txCookie) : null;

  if (!tx || !state || tx.state !== state || tx.provider !== "local_oidc") {
    await logAuditEvent({
      req,
      actor: { email: "anonymous", role: "guest" },
      action: "OIDC_CSRF_STATE_MISMATCH",
      resourceType: "OIDCCallback",
      status: "ALERT",
      details: { reason: "State parameter tidak cocok atau sesi OIDC kedaluwarsa" },
    });
    return redirectError("Verifikasi parameter CSRF state OIDC gagal. Silakan ulangi masuk SSO.");
  }

  if (!code) {
    return redirectError("Authorization code OIDC tidak ditemukan.");
  }

  const clientId = getOidcClientId();
  const redirectUri = `${origin}/api/auth/oidc/callback`;
  const issuer = `${origin}/api/oidc`;

  const exchange = await exchangeAuthorizationCode({
    req,
    code,
    clientId,
    redirectUri,
    codeVerifier: tx.codeVerifier,
    issuer,
  });

  if (!exchange.ok) {
    return redirectError(exchange.errorDescription);
  }

  // Verifikasi penuh id_token RS256 menggunakan JWKS publik + validasi nonce anti-replay
  let idClaims;
  try {
    idClaims = await verifyOidcJwt(exchange.tokenResponse.id_token, issuer, clientId);
    if (idClaims.nonce !== tx.nonce) {
      throw new Error("Nonce mismatch");
    }
  } catch (err) {
    await logAuditEvent({
      req,
      actor: { id: exchange.user.id, email: exchange.user.email, role: exchange.user.role },
      action: "OIDC_ID_TOKEN_INVALID",
      resourceType: "OIDCCallback",
      status: "ALERT",
      details: { reason: "RS256 signature atau nonce gagal diverifikasi" },
    });
    return redirectError("Verifikasi ID Token OIDC gagal.");
  }

  const sessionToken = await createSessionToken({
    id: exchange.user.id,
    name: exchange.user.name,
    email: exchange.user.email,
    role: exchange.user.role,
    school: exchange.user.school,
    assignedGrades: exchange.user.assignedGrades,
    isActive: exchange.user.isActive,
    authMethod: "oidc_smkn4",
  });

  await logAuditEvent({
    req,
    actor: { id: exchange.user.id, email: exchange.user.email, role: exchange.user.role },
    action: "OIDC_LOGIN_SUCCESS",
    resourceType: "SessionBK",
    resourceId: String(exchange.user.id),
    status: "SUCCESS",
    details: { sub: String(idClaims.sub || ""), method: "Authorization Code + PKCE (RS256)" },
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
}
