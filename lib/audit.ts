import { prisma } from "@/lib/prisma";
import { computeAuditHash } from "@/lib/crypto";
import { getClientIp } from "@/lib/rateLimit";

const GENESIS_HASH = "GENESIS_ARAH_SMKN4_2026";

export type AuditStatus = "SUCCESS" | "DENIED" | "ALERT";

export interface AuditActor {
  id?: number | null;
  email: string;
  role: string;
}

export async function logAuditEvent(params: {
  req?: Request;
  actor: AuditActor;
  action: string;
  resourceType: string;
  resourceId?: string | number | null;
  status: AuditStatus;
  details?: Record<string, unknown> | string;
}): Promise<void> {
  try {
    const latest = await prisma.auditLog.findFirst({
      orderBy: { id: "desc" },
      select: { entryHash: true },
    });

    const prevHash = latest?.entryHash || GENESIS_HASH;
    // Bulatkan ke detik agar konsisten 100% di MySQL DATETIME
    const now = new Date();
    now.setMilliseconds(0);

    const detailsStr =
      typeof params.details === "string"
        ? params.details
        : params.details
        ? JSON.stringify(params.details)
        : "";
    const resourceIdStr = params.resourceId !== undefined && params.resourceId !== null ? String(params.resourceId) : "";

    const entryHash = computeAuditHash({
      prevHash,
      createdAtIso: now.toISOString(),
      actorEmail: params.actor.email,
      actorRole: params.actor.role,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: resourceIdStr,
      status: params.status,
      details: detailsStr,
    });

    const ipAddress = params.req ? getClientIp(params.req) : "internal";
    const userAgent = params.req ? (params.req.headers.get("user-agent") || "unknown").slice(0, 250) : "internal";

    await prisma.auditLog.create({
      data: {
        createdAt: now,
        actorId: params.actor.id ?? null,
        actorEmail: params.actor.email,
        actorRole: params.actor.role,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: resourceIdStr || null,
        status: params.status,
        ipAddress,
        userAgent,
        details: detailsStr || null,
        prevHash,
        entryHash,
      },
    });
  } catch (err) {
    console.error("AuditLog write failed:", err);
  }
}

export async function verifyAuditChain(): Promise<{
  valid: boolean;
  totalEntries: number;
  brokenAtId: number | null;
  reason: string | null;
}> {
  const logs = await prisma.auditLog.findMany({
    orderBy: { id: "asc" },
  });

  let expectedPrev = GENESIS_HASH;
  for (const row of logs) {
    if (row.prevHash !== expectedPrev) {
      return {
        valid: false,
        totalEntries: logs.length,
        brokenAtId: row.id,
        reason: `Rantai prevHash putus pada log ID #${row.id}.`,
      };
    }

    const recomputed = computeAuditHash({
      prevHash: row.prevHash,
      createdAtIso: row.createdAt.toISOString(),
      actorEmail: row.actorEmail,
      actorRole: row.actorRole,
      action: row.action,
      resourceType: row.resourceType,
      resourceId: row.resourceId || "",
      status: row.status,
      details: row.details || "",
    });

    if (recomputed !== row.entryHash) {
      return {
        valid: false,
        totalEntries: logs.length,
        brokenAtId: row.id,
        reason: `Hash tidak cocok pada log ID #${row.id} (indikasi modifikasi database langsung).`,
      };
    }

    expectedPrev = row.entryHash;
  }

  return {
    valid: true,
    totalEntries: logs.length,
    brokenAtId: null,
    reason: null,
  };
}
