import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest, evaluateABAC } from "@/lib/accessControl";
import { decryptPII } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await authorizeBKRequest(req, "bk:dashboard:view", {
      resourceType: "DashboardBK",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const { searchParams } = new URL(req.url);
    const filterClass = searchParams.get("class") || "";
    const filterCounseling = searchParams.get("counseling") || "";
    const search = searchParams.get("search") || "";

    const whereClause: any = {
      student: {
        school: user.school,
      },
    };

    if (filterClass) {
      whereClause.student.className = filterClass;
    }
    if (search) {
      whereClause.student.OR = [
        { name: { contains: search } },
        { nisn: { contains: search } },
      ];
    }
    if (filterCounseling) {
      whereClause.counselingStatus = filterCounseling;
    }

    const [allSchoolSessions, classesList] = await Promise.all([
      prisma.assessmentSession.findMany({
        where: whereClause,
        orderBy: { completedAt: "desc" },
        include: {
          student: true,
          results: {
            orderBy: { rank: "asc" },
            include: { major: true },
          },
        },
        take: 150,
      }),
      prisma.student.findMany({
        where: { school: user.school },
        select: { className: true, school: true },
        distinct: ["className"],
        orderBy: { className: "asc" },
      }),
    ]);

    // Enforce ABAC Grade-Scope Filtering pada level data
    const abacFilteredSessions = allSchoolSessions.filter(
      (s) =>
        evaluateABAC(user, {
          school: s.student.school,
          studentClassName: s.student.className,
        }).allowed
    );

    const uniqueStudentIds = new Set(abacFilteredSessions.map((s) => s.student.id));
    const pendingCounselingCount = abacFilteredSessions.filter((s) =>
      ["MENGAJUKAN", "TERJADWAL"].includes(s.counselingStatus)
    ).length;
    const completedCounselingCount = abacFilteredSessions.filter(
      (s) => s.counselingStatus === "SELESAI"
    ).length;

    const statusLabelMap: Record<string, string> = {
      BELUM_AJUKAN: "Eksplorasi Mandiri",
      MENGAJUKAN: "Ajukan Pendampingan",
      TERJADWAL: "Terjadwal Konseling",
      SELESAI: "Sudah Didampingi",
    };

    const formattedSessions = abacFilteredSessions.map((s, index) => {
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
        academicYear: s.student.academicYear || "2026/2027",
        email: decryptPII(s.student.email) || "-",
        phone: decryptPII(s.student.phone) || "-",
        completedAt: s.completedAt,
        dominantRiasec: s.dominantRiasec,
        primaryRecommendation: top1 ? top1.major.name : "-",
        primaryScore: top1 ? top1.matchScore : 0,
        secondaryRecommendation: top2 ? top2.major.name : "-",
        secondaryScore: top2 ? top2.matchScore : 0,
        tertiaryRecommendation: top3 ? top3.major.name : "-",
        tertiaryScore: top3 ? top3.matchScore : 0,
        counselingStatus: s.counselingStatus,
        status: statusLabelMap[s.counselingStatus] || "Eksplorasi Mandiri",
        counselingTopic: s.counselingTopic || "",
        counselingPreferredTime: s.counselingPreferredTime || "",
        counselingRequestNote: decryptPII(s.counselingRequestNote) || "",
        counselingSchedule: s.counselingSchedule || "",
        counselingNotes: decryptPII(s.counselingNotes) || "",
        counselingUpdatedAt: s.counselingUpdatedAt,
      };
    });

    const visibleClasses = classesList
      .filter(
        (c) =>
          evaluateABAC(user, {
            school: c.school,
            studentClassName: c.className,
          }).allowed
      )
      .map((c) => c.className);

    return NextResponse.json({
      success: true,
      currentUser: user,
      metrics: {
        totalStudents: uniqueStudentIds.size,
        totalMapped: abacFilteredSessions.length,
        pendingCounseling: pendingCounselingCount,
        completedCounseling: completedCounselingCount,
      },
      classes: visibleClasses,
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
