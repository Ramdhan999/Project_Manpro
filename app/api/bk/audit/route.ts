import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ABAC_POLICY_DESCRIPTIONS,
  authorizeBKRequest,
  RBAC_MATRIX,
} from "@/lib/accessControl";
import { verifyAuditChain } from "@/lib/audit";
import { isEncryptedValue } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    // Hanya Koordinator BK yang berhak mengakses Audit Trail & Security Monitor
    const auth = await authorizeBKRequest(req, "bk:audit:read", {
      resourceType: "AuditLog",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const [logs, chainCheck, students, sessions] = await Promise.all([
      prisma.auditLog.findMany({
        orderBy: { id: "desc" },
        take: 100,
      }),
      verifyAuditChain(),
      prisma.student.findMany({
        select: { email: true, phone: true },
      }),
      prisma.assessmentSession.findMany({
        select: { counselingNotes: true, counselingRequestNote: true },
      }),
    ]);

    const deniedCount = logs.filter((l) => l.status === "DENIED").length;
    const alertCount = logs.filter((l) => l.status === "ALERT").length;
    const idorBlockedCount = logs.filter((l) => l.action === "IDOR_BLOCKED").length;
    const oidcSuccessCount = logs.filter((l) => l.action === "OIDC_LOGIN_SUCCESS").length;

    const piiStats = {
      encryptedPhones: students.filter((s) => isEncryptedValue(s.phone)).length,
      totalPhones: students.filter((s) => Boolean(s.phone)).length,
      encryptedEmails: students.filter((s) => isEncryptedValue(s.email)).length,
      totalEmails: students.filter((s) => Boolean(s.email)).length,
      encryptedNotes: sessions.filter((s) => isEncryptedValue(s.counselingNotes)).length,
      totalNotes: sessions.filter((s) => Boolean(s.counselingNotes)).length,
    };

    return NextResponse.json({
      success: true,
      chainIntegrity: chainCheck,
      summary: {
        totalLogs: chainCheck.totalEntries,
        deniedCount,
        alertCount,
        idorBlockedCount,
        oidcSuccessCount,
      },
      piiEncryptionStats: piiStats,
      rbacMatrix: RBAC_MATRIX,
      abacPolicies: ABAC_POLICY_DESCRIPTIONS,
      logs: logs.map((l) => ({
        id: l.id,
        createdAt: l.createdAt,
        actorEmail: l.actorEmail,
        actorRole: l.actorRole,
        action: l.action,
        resourceType: l.resourceType,
        resourceId: l.resourceId,
        status: l.status,
        ipAddress: l.ipAddress,
        details: l.details,
        prevHash: l.prevHash.slice(0, 12) + "...",
        entryHash: l.entryHash.slice(0, 16) + "...",
      })),
    });
  } catch (error) {
    console.error("Audit API error:", error);
    return NextResponse.json(
      { error: "Gagal memuat Audit Trail keamanan." },
      { status: 500 }
    );
  }
}
