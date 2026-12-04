import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateRiasecScores,
  getDominantTraits,
  computeRecommendations,
  AnswerInput,
} from "@/lib/ruleEngine";
import { encryptPII } from "@/lib/crypto";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/rateLimit";
import { ARAH_STUDENT_COOKIE, issueStudentSessionCookieToken } from "@/lib/studentSession";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`assess_submit:${ip}`, 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      await logAuditEvent({
        req,
        actor: { email: "anonymous", role: "guest" },
        action: "RATE_LIMIT_TRIGGERED",
        resourceType: "AssessmentSubmit",
        status: "ALERT",
        details: { retryAfterSec: rate.retryAfterSec },
      });
      return NextResponse.json(
        { error: `Terlalu banyak pengiriman asesmen. Coba lagi dalam ${rate.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { student, answers } = body as {
      student: {
        nisn: string;
        name: string;
        className: string;
        school?: string;
        academicYear?: string;
        email?: string;
        phone?: string;
      };
      answers: AnswerInput[];
    };

    if (!student || !student.nisn || !student.name || !student.className) {
      return NextResponse.json(
        { error: "Identitas siswa (NISN, Nama, dan Kelas) wajib diisi." },
        { status: 400 }
      );
    }

    const cleanNisn = student.nisn.trim();
    if (!/^\d{6,20}$/.test(cleanNisn)) {
      return NextResponse.json(
        { error: "Format NISN harus berupa angka 6 hingga 20 digit." },
        { status: 400 }
      );
    }

    const cleanName = student.name.trim();
    const cleanClass = student.className.trim();
    if (cleanName.length < 2 || cleanName.length > 120 || cleanClass.length < 2 || cleanClass.length > 80) {
      return NextResponse.json(
        { error: "Panjang Nama atau Kelas tidak sesuai ketentuan." },
        { status: 400 }
      );
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json(
        { error: "Jawaban asesmen belum terisi." },
        { status: 400 }
      );
    }

    // Validasi ketat butir soal & rentang skor (1..5 integer) dari server (cegah manipulasi payload)
    const dbQuestions = await prisma.question.findMany({
      select: { id: true, category: true },
    });
    const questionMap = new Map(dbQuestions.map((q) => [q.id, q.category]));

    const sanitizedAnswers: AnswerInput[] = [];
    const seenQIds = new Set<number>();

    for (const ans of answers) {
      const qId = Number(ans.questionId);
      const score = Number(ans.score);
      const authoritativeCat = questionMap.get(qId);
      if (!authoritativeCat) {
        return NextResponse.json(
          { error: `Butir soal #${ans.questionId} tidak valid.` },
          { status: 400 }
        );
      }
      if (!Number.isInteger(score) || score < 1 || score > 5) {
        return NextResponse.json(
          { error: "Skor jawaban wajib berupa bilangan bulat antara 1 hingga 5." },
          { status: 400 }
        );
      }
      if (!seenQIds.has(qId)) {
        seenQIds.add(qId);
        sanitizedAnswers.push({
          questionId: qId,
          category: authoritativeCat,
          score,
        });
      }
    }

    const schoolName = student.school?.trim() || "SMKN 4 Padalarang";
    const academicYear = student.academicYear?.trim() || "2026/2027";
    const encryptedEmail = encryptPII(student.email);
    const encryptedPhone = encryptPII(student.phone);

    // 1. Simpan atau perbarui data siswa (PII terenkripsi AES-256-GCM at-rest)
    const existingStudent = await prisma.student.findUnique({ where: { nisn: cleanNisn } });

    const savedStudent = await prisma.student.upsert({
      where: { nisn: cleanNisn },
      update: {
        name: cleanName,
        className: cleanClass,
        school: schoolName,
        academicYear,
        email: encryptedEmail ?? existingStudent?.email ?? null,
        phone: encryptedPhone ?? existingStudent?.phone ?? null,
      },
      create: {
        nisn: cleanNisn,
        name: cleanName,
        className: cleanClass,
        school: schoolName,
        academicYear,
        email: encryptedEmail,
        phone: encryptedPhone,
      },
    });

    // 2. Eksekusi Rule Engine RIASEC dengan jawaban tervalidasi
    const scores = calculateRiasecScores(sanitizedAnswers);
    const dominantInfo = getDominantTraits(scores);

    const allMajors = await prisma.major.findMany();
    const recommendations = computeRecommendations(
      scores,
      allMajors,
      savedStudent.className
    );

    // 3. Simpan Sesi Asesmen
    const session = await prisma.assessmentSession.create({
      data: {
        studentId: savedStudent.id,
        scoreR: scores.R,
        scoreI: scores.I,
        scoreA: scores.A,
        scoreS: scores.S,
        scoreE: scores.E,
        scoreC: scores.C,
        dominantRiasec: dominantInfo.code,
        summaryTraits: dominantInfo.summary,
      },
    });

    // 4. Simpan butir jawaban individual
    for (const ans of sanitizedAnswers) {
      await prisma.assessmentAnswer.create({
        data: {
          sessionId: session.id,
          questionId: ans.questionId,
          score: ans.score,
        },
      });
    }

    // 5. Simpan Top 3 Rekomendasi Jurusan
    const top3 = recommendations.slice(0, 3);
    for (const rec of top3) {
      await prisma.assessmentResult.create({
        data: {
          sessionId: session.id,
          majorId: rec.majorId,
          rank: rec.rank,
          matchScore: rec.matchScore,
          badgeLabel: rec.badgeLabel,
        },
      });
    }

    // Terbitkan cookie kepemilikan sesi siswa (Anti-IDOR)
    const studentCookieToken = await issueStudentSessionCookieToken({
      newSessionId: session.id,
      nisn: savedStudent.nisn,
      school: savedStudent.school,
    });

    await logAuditEvent({
      req,
      actor: { email: savedStudent.nisn, role: "siswa" },
      action: "ASSESSMENT_SUBMIT",
      resourceType: "AssessmentSession",
      resourceId: session.id,
      status: "SUCCESS",
      details: { className: savedStudent.className, dominantRiasec: dominantInfo.code },
    });

    const response = NextResponse.json({
      success: true,
      sessionId: session.id,
      message: "Asesmen berhasil diproses dan disimpan.",
    });

    response.cookies.set(ARAH_STUDENT_COOKIE, studentCookieToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error("Error submitting assessment:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan hasil asesmen ke sistem." },
      { status: 500 }
    );
  }
}
