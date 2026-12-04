import crypto from "crypto";

const ENC_PREFIX = "enc:v1:";

function getAesKey(): Buffer {
  const raw =
    process.env.ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "production"
      ? (() => {
          throw new Error("ENCRYPTION_KEY wajib disetel pada lingkungan production.");
        })()
      : "arah_dev_aes256_key_smkn4_padalarang_2026");

  return crypto.createHash("sha256").update(raw).digest();
}

/**
 * Mengenkripsi data PII sensitif (email, telepon, catatan konseling) dengan AES-256-GCM.
 */
export function encryptPII(plaintext: string | null | undefined): string | null {
  if (!plaintext) return null;
  const trimmed = plaintext.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith(ENC_PREFIX)) return trimmed;

  const key = getAesKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(trimmed, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${ENC_PREFIX}${iv.toString("base64url")}:${tag.toString("base64url")}:${encrypted.toString("base64url")}`;
}

/**
 * Mendekripsi data AES-256-GCM. Tetap kompatibel membaca data plaintext lama sebelum migrasi.
 */
export function decryptPII(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith(ENC_PREFIX)) {
    return value;
  }

  try {
    const parts = value.slice(ENC_PREFIX.length).split(":");
    if (parts.length !== 3) return null;

    const [ivB64, tagB64, cipherB64] = parts;
    const key = getAesKey();
    const iv = Buffer.from(ivB64, "base64url");
    const tag = Buffer.from(tagB64, "base64url");
    const ciphertext = Buffer.from(cipherB64, "base64url");

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString("utf8");
  } catch (err) {
    console.error("Gagal mendekripsi field PII:", err);
    return null;
  }
}

export function isEncryptedValue(value: string | null | undefined): boolean {
  return Boolean(value && value.startsWith(ENC_PREFIX));
}

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

export function sha256Base64Url(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("base64url");
}

export function computeAuditHash(params: {
  prevHash: string;
  createdAtIso: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  status: string;
  details: string;
}): string {
  const canonical = [
    params.prevHash,
    params.createdAtIso,
    params.actorEmail,
    params.actorRole,
    params.action,
    params.resourceType,
    params.resourceId,
    params.status,
    params.details,
  ].join("|");
  return sha256Hex(canonical);
}

/**
 * Masking nomor telepon / email agar aman saat ditampilkan parsial.
 */
export function maskPhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const clean = phone.trim();
  if (clean.length <= 6) return "***";
  return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
}

export function maskEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  const prefix = local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

/**
 * Mencegah CSV / Excel Formula Injection (=, +, -, @, tab, cr).
 */
export function sanitizeSpreadsheetCell(value: unknown): string {
  if (value === null || value === undefined) return "-";
  const str = String(value);
  if (str === "-") return "-";
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Memastikan URL hanya memakai skema http:// atau https:// (anti-XSS javascript:/data:).
 */
export function isSafeHttpUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
