import fs from "fs";
import path from "path";
import crypto from "crypto";
import { SignJWT, jwtVerify, exportJWK, importJWK, createLocalJWKSet, JWK } from "jose";
import { prisma } from "@/lib/prisma";
import { sha256Base64Url } from "@/lib/crypto";
import { logAuditEvent } from "@/lib/audit";

const JWKS_FILE_PATH = path.join(process.cwd(), ".oidc-jwks.json");

interface StoredKeyPair {
  kid: string;
  privateJwk: JWK;
  publicJwk: JWK;
}

let cachedKeys: StoredKeyPair | null = null;

async function getOrCreateRsaKeys(): Promise<StoredKeyPair> {
  if (cachedKeys) return cachedKeys;

  // Support persistent RSA keypair via env var for serverless platforms (Vercel)
  if (process.env.OIDC_JWKS_JSON) {
    try {
      const raw = JSON.parse(process.env.OIDC_JWKS_JSON) as StoredKeyPair;
      if (raw?.kid && raw?.privateJwk && raw?.publicJwk) {
        cachedKeys = raw;
        return cachedKeys;
      }
    } catch (err) {
      console.warn("Gagal parsing OIDC_JWKS_JSON:", err);
    }
  }

  if (fs.existsSync(JWKS_FILE_PATH)) {
    try {
      const raw = JSON.parse(fs.readFileSync(JWKS_FILE_PATH, "utf8")) as StoredKeyPair;
      if (raw?.kid && raw?.privateJwk && raw?.publicJwk) {
        cachedKeys = raw;
        return cachedKeys;
      }
    } catch {
      // Regenerate if corrupted
    }
  }

  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });

  const kid = "arah-oidc-rs256-2026";
  const privateJwk = await exportJWK(privateKey);
  privateJwk.kid = kid;
  privateJwk.alg = "RS256";
  privateJwk.use = "sig";

  const publicJwk = await exportJWK(publicKey);
  publicJwk.kid = kid;
  publicJwk.alg = "RS256";
  publicJwk.use = "sig";

  cachedKeys = { kid, privateJwk, publicJwk };
  try {
    fs.writeFileSync(JWKS_FILE_PATH, JSON.stringify(cachedKeys, null, 2), "utf8");
  } catch (err) {
    console.warn("Tidak dapat menyimpan cache .oidc-jwks.json:", err);
  }

  return cachedKeys;
}

export async function getOidcPublicJwks() {
  const { publicJwk } = await getOrCreateRsaKeys();
  return { keys: [publicJwk] };
}

export function getOidcClientId(): string {
  return process.env.OIDC_CLIENT_ID || "arah-web-client";
}

export function getRequestOrigin(req: Request): string {
  const url = new URL(req.url);
  const proto = req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "") || "http";
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host;
  return `${proto}://${host}`;
}

export function isAllowedRedirectUri(redirectUri: string, req: Request): boolean {
  try {
    const parsed = new URL(redirectUri);
    const reqOrigin = getRequestOrigin(req);
    const allowedOrigins = new Set([
      reqOrigin,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ]);

    return allowedOrigins.has(parsed.origin) && parsed.pathname === "/api/auth/oidc/callback";
  } catch {
    return false;
  }
}

export function verifyPkceS256(codeVerifier: string, storedChallenge: string): boolean {
  if (!codeVerifier || codeVerifier.length < 43 || codeVerifier.length > 128) {
    return false;
  }
  const computed = sha256Base64Url(codeVerifier);
  const a = Buffer.from(computed);
  const b = Buffer.from(storedChallenge);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function signOidcIdToken(params: {
  issuer: string;
  audience: string;
  nonce?: string | null;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    school: string;
    assignedGrades: string;
    oauthSubject?: string | null;
  };
}): Promise<string> {
  const { kid, privateJwk } = await getOrCreateRsaKeys();
  const key = await importJWK(privateJwk, "RS256");

  const subject = params.user.oauthSubject || `smkn4-bk-${params.user.id}`;
  return await new SignJWT({
    sub: subject,
    name: params.user.name,
    email: params.user.email,
    email_verified: true,
    role: params.user.role,
    school: params.user.school,
    assigned_grades: params.user.assignedGrades,
    ...(params.nonce ? { nonce: params.nonce } : {}),
  })
    .setProtectedHeader({ alg: "RS256", kid, typ: "JWT" })
    .setIssuer(params.issuer)
    .setAudience(params.audience)
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(key);
}

export async function signOidcAccessToken(params: {
  issuer: string;
  audience: string;
  scope: string;
  userId: number;
  email: string;
  role: string;
}): Promise<string> {
  const { kid, privateJwk } = await getOrCreateRsaKeys();
  const key = await importJWK(privateJwk, "RS256");

  return await new SignJWT({
    sub: `smkn4-bk-${params.userId}`,
    uid: params.userId,
    email: params.email,
    role: params.role,
    scope: params.scope,
    token_use: "access",
  })
    .setProtectedHeader({ alg: "RS256", kid, typ: "at+jwt" })
    .setIssuer(params.issuer)
    .setAudience(params.audience)
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(key);
}

