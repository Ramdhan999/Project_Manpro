import crypto from "crypto";
import { NextResponse } from "next/server";
import { sha256Base64Url } from "@/lib/crypto";
import { getRequestOrigin, OIDC_TX_COOKIE, signOidcTransactionCookie } from "@/lib/oidc";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!googleClientId || !googleClientSecret) {
    const target = new URL("/login-bk", origin);
    target.searchParams.set(
      "error",
      "Google OAuth 2.0 belum dikonfigurasi pada .env (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET). Gunakan SSO OIDC SMKN 4 untuk pengujian langsung."
    );
    return NextResponse.redirect(target);
  }

  const state = crypto.randomBytes(24).toString("base64url");
  const nonce = crypto.randomBytes(24).toString("base64url");
  const codeVerifier = crypto.randomBytes(48).toString("base64url");
  const codeChallenge = sha256Base64Url(codeVerifier);

  const txJwt = await signOidcTransactionCookie({
    state,
    nonce,
    codeVerifier,
    provider: "google",
  });

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", googleClientId);
  googleAuthUrl.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("nonce", nonce);
  googleAuthUrl.searchParams.set("code_challenge", codeChallenge);
  googleAuthUrl.searchParams.set("code_challenge_method", "S256");
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleAuthUrl);
  response.cookies.set(OIDC_TX_COOKIE, txJwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
