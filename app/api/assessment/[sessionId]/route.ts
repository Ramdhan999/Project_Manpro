import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDominantTraits } from "@/lib/ruleEngine";

export async function GET(
  req: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;

    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      include: {
        student: true,
        results: {
          orderBy: { rank: "asc" },
          include: {
            major: {
              include: {
                campuses: {
                  include: {
                    campus: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Hasil asesmen tidak ditemukan." },
        { status: 404 }
      );
    }

    const scores = {
      R: session.scoreR,
      I: session.scoreI,
      A: session.scoreA,
      S: session.scoreS,
      E: session.scoreE,
      C: session.scoreC,
    };

    const traitsDetail = getDominantTraits(scores);

    // Format results
    const recommendations = session.results.map((res) => {
      let coreSubjects: string[] = [];
      let careerProspects: string[] = [];
      try {
        coreSubjects = JSON.parse(res.major.coreSubjects);
      } catch (e) {
        coreSubjects = [];
      }
      try {
        careerProspects = JSON.parse(res.major.careerProspects);
      } catch (e) {
        careerProspects = [];
      }

      const campuses = res.major.campuses.map((c) => ({
        id: c.campus.id,
        name: c.campus.name,
        shortName: c.campus.shortName,
        type: c.campus.type,
        city: c.campus.city,
        accreditation: c.campus.accreditation,
        websiteUrl: c.campus.websiteUrl,
        admissionPaths: JSON.parse(c.campus.admissionPaths || "[]"),
        accreditationProdi: c.accreditationProdi,
      }));

      return {
        id: res.id,
        rank: res.rank,
        matchScore: res.matchScore,
        badgeLabel: res.badgeLabel,
        major: {
          id: res.major.id,
          code: res.major.code,
          name: res.major.name,
          degree: res.major.degree,
          category: res.major.category,
          riasecPrimary: res.major.riasecPrimary,
          riasecSecondary: res.major.riasecSecondary,
          description: res.major.description,
          matchReasons: res.major.matchReasons,
          passingGradeTip: res.major.passingGradeTip,
          coreSubjects,
          careerProspects,
          campuses,
        },
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        sessionId: session.id,
        completedAt: session.completedAt,
        student: session.student,
        scores,
        dominantRiasec: session.dominantRiasec,
        traitsDetail,
        recommendations,
      },
    });
  } catch (error) {
    console.error("Error fetching assessment details:", error);
    return NextResponse.json(
      { error: "Gagal memuat rincian hasil asesmen." },
      { status: 500 }
    );
  }
}
