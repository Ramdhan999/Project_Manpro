import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type"); // PTN-BH, PTN, PTS
    const search = searchParams.get("search");

    const where: any = {};
    if (type && type !== "Semua") {
      if (type === "PTN") {
        where.type = { in: ["PTN-BH", "PTN"] };
      } else if (type === "PTS") {
        where.type = "PTS";
      }
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { shortName: { contains: search } },
        { city: { contains: search } },
      ];
    }

    const campuses = await prisma.campus.findMany({
      where,
      include: {
        majors: {
          include: {
            major: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    const formatted = campuses.map((c) => {
      let admissionPaths: string[] = [];
      try {
        admissionPaths = JSON.parse(c.admissionPaths);
      } catch (e) {
        admissionPaths = [];
      }

      return {
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        type: c.type,
        city: c.city,
        province: c.province,
        accreditation: c.accreditation,
        websiteUrl: c.websiteUrl,
        admissionPaths,
        majors: c.majors.map((m) => ({
          id: m.major.id,
          name: m.major.name,
          degree: m.major.degree,
          category: m.major.category,
        })),
      };
    });

    return NextResponse.json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error("Campuses error:", error);
    return NextResponse.json(
      { error: "Gagal memuat direktori kampus." },
      { status: 500 }
    );
  }
}
