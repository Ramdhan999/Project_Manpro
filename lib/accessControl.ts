import { getCurrentUserBK, UserSession } from "@/lib/auth";
import { getStudentSessionFromCookies, StudentSessionToken } from "@/lib/studentSession";
import { logAuditEvent } from "@/lib/audit";

export type AppRole = "guest" | "siswa" | "guru_bk" | "koordinator_bk";

export type PolicyAction =
  | "assessment:submit"
  | "assessment:read_own"
  | "counseling:request"
  | "bk:dashboard:view"
  | "bk:counseling:manage"
  | "bk:export"
  | "bk:catalog:read"
  | "bk:questions:write"
  | "bk:majors:write"
  | "bk:campuses:write"
  | "bk:edukasi:write"
  | "bk:audit:read";

export const RBAC_MATRIX: Record<AppRole, PolicyAction[]> = {
  guest: ["assessment:submit"],
  siswa: ["assessment:submit", "assessment:read_own", "counseling:request"],
  guru_bk: [
    "assessment:read_own",
    "bk:dashboard:view",
    "bk:counseling:manage",
    "bk:export",
    "bk:catalog:read",
  ],
  koordinator_bk: [
    "assessment:read_own",
    "bk:dashboard:view",
    "bk:counseling:manage",
    "bk:export",
    "bk:catalog:read",
    "bk:questions:write",
    "bk:majors:write",
    "bk:campuses:write",
    "bk:edukasi:write",
    "bk:audit:read",
  ],
};

export const ABAC_POLICY_DESCRIPTIONS = [
  {
    id: "ABAC-01",
    name: "Status Akun Aktif",
    rule: "actor.isActive === true",
    description: "Akun Guru BK yang dinonaktifkan otomatis diblokir meskipun token JWT belum kedaluwarsa.",
  },
  {
    id: "ABAC-02",
    name: "Isolasi Sekolah (Tenant Scope)",
    rule: "actor.school === resource.school",
    description: "Guru BK hanya dapat membaca atau mengelola siswa dari sekolah yang sama (SMKN 4 Padalarang).",
  },
  {
    id: "ABAC-03",
    name: "Cakupan Tingkat Kelas Binaan",
    rule: "role === 'koordinator_bk' OR actor.assignedGrades.includes(grade(resource.className))",
    description: "Guru BK hanya dapat mendampingi siswa pada tingkat kelas binaannya (mis. XII); Koordinator BK mencakup X, XI, XII.",
  },
  {
    id: "ABAC-04",
    name: "Kepemilikan Sesi Siswa (Anti-IDOR)",
    rule: "studentCookie.ownedSessionIds.includes(session.id) OR bkAuthorized",
    description: "Halaman hasil & pengajuan konseling terkunci oleh cookie sesi siswa terenkripsi atau aktor BK berwenang.",
  },
  {
    id: "ABAC-05",
    name: "Status Publikasi Konten",
    rule: "resource.isPublished === true OR actor.role in ['guru_bk', 'koordinator_bk']",
    description: "Draft materi edukasi tidak dapat diakses publik sebelum diterbitkan.",
  },
];

export interface ResourceAttributes {
  school?: string;
  studentClassName?: string;
  resourceType?: string;
  resourceId?: string | number;
}

export function extractGradeFromClassName(className: string | undefined | null): string | null {
  if (!className) return null;
  const firstToken = className.trim().split(/\s+/)[0]?.toUpperCase();
  if (["X", "XI", "XII"].includes(firstToken)) return firstToken;
  return null;
}

export function hasRBACPermission(role: string, action: PolicyAction): boolean {
  const allowed = RBAC_MATRIX[role as AppRole];
  if (!allowed) return false;
  return allowed.includes(action);
}

export function evaluateABAC(
  user: UserSession,
  resource?: ResourceAttributes
): { allowed: boolean; reason?: string } {
  if (!user.isActive) {
    return { allowed: false, reason: "ABAC-01: Akun BK dalam status nonaktif." };
  }

  if (resource?.school && user.school !== resource.school) {
    return {
      allowed: false,
      reason: `ABAC-02: Aktor dari '${user.school}' tidak boleh mengakses sekolah '${resource.school}'.`,
    };
  }

  if (resource?.studentClassName && user.role !== "koordinator_bk") {
    const grade = extractGradeFromClassName(resource.studentClassName);
    const allowedGrades = user.assignedGrades
      .split(",")
      .map((g) => g.trim().toUpperCase())
      .filter(Boolean);

    if (grade && allowedGrades.length > 0 && !allowedGrades.includes(grade)) {
      return {
        allowed: false,
        reason: `ABAC-03: Guru BK hanya bertugas pada tingkat [${allowedGrades.join(", ")}], bukan kelas '${resource.studentClassName}'.`,
      };
    }
  }

  return { allowed: true };
}

