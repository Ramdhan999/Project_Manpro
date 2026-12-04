import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET wajib dikonfigurasi di environment production.");
  }
  return new TextEncoder().encode(
    secret || "arah_default_super_secret_smkn4_padalarang_key_2026"
  );
}

export interface UserSession {
  id: number;
  name: string;
  email: string;
  role: string; // "koordinator_bk" | "guru_bk"
  school: string;
  assignedGrades: string;
  isActive: boolean;
  authMethod?: "password" | "oidc_smkn4" | "google_oauth";
}

export async function createSessionToken(payload: UserSession): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(getJwtSecretBytes());
}

export async function verifySessionToken(token: string): Promise<UserSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    return {
      id: payload.id as number,
      name: payload.name as string,
      email: payload.email as string,
      role: payload.role as string,
      school: (payload.school as string) || "SMKN 4 Padalarang",
      assignedGrades: (payload.assignedGrades as string) || "X,XI,XII",
      isActive: payload.isActive !== false,
      authMethod: (payload.authMethod as UserSession["authMethod"]) || "password",
    };
  } catch {
    return null;
  }
}

export async function getCurrentUserBK(): Promise<UserSession | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("arah_bk_session")?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  // Verifikasi atribut ABAC live dari DB (isActive, role, assignedGrades)
  try {
    const dbUser = await prisma.userBK.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        school: true,
        assignedGrades: true,
        isActive: true,
      },
    });
    if (!dbUser || !dbUser.isActive) return null;

    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
      school: dbUser.school,
      assignedGrades: dbUser.assignedGrades,
      isActive: dbUser.isActive,
      authMethod: decoded.authMethod || "password",
    };
  } catch {
    return decoded;
  }
}
