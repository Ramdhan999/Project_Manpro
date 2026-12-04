import crypto from "crypto";
import { NextResponse } from "next/server";
import { sha256Base64Url } from "@/lib/crypto";
import {
  getOidcClientId,
  getRequestOrigin,
  OIDC_TX_COOKIE,
  signOidcTransactionCookie,
} from "@/lib/oidc";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const state = crypto.randomBytes(24).toString("base64url");
  const nonce = crypto.randomBytes(24).toString("base64url");
  const codeVerifier = crypto.randomBytes(48).toString("base64url");
  const codeChallenge = sha256Base64Url(codeVerifier);

  const txJwt = await signOidcTransactionCookie({
    state,
    nonce,
    codeVerifier,
    provider: "local_oidc",
  });

  const authorizeUrl = new URL("/sso/authorize", origin);
  authorizeUrl.searchParams.set("client_id", getOidcClientId());
  authorizeUrl.searchParams.set("redirect_uri", `${origin}/api/auth/oidc/callback`);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", "openid profile email role");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("nonce", nonce);
  authorizeUrl.searchParams.set("code_challenge", codeChallenge);
  authorizeUrl.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(OIDC_TX_COOKIE, txJwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
