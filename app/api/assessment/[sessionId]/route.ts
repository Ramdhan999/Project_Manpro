import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDominantTraits } from "@/lib/ruleEngine";
import { authorizeAssessmentAccess } from "@/lib/accessControl";
import { decryptPII } from "@/lib/crypto";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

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

    // RBAC + ABAC + Anti-IDOR Session Ownership Check
    const access = await authorizeAssessmentAccess({
      req,
      sessionId,
      studentSchool: session.student.school,
      studentClassName: session.student.className,
      action: "assessment:read_own",
    });

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error, idorBlocked: true },
        { status: access.status }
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

    const recommendations = session.results.map((res) => {
      let coreSubjects: string[] = [];
      let careerProspects: string[] = [];
      try {
        coreSubjects = JSON.parse(res.major.coreSubjects);
      } catch {
        coreSubjects = [];
      }
      try {
        careerProspects = JSON.parse(res.major.careerProspects);
      } catch {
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

    const decryptedPhone = decryptPII(session.student.phone);
    const decryptedEmail = decryptPII(session.student.email);
    const decryptedNotes = decryptPII(session.counselingNotes);
    const decryptedRequestNote = decryptPII(session.counselingRequestNote);

    if (access.actorType === "bk") {
      await logAuditEvent({
        req,
        actor: {
          id: access.bkUser.id,
          email: access.bkUser.email,
          role: access.bkUser.role,
        },
        action: "ASSESSMENT_READ_BK",
        resourceType: "AssessmentSession",
        resourceId: session.id,
        status: "SUCCESS",
        details: { studentNisn: session.student.nisn },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        sessionId: session.id,
        completedAt: session.completedAt,
        student: {
          id: session.student.id,
          nisn: session.student.nisn,
          name: session.student.name,
          school: session.student.school,
          className: session.student.className,
          academicYear: session.student.academicYear,
          phone: decryptedPhone,
          ...(access.actorType === "bk" ? { email: decryptedEmail } : {}),
        },
        scores,
        dominantRiasec: session.dominantRiasec,
        traitsDetail,
        recommendations,
        counseling: {
          status: session.counselingStatus,
          topic: session.counselingTopic,
          preferredTime: session.counselingPreferredTime,
          requestNote: decryptedRequestNote,
          schedule: session.counselingSchedule,
          notes: decryptedNotes,
          updatedAt: session.counselingUpdatedAt,
        },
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
