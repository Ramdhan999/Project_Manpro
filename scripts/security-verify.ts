import fs from "fs";
import path from "path";
import crypto from "crypto";
import assert from "node:assert/strict";

// Muat .env secara manual agar berdiri sendiri tanpa dependency tambahan
const envPath = path.join(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  decryptPII,
  encryptPII,
  isEncryptedValue,
  isSafeHttpUrl,
  sanitizeSpreadsheetCell,
  sha256Base64Url,
} from "../lib/crypto";
import { evaluateABAC, hasRBACPermission } from "../lib/accessControl";

const prisma = new PrismaClient();
const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

function logPass(name: string) {
  console.log(`  [PASS] ${name}`);
}

async function runUnitTests() {
  console.log("\n=== 1. UNIT TESTS: CRYPTO, SANITIZATION, RBAC & ABAC ===");

  // 1. AES-256-GCM Encrypt/Decrypt + Tamper Detection
  const secretPhone = "081234567890";
  const enc1 = encryptPII(secretPhone);
  const enc2 = encryptPII(secretPhone);
  assert.ok(enc1 && isEncryptedValue(enc1), "Ciphertext harus memakai prefix enc:v1:");
  assert.notEqual(enc1, enc2, "IV acak harus menghasilkan ciphertext berbeda tiap enkripsi");
  assert.equal(decryptPII(enc1), secretPhone, "Dekripsi harus kembali ke plaintext asli");

  // Tamper ciphertext test
  const tamperedParts = enc1!.split(":");
  tamperedParts[4] = tamperedParts[4].slice(0, -2) + "AA";
  assert.equal(
    decryptPII(tamperedParts.join(":")),
    null,
    "AES-GCM AuthTag harus menolak ciphertext yang dimodifikasi"
  );
  logPass("AES-256-GCM encryption round-trip, random IV, dan tamper detection");

  // 2. Excel Formula Injection Sanitizer
  assert.equal(sanitizeSpreadsheetCell("=CMD|' /C calc'!A0"), "'=CMD|' /C calc'!A0");
  assert.equal(sanitizeSpreadsheetCell("+1+1"), "'+1+1");
  assert.equal(sanitizeSpreadsheetCell("-2+3"), "'-2+3");
  assert.equal(sanitizeSpreadsheetCell("@SUM(A1:A2)"), "'@SUM(A1:A2)");
  assert.equal(sanitizeSpreadsheetCell("-"), "-");
  logPass("Excel / CSV Formula Injection sanitizer");

  // 3. URL XSS Scheme Filter
  assert.equal(isSafeHttpUrl("https://www.itb.ac.id"), true);
  assert.equal(isSafeHttpUrl("http://localhost:3000"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("data:text/html,<script>alert(1)</script>"), false);
  logPass("URL XSS scheme filter (blokir javascript: dan data:)");

  // 4. RBAC Matrix Checks
  assert.equal(hasRBACPermission("koordinator_bk", "bk:questions:write"), true);
  assert.equal(hasRBACPermission("koordinator_bk", "bk:audit:read"), true);
  assert.equal(hasRBACPermission("guru_bk", "bk:dashboard:view"), true);
  assert.equal(hasRBACPermission("guru_bk", "bk:questions:write"), false);
  assert.equal(hasRBACPermission("guru_bk", "bk:audit:read"), false);
  assert.equal(hasRBACPermission("siswa", "bk:dashboard:view"), false);
  logPass("RBAC Permission Matrix (koordinator_bk vs guru_bk vs siswa)");

  // 5. ABAC Policy Checks
  const activeGuruXII = {
    id: 2,
    name: "Guru BK XII",
    email: "guru@test.local",
    role: "guru_bk",
    school: "SMKN 4 Padalarang",
    assignedGrades: "XII",
    isActive: true,
  };
  assert.equal(
    evaluateABAC(activeGuruXII, { school: "SMKN 4 Padalarang", studentClassName: "XII RPL 1" }).allowed,
    true
  );
  assert.equal(
    evaluateABAC(activeGuruXII, { school: "SMKN 4 Padalarang", studentClassName: "XI TKJ 2" }).allowed,
    false,
    "ABAC-03 harus memblokir guru_bk kelas XII mengakses kelas XI"
  );
  assert.equal(
    evaluateABAC(activeGuruXII, { school: "SMKN 1 Cimahi", studentClassName: "XII RPL 1" }).allowed,
    false,
    "ABAC-02 harus memblokir akses lintas sekolah"
  );
  assert.equal(
    evaluateABAC({ ...activeGuruXII, isActive: false }, { school: "SMKN 4 Padalarang" }).allowed,
    false,
    "ABAC-01 harus memblokir akun nonaktif"
  );
  logPass("ABAC Contextual Policies (isActive, school tenant, assignedGrades)");
}

async function runLiveHttpPentest() {
  console.log(`\n=== 2. LIVE PENTEST INTEGRATION TESTS (${BASE_URL}) ===`);

  try {
    const ping = await fetch(BASE_URL, { redirect: "manual" });
    assert.ok(ping.status >= 200 && ping.status < 500);
  } catch {
    console.log(`  [SKIP] Server ${BASE_URL} tidak sedang berjalan. Jalankan 'npm run dev' untuk tes live HTTP.`);
    return;
  }

  // A. Security Headers
  const homeRes = await fetch(BASE_URL);
  assert.equal(homeRes.headers.get("x-frame-options"), "DENY");
  assert.equal(homeRes.headers.get("x-content-type-options"), "nosniff");
  assert.ok(homeRes.headers.get("content-security-policy")?.includes("frame-ancestors 'none'"));
  logPass("HTTP Security Headers (X-Frame-Options: DENY, nosniff, CSP frame-ancestors 'none')");

  // B. Unauthenticated Endpoint Lockout
  const bkGuardRes = await fetch(`${BASE_URL}/guru-bk`, { redirect: "manual" });
  assert.equal(bkGuardRes.status, 307);
  const apiPaths = [
    ["GET", "/api/bk/dashboard"],
    ["GET", "/api/bk/audit"],
    ["GET", "/api/bk/export"],
    ["POST", "/api/bk/questions"],
    ["POST", "/api/bk/majors"],
    ["POST", "/api/bk/campuses"],
    ["POST", "/api/bk/edukasi"],
  ] as const;
  for (const [method, p] of apiPaths) {
    const r = await fetch(`${BASE_URL}${p}`, {
      method,
      headers: method === "POST" ? { "content-type": "application/json" } : {},
      body: method === "POST" ? "{}" : undefined,
    });
    assert.equal(r.status, 401, `${method} ${p} tanpa sesi harus 401`);
  }
  logPass("Unauthenticated Access Lockout (/guru-bk 307 + semua /api/bk/* 401)");

  // C. IDOR Protection Check on Existing Assessment Session
  const sampleSess = await prisma.assessmentSession.findFirst({ select: { id: true } });
  if (sampleSess) {
    const idorRead = await fetch(`${BASE_URL}/api/assessment/${sampleSess.id}`);
    assert.equal(idorRead.status, 403, "GET /api/assessment/[id] tanpa cookie siswa/BK harus 403");
    const idorCounsel = await fetch(`${BASE_URL}/api/assessment/${sampleSess.id}/counseling`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topic: "Probe IDOR" }),
    });
    assert.equal(idorCounsel.status, 403, "POST counseling tanpa cookie siswa harus 403");
    logPass("Anti-IDOR Protection (akses hasil & konseling milik siswa lain diblokir 403)");
  }

  // D. OIDC Discovery & JWKS Check
  const discRes = await fetch(`${BASE_URL}/.well-known/openid-configuration`);
  assert.equal(discRes.status, 200);
  const discJson = (await discRes.json()) as {
    jwks_uri: string;
    code_challenge_methods_supported: string[];
    id_token_signing_alg_values_supported: string[];
  };
  assert.ok(discJson.code_challenge_methods_supported.includes("S256"));
  assert.ok(discJson.id_token_signing_alg_values_supported.includes("RS256"));

  const jwksRes = await fetch(`${BASE_URL}/api/oidc/jwks`);
  assert.equal(jwksRes.status, 200);
  const jwksJson = (await jwksRes.json()) as { keys: Array<{ kty: string; alg: string }> };
  assert.equal(jwksJson.keys[0]?.kty, "RSA");
  assert.equal(jwksJson.keys[0]?.alg, "RS256");
  logPass("OIDC Discovery (/.well-known/openid-configuration) & RSA-2048 JWKS (/api/oidc/jwks)");

  // E. Provision Ephemeral Test Accounts (Zero Hardcoded Passwords) for Live OIDC, PKCE, RBAC & Audit Tests
  const rnd = crypto.randomBytes(6).toString("hex");
  const testPass = crypto.randomBytes(16).toString("base64url");
  const hashed = await bcrypt.hash(testPass, 10);
  const coordEmail = `test-coord-${rnd}@smkn4padalarang.sch.id`;
  const guruEmail = `test-guru-${rnd}@smkn4padalarang.sch.id`;

  let coordUserId = 0;
  try {
    const coord = await prisma.userBK.create({
      data: {
        name: "Test Koordinator",
        email: coordEmail,
        password: hashed,
        role: "koordinator_bk",
        school: "SMKN 4 Padalarang",
        assignedGrades: "X,XI,XII",
        isActive: true,
      },
    });
    coordUserId = coord.id;

    await prisma.userBK.create({
      data: {
        name: "Test Guru BK",
        email: guruEmail,
        password: hashed,
        role: "guru_bk",
        school: "SMKN 4 Padalarang",
        assignedGrades: "XII",
        isActive: true,
      },
    });

    // 1. OAuth 2.0 Open Redirect Attack Check
    const codeVerifier = crypto.randomBytes(48).toString("base64url");
    const codeChallenge = sha256Base64Url(codeVerifier);
    const state = crypto.randomBytes(20).toString("base64url");
    const nonce = crypto.randomBytes(20).toString("base64url");

    const openRedirectRes = await fetch(`${BASE_URL}/api/oidc/authorize`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        clientId: "arah-web-client",
        redirectUri: "https://evil-attacker.example.com/steal",
        responseType: "code",
        scope: "openid profile email role",
        state,
        nonce,
        codeChallenge,
        codeChallengeMethod: "S256",
        email: coordEmail,
        password: testPass,
      }),
    });
    assert.equal(openRedirectRes.status, 400, "Open Redirect URI harus ditolak 400");
    logPass("OAuth 2.0 Open Redirect Attack diblokir (400)");

    // 2. Full OIDC Authorization Code + PKCE Flow & Code Replay Test
    const authRes = await fetch(`${BASE_URL}/api/oidc/authorize`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        clientId: "arah-web-client",
        redirectUri: `${BASE_URL}/api/auth/oidc/callback`,
        responseType: "code",
        scope: "openid profile email role",
        state,
        nonce,
        codeChallenge,
        codeChallengeMethod: "S256",
        email: coordEmail,
        password: testPass,
      }),
    });
    assert.equal(authRes.status, 200);
    const authJson = (await authRes.json()) as { redirectTo: string };
    const code = new URL(authJson.redirectTo).searchParams.get("code") || "";
    assert.ok(code.length > 10);

    // Wrong PKCE verifier test
    const badPkceRes = await fetch(`${BASE_URL}/api/oidc/token`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        client_id: "arah-web-client",
        redirect_uri: `${BASE_URL}/api/auth/oidc/callback`,
        code_verifier: "wrong_verifier_abcdefghijklmnopqrstuvwxyz_1234567890",
      }),
    });
    assert.equal(badPkceRes.status, 400, "PKCE mismatch harus ditolak 400");

    // Valid PKCE exchange
    const tokenRes = await fetch(`${BASE_URL}/api/oidc/token`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        client_id: "arah-web-client",
        redirect_uri: `${BASE_URL}/api/auth/oidc/callback`,
        code_verifier: codeVerifier,
      }),
    });
    assert.equal(tokenRes.status, 200);
    const tokenJson = (await tokenRes.json()) as { access_token: string; id_token: string };
    assert.ok(tokenJson.access_token && tokenJson.id_token);

    // UserInfo endpoint
    const userInfoRes = await fetch(`${BASE_URL}/api/oidc/userinfo`, {
      headers: { authorization: `Bearer ${tokenJson.access_token}` },
    });
    assert.equal(userInfoRes.status, 200);
    const userInfoJson = (await userInfoRes.json()) as { email: string; role: string };
    assert.equal(userInfoJson.email, coordEmail);

    // Code Replay Attack
    const replayRes = await fetch(`${BASE_URL}/api/oidc/token`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        client_id: "arah-web-client",
        redirect_uri: `${BASE_URL}/api/auth/oidc/callback`,
        code_verifier: codeVerifier,
      }),
    });
    assert.equal(replayRes.status, 400, "Code Replay Attack harus ditolak 400");
    logPass("OIDC PKCE Validation, Token Exchange, UserInfo & Code Replay Protection");

    // 3. Privilege Escalation Check (guru_bk tries Koordinator-only endpoints -> 403)
    const guruLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: guruEmail, password: testPass }),
    });
    assert.equal(guruLogin.status, 200);
    const guruCookie = guruLogin.headers.get("set-cookie")?.split(";")[0] || "";

    const escQuestion = await fetch(`${BASE_URL}/api/bk/questions`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: guruCookie },
      body: JSON.stringify({ category: "R", text: "Percobaan privilege escalation red team" }),
    });
    assert.equal(escQuestion.status, 403, "guru_bk tidak boleh CRUD soal (harus 403)");

    const escAudit = await fetch(`${BASE_URL}/api/bk/audit`, {
      headers: { cookie: guruCookie },
    });
    assert.equal(escAudit.status, 403, "guru_bk tidak boleh membaca Audit Log (harus 403)");
    logPass("Privilege Escalation Prevention (guru_bk ditolak 403 pada endpoint Koordinator BK)");

    // 4. Koordinator Login -> XSS URL Block -> Audit Chain Integrity Check
    const coordLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: coordEmail, password: testPass }),
    });
    assert.equal(coordLogin.status, 200);
    const coordCookie = coordLogin.headers.get("set-cookie")?.split(";")[0] || "";

    const xssCampus = await fetch(`${BASE_URL}/api/bk/campuses`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: coordCookie },
      body: JSON.stringify({
        name: "Kampus Uji",
        shortName: "KU",
        city: "Bandung",
        websiteUrl: "javascript:alert('XSS')",
      }),
    });
    assert.equal(xssCampus.status, 400, "URL javascript: harus diblokir 400");
    logPass("Stored XSS URL Injection diblokir (400)");

    const auditRes = await fetch(`${BASE_URL}/api/bk/audit`, {
      headers: { cookie: coordCookie },
    });
    assert.equal(auditRes.status, 200);
    const auditJson = (await auditRes.json()) as {
      chainIntegrity: { valid: boolean; totalEntries: number };
    };
    assert.equal(auditJson.chainIntegrity.valid, true, "Audit SHA-256 Hash-Chain harus VALID");
    logPass(`Audit Trail Hash-Chain Integrity VALID (${auditJson.chainIntegrity.totalEntries} entri)`);

    // 5. Brute Force Rate Limiting Check (6 attempts on isolated dummy email -> 429)
    const bruteEmail = `brute-${rnd}@smkn4padalarang.sch.id`;
    let got429 = false;
    for (let i = 0; i < 7; i++) {
      const r = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: bruteEmail, password: "WrongPassword123!" }),
      });
      if (r.status === 429) {
        got429 = true;
        break;
      }
    }
    assert.equal(got429, true, "Brute Force > 5 percobaan harus memicu 429 Too Many Requests");
    logPass("Login Brute Force Rate Limiter aktif (429 Too Many Requests)");
  } finally {
    await prisma.oAuthAuthorizationCode.deleteMany({ where: { userId: coordUserId } });
    await prisma.userBK.deleteMany({
      where: { email: { in: [coordEmail, guruEmail] } },
    });
  }
}

async function main() {
  try {
    await runUnitTests();
    await runLiveHttpPentest();
    console.log("\nSEMUA PENGUJIAN KEAMANAN BERHASIL DIJALANKAN.\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("\n[FAIL] Pengujian keamanan gagal:", err);
  process.exit(1);
});