/**
 * Mengotorisasi request API BK dengan kombinasi RBAC + ABAC dan mencatat ke Audit Trail jika ditolak.
 */
export async function authorizeBKRequest(
  req: Request,
  action: PolicyAction,
  resource?: ResourceAttributes
): Promise<
  | { authorized: true; user: UserSession }
  | { authorized: false; status: 401 | 403; error: string }
> {
  const user = await getCurrentUserBK();
  if (!user) {
    await logAuditEvent({
      req,
      actor: { email: "anonymous", role: "guest" },
      action: "AUTH_REQUIRED",
      resourceType: resource?.resourceType || action,
      resourceId: resource?.resourceId,
      status: "DENIED",
      details: { requiredAction: action },
    });
    return {
      authorized: false,
      status: 401,
      error: "Sesi tidak sah. Silakan masuk terlebih dahulu.",
    };
  }

  if (!hasRBACPermission(user.role, action)) {
    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "RBAC_DENIED",
      resourceType: resource?.resourceType || action,
      resourceId: resource?.resourceId,
      status: "DENIED",
      details: { requiredAction: action, userRole: user.role },
    });
    return {
      authorized: false,
      status: 403,
      error: `Akses ditolak (RBAC): Peran '${user.role}' tidak memiliki izin '${action}'.`,
    };
  }

  const abac = evaluateABAC(user, resource);
  if (!abac.allowed) {
    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "ABAC_DENIED",
      resourceType: resource?.resourceType || action,
      resourceId: resource?.resourceId,
      status: "DENIED",
      details: { reason: abac.reason, resource },
    });
    return {
      authorized: false,
      status: 403,
      error: `Akses ditolak (${abac.reason || "ABAC Policy"})`,
    };
  }

  return { authorized: true, user };
}

/**
 * Mengevaluasi akses siswa vs BK terhadap assessment session (Anti-IDOR).
 */
export async function authorizeAssessmentAccess(params: {
  req: Request;
  sessionId: string;
  studentSchool: string;
  studentClassName: string;
  action: "assessment:read_own" | "counseling:request";
}): Promise<
  | { authorized: true; actorType: "bk"; bkUser: UserSession }
  | { authorized: true; actorType: "student"; studentSession: StudentSessionToken }
  | { authorized: false; status: 403; error: string }
> {
  const [bkUser, studentSession] = await Promise.all([
    getCurrentUserBK(),
    getStudentSessionFromCookies(),
  ]);

  if (bkUser && params.action === "assessment:read_own") {
    const abac = evaluateABAC(bkUser, {
      school: params.studentSchool,
      studentClassName: params.studentClassName,
    });
    if (hasRBACPermission(bkUser.role, "bk:dashboard:view") && abac.allowed) {
      return { authorized: true, actorType: "bk", bkUser };
    }
  }

  if (
    studentSession &&
    studentSession.ownedSessionIds.includes(params.sessionId) &&
    studentSession.school === params.studentSchool
  ) {
    return { authorized: true, actorType: "student", studentSession };
  }

  await logAuditEvent({
    req: params.req,
    actor: bkUser
      ? { id: bkUser.id, email: bkUser.email, role: bkUser.role }
      : { email: studentSession?.nisn || "anonymous", role: studentSession ? "siswa" : "guest" },
    action: "IDOR_BLOCKED",
    resourceType: "AssessmentSession",
    resourceId: params.sessionId,
    status: "ALERT",
    details: {
      attemptedAction: params.action,
      reason: "Aktor mencoba mengakses/mengubah sesi asesmen tanpa kepemilikan cookie atau otorisasi BK.",
    },
  });

  return {
    authorized: false,
    status: 403,
    error:
      "Akses ditolak (Proteksi Anti-IDOR): Halaman hasil ini hanya dapat dibuka dari sesi perangkat siswa pemilik asesmen atau oleh Guru BK yang bertugas.",
  };
}
