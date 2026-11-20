import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || "arah_default_super_secret_smkn4_padalarang_key_2026"
);

export interface UserSession {
  id: number;
  name: string;
  email: string;
  role: string;
}

export async function createSessionToken(payload: UserSession): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secretKey);
}

export async function verifySessionToken(token: string): Promise<UserSession | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return {
      id: payload.id as number,
      name: payload.name as string,
      email: payload.email as string,
      role: payload.role as string,
    };
  } catch (error) {
    return null;
  }
}

export async function getCurrentUserBK(): Promise<UserSession | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("arah_bk_session")?.value;
  if (!token) return null;
  return await verifySessionToken(token);
}
