import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ARAH_STUDENT_COOKIE = "arah_student_session";

export interface StudentSessionToken {
  ownedSessionIds: string[];
  nisn: string;
  school: string;
}

function getStudentSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET wajib dikonfigurasi.");
  }
  return new TextEncoder().encode(
    `${secret || "arah_default_super_secret_smkn4_padalarang_key_2026"}_student`
  );
}

export async function getStudentSessionFromCookies(): Promise<StudentSessionToken | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(ARAH_STUDENT_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getStudentSecret());
    const owned = Array.isArray(payload.ownedSessionIds)
      ? (payload.ownedSessionIds as string[])
      : [];
    return {
      ownedSessionIds: owned,
      nisn: String(payload.nisn || ""),
      school: String(payload.school || "SMKN 4 Padalarang"),
    };
  } catch {
    return null;
  }
}

export async function issueStudentSessionCookieToken(params: {
  newSessionId: string;
  nisn: string;
  school: string;
}): Promise<string> {
  const existing = await getStudentSessionFromCookies();
  const prevIds = existing?.ownedSessionIds || [];
  const merged = Array.from(new Set([...prevIds, params.newSessionId])).slice(-15);

  return await new SignJWT({
    ownedSessionIds: merged,
    nisn: params.nisn,
    school: params.school,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getStudentSecret());
}
