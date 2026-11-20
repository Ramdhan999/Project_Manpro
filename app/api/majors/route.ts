import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const where: any = {};
    if (category && category !== "Semua") {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const majors = await prisma.major.findMany({
      where,
      include: {
        campuses: {
          include: {
            campus: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    const formatted = majors.map((m) => {
      let coreSubjects: string[] = [];
      let careerProspects: string[] = [];
      try {
        coreSubjects = JSON.parse(m.coreSubjects);
      } catch (e) {
        coreSubjects = [];
      }
      try {
        careerProspects = JSON.parse(m.careerProspects);
      } catch (e) {
        careerProspects = [];
      }

      return {
        id: m.id,
        code: m.code,
        name: m.name,
        degree: m.degree,
        category: m.category,
        riasecPrimary: m.riasecPrimary,
        riasecSecondary: m.riasecSecondary,
        description: m.description,
        matchReasons: m.matchReasons,
        passingGradeTip: m.passingGradeTip,
        coreSubjects,
        careerProspects,
        campuses: m.campuses.map((c) => ({
          id: c.campus.id,
          name: c.campus.name,
          shortName: c.campus.shortName,
          type: c.campus.type,
          city: c.campus.city,
          accreditation: c.campus.accreditation,
          websiteUrl: c.campus.websiteUrl,
        })),
      };
    });

    return NextResponse.json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error("Majors error:", error);
    return NextResponse.json(
      { error: "Gagal memuat direktori jurusan." },
      { status: 500 }
    );
  }
}
