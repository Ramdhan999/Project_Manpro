import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateRiasecScores,
  getDominantTraits,
  computeRecommendations,
  AnswerInput,
} from "@/lib/ruleEngine";

export async function POST(req: Request) {
  try {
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

    if (!answers || answers.length === 0) {
      return NextResponse.json(
        { error: "Jawaban asesmen belum terisi." },
        { status: 400 }
      );
    }

    // 1. Simpan atau perbarui data siswa (Upsert)
    const savedStudent = await prisma.student.upsert({
      where: { nisn: student.nisn.trim() },
      update: {
        name: student.name.trim(),
        className: student.className.trim(),
        school: student.school ? student.school.trim() : "SMKN 4 Padalarang",
        academicYear: student.academicYear ? student.academicYear.trim() : "2026/2027",
        email: student.email ? student.email.trim() : null,
        phone: student.phone ? student.phone.trim() : null,
      },
      create: {
        nisn: student.nisn.trim(),
        name: student.name.trim(),
        className: student.className.trim(),
        school: student.school ? student.school.trim() : "SMKN 4 Padalarang",
        academicYear: student.academicYear ? student.academicYear.trim() : "2026/2027",
        email: student.email ? student.email.trim() : null,
        phone: student.phone ? student.phone.trim() : null,
      },
    });

    // 2. Eksekusi Rule Engine RIASEC
    const scores = calculateRiasecScores(answers);
    const dominantInfo = getDominantTraits(scores);

    // Ambil daftar jurusan aktif dari database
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
    for (const ans of answers) {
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

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      message: "Asesmen berhasil diproses dan disimpan.",
    });
  } catch (error) {
    console.error("Error submitting assessment:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan hasil asesmen ke sistem." },
      { status: 500 }
    );
  }
}
