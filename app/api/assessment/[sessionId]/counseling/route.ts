import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeAssessmentAccess } from "@/lib/accessControl";
import { decryptPII, encryptPII } from "@/lib/crypto";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  req: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(`counseling_req:${ip}`, 10, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak permintaan konseling. Coba lagi dalam ${rl.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const { sessionId } = params;
    const body = await req.json();
    const { topic, preferredTime, requestNote } = body as {
      topic?: string;
      preferredTime?: string;
      requestNote?: string;
    };

    if (!topic || !topic.trim() || topic.trim().length > 200) {
      return NextResponse.json(
        { error: "Topik diskusi konseling wajib diisi (maksimal 200 karakter)." },
        { status: 400 }
      );
    }

    if (preferredTime && preferredTime.trim().length > 120) {
      return NextResponse.json({ error: "Preferensi waktu maksimal 120 karakter." }, { status: 400 });
    }

    if (requestNote && requestNote.trim().length > 2000) {
      return NextResponse.json({ error: "Catatan pengajuan maksimal 2000 karakter." }, { status: 400 });
    }

    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      include: { student: true },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Sesi asesmen tidak ditemukan." },
        { status: 404 }
      );
    }

    const access = await authorizeAssessmentAccess({
      req,
      sessionId,
      studentSchool: session.student.school,
      studentClassName: session.student.className,
      action: "counseling:request",
    });

    if (!access.authorized) {
      return NextResponse.json({ error: access.error, idorBlocked: true }, { status: access.status });
    }

    const encryptedReqNote = encryptPII(requestNote);

    const updated = await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: {
        counselingStatus: "MENGAJUKAN",
        counselingTopic: topic.trim(),
        counselingPreferredTime: preferredTime ? preferredTime.trim() : null,
        counselingRequestNote: encryptedReqNote,
        counselingUpdatedAt: new Date(),
      },
    });

    await logAuditEvent({
      req,
      actor: { email: session.student.nisn, role: "siswa" },
      action: "COUNSELING_REQUEST",
      resourceType: "AssessmentSession",
      resourceId: sessionId,
      status: "SUCCESS",
      details: { topic: updated.counselingTopic },
    });

    return NextResponse.json({
      success: true,
      message: "Pengajuan pendampingan berhasil dikirim ke Guru BK.",
      counseling: {
        status: updated.counselingStatus,
        topic: updated.counselingTopic,
        preferredTime: updated.counselingPreferredTime,
        requestNote: decryptPII(updated.counselingRequestNote),
        schedule: updated.counselingSchedule,
        notes: decryptPII(updated.counselingNotes),
        updatedAt: updated.counselingUpdatedAt,
      },
    });
  } catch (error) {
    console.error("Error submitting counseling request:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pengajuan pendampingan." },
      { status: 500 }
    );
  }
}
