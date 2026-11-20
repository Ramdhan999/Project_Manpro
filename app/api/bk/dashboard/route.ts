import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserBK } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUserBK();
    if (!user) {
      return NextResponse.json({ error: "Sesi tidak sah. Silakan masuk terlebih dahulu." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const filterClass = searchParams.get("class") || "";
    const search = searchParams.get("search") || "";

    // 1. Hitung Ringkasan Metrik
    const totalStudents = await prisma.student.count();
    const totalSessions = await prisma.assessmentSession.count();

    // Siswa dengan skor tinggi (>= 88%)
    const eligibleSnbpCandidates = await prisma.assessmentResult.count({
      where: {
        rank: 1,
        matchScore: { gte: 88 },
      },
    });

    // Siswa butuh pendampingan khusus (skor di bawah 80%)
    const needCounselingCount = await prisma.assessmentResult.count({
      where: {
        rank: 1,
        matchScore: { lt: 80 },
      },
    });

    // 2. Ambil Daftar Riwayat Pengisian
    const whereClause: any = {};
    if (filterClass) {
      whereClause.student = { className: filterClass };
    }
    if (search) {
      whereClause.student = {
        OR: [
          { name: { contains: search } },
          { nisn: { contains: search } },
        ],
      };
    }

    const sessions = await prisma.assessmentSession.findMany({
      where: whereClause,
      orderBy: { completedAt: "desc" },
      include: {
        student: true,
        results: {
          orderBy: { rank: "asc" },
          include: {
            major: true,
          },
        },
      },
      take: 100,
    });

    // Ambil daftar kelas unik untuk dropdown filter
    const classesList = await prisma.student.findMany({
      select: { className: true },
      distinct: ["className"],
      orderBy: { className: "asc" },
    });

    const formattedSessions = sessions.map((s, index) => {
      const top1 = s.results.find((r) => r.rank === 1);
      const top2 = s.results.find((r) => r.rank === 2);
      const top3 = s.results.find((r) => r.rank === 3);

      return {
        id: s.id,
        no: index + 1,
        studentId: s.student.id,
        nisn: s.student.nisn,
        name: s.student.name,
        className: s.student.className,
        school: s.student.school,
        phone: s.student.phone || "-",
        completedAt: s.completedAt,
        dominantRiasec: s.dominantRiasec,
        primaryRecommendation: top1 ? top1.major.name : "-",
        primaryScore: top1 ? top1.matchScore : 0,
        secondaryRecommendation: top2 ? top2.major.name : "-",
        secondaryScore: top2 ? top2.matchScore : 0,
        tertiaryRecommendation: top3 ? top3.major.name : "-",
        tertiaryScore: top3 ? top3.matchScore : 0,
        status: top1 && top1.matchScore >= 88 ? "Siap SNBP / PTN" : "Perlu Pendampingan",
      };
    });

    return NextResponse.json({
      success: true,
      currentUser: user,
      metrics: {
        totalStudents,
        totalMapped: totalSessions,
        needCounseling: needCounselingCount,
        eligibleSnbp: eligibleSnbpCandidates,
      },
      classes: classesList.map((c) => c.className),
      data: formattedSessions,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data dasbor Guru BK." },
      { status: 500 }
    );
  }
}
