import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { decryptPII, encryptPII } from "@/lib/crypto";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

const ALLOWED_STATUSES = ["BELUM_AJUKAN", "MENGAJUKAN", "TERJADWAL", "SELESAI"];

export async function PATCH(
  req: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const { sessionId } = params;
    const existing = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      include: { student: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Sesi asesmen siswa tidak ditemukan." },
        { status: 404 }
      );
    }

    // RBAC + ABAC (cek school & assignedGrades terhadap kelas siswa!)
    const auth = await authorizeBKRequest(req, "bk:counseling:manage", {
      resourceType: "AssessmentSession",
      resourceId: sessionId,
      school: existing.student.school,
      studentClassName: existing.student.className,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const body = await req.json();
    const { status, schedule, notes } = body as {
      status?: string;
      schedule?: string;
      notes?: string;
    };

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Status pendampingan tidak valid." },
        { status: 400 }
      );
    }

    const nextNotes =
      notes !== undefined
        ? encryptPII(notes)
        : existing.counselingNotes;

    const updated = await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: {
        counselingStatus: status,
        counselingSchedule: schedule !== undefined ? schedule.trim() || null : existing.counselingSchedule,
        counselingNotes: nextNotes,
        counselingUpdatedAt: new Date(),
      },
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "COUNSELING_UPDATE",
      resourceType: "AssessmentSession",
      resourceId: sessionId,
      status: "SUCCESS",
      details: {
        studentNisn: existing.student.nisn,
        newStatus: status,
        notesEncrypted: Boolean(updated.counselingNotes),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Status & catatan pendampingan berhasil diperbarui (terenkripsi AES-256-GCM).",
      counseling: {
        status: updated.counselingStatus,
        schedule: updated.counselingSchedule,
        notes: decryptPII(updated.counselingNotes),
        updatedAt: updated.counselingUpdatedAt,
      },
    });
  } catch (error) {
    console.error("Error updating BK counseling:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pendampingan." },
      { status: 500 }
    );
  }
}