export async function verifyOidcJwt(token: string, expectedIssuer?: string, expectedAudience?: string) {
  const jwks = await getOidcPublicJwks();
  const keySet = createLocalJWKSet(jwks);
  const { payload } = await jwtVerify(token, keySet, {
    algorithms: ["RS256"],
    ...(expectedIssuer ? { issuer: expectedIssuer } : {}),
    ...(expectedAudience ? { audience: expectedAudience } : {}),
  });
  return payload;
}

export async function exchangeAuthorizationCode(params: {
  req?: Request;
  code: string;
  clientId: string;
  redirectUri: string;
  codeVerifier: string;
  issuer: string;
}) {
  const authCode = await prisma.oAuthAuthorizationCode.findUnique({
    where: { code: params.code },
  });

  if (!authCode) {
    return { ok: false as const, status: 400, error: "invalid_grant", errorDescription: "Authorization code tidak ditemukan." };
  }

  if (authCode.used) {
    await logAuditEvent({
      req: params.req,
      actor: { email: `client:${params.clientId}`, role: "oauth_client" },
      action: "OIDC_CODE_REPLAY_BLOCKED",
      resourceType: "OAuthAuthorizationCode",
      resourceId: params.code.slice(0, 10),
      status: "ALERT",
      details: { reason: "Authorization code replay attempt blocked" },
    });
    return { ok: false as const, status: 400, error: "invalid_grant", errorDescription: "Authorization code sudah pernah digunakan (replay terdeteksi)." };
  }

  if (new Date() > authCode.expiresAt) {
    return { ok: false as const, status: 400, error: "invalid_grant", errorDescription: "Authorization code sudah kedaluwarsa." };
  }

  if (authCode.clientId !== params.clientId || authCode.redirectUri !== params.redirectUri) {
    await logAuditEvent({
      req: params.req,
      actor: { email: `client:${params.clientId}`, role: "oauth_client" },
      action: "OIDC_CLIENT_MISMATCH",
      resourceType: "OAuthAuthorizationCode",
      resourceId: params.code.slice(0, 10),
      status: "ALERT",
      details: { expectedRedirect: authCode.redirectUri, givenRedirect: params.redirectUri },
    });
    return { ok: false as const, status: 400, error: "invalid_grant", errorDescription: "client_id atau redirect_uri tidak cocok." };
  }

  if (!verifyPkceS256(params.codeVerifier, authCode.codeChallenge)) {
    await logAuditEvent({
      req: params.req,
      actor: { email: `client:${params.clientId}`, role: "oauth_client" },
      action: "OIDC_PKCE_MISMATCH",
      resourceType: "OAuthAuthorizationCode",
      resourceId: params.code.slice(0, 10),
      status: "ALERT",
      details: { reason: "PKCE S256 verification failed" },
    });
    return { ok: false as const, status: 400, error: "invalid_grant", errorDescription: "Verifikasi PKCE code_verifier gagal." };
  }

  // Tandai single-use code sudah terpakai
  await prisma.oAuthAuthorizationCode.update({
    where: { code: params.code },
    data: { used: true },
  });

  const user = await prisma.userBK.findUnique({
    where: { id: authCode.userId },
  });

  if (!user || !user.isActive) {
    return { ok: false as const, status: 403, error: "access_denied", errorDescription: "Akun pengguna tidak aktif atau tidak ditemukan." };
  }

  const [idToken, accessToken] = await Promise.all([
    signOidcIdToken({
      issuer: params.issuer,
      audience: params.clientId,
      nonce: authCode.nonce,
      user,
    }),
    signOidcAccessToken({
      issuer: params.issuer,
      audience: params.clientId,
      scope: authCode.scope,
      userId: user.id,
      email: user.email,
      role: user.role,
    }),
  ]);

  await logAuditEvent({
    req: params.req,
    actor: { id: user.id, email: user.email, role: user.role },
    action: "OIDC_TOKEN_ISSUED",
    resourceType: "OIDCToken",
    resourceId: String(user.id),
    status: "SUCCESS",
    details: { clientId: params.clientId, scope: authCode.scope, pkce: "S256" },
  });

  return {
    ok: true as const,
    user,
    nonce: authCode.nonce,
    tokenResponse: {
      access_token: accessToken,
      id_token: idToken,
      token_type: "Bearer",
      expires_in: 7200,
      scope: authCode.scope,
    },
  };
}

// Signed Transaction Cookie untuk OIDC Client (anti-CSRF state + nonce + code_verifier)
export const OIDC_TX_COOKIE = "arah_oidc_tx";

function getTxSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "arah_default_super_secret_smkn4_padalarang_key_2026";
  return new TextEncoder().encode(`${secret}_oidc_tx`);
}

export interface OidcTransaction {
  state: string;
  nonce: string;
  codeVerifier: string;
  provider: "local_oidc" | "google";
}

export async function signOidcTransactionCookie(tx: OidcTransaction): Promise<string> {
  return await new SignJWT({ ...tx })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getTxSecret());
}

export async function verifyOidcTransactionCookie(token: string): Promise<OidcTransaction | null> {
  try {
    const { payload } = await jwtVerify(token, getTxSecret());
    return {
      state: String(payload.state || ""),
      nonce: String(payload.nonce || ""),
      codeVerifier: String(payload.codeVerifier || ""),
      provider: payload.provider === "google" ? "google" : "local_oidc",
    };
  } catch {
    return null;
  }
}
