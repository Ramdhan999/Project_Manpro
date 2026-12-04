import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await authorizeBKRequest(req, "bk:catalog:read", {
      resourceType: "Major",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const majors = await prisma.major.findMany({
      include: {
        campuses: { include: { campus: true } },
      },
      orderBy: { name: "asc" },
    });

    const formatted = majors.map((m) => ({
      id: m.id,
      code: m.code,
      name: m.name,
      degree: m.degree,
      category: m.category,
      riasecPrimary: m.riasecPrimary,
      riasecSecondary: m.riasecSecondary || "",
      description: m.description,
      matchReasons: m.matchReasons,
      passingGradeTip: m.passingGradeTip || "",
      coreSubjects: JSON.parse(m.coreSubjects || "[]") as string[],
      careerProspects: JSON.parse(m.careerProspects || "[]") as string[],
      campusIds: m.campuses.map((c) => c.campusId),
      campuses: m.campuses.map((c) => ({
        id: c.campus.id,
        shortName: c.campus.shortName,
        name: c.campus.name,
      })),
    }));

    return NextResponse.json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error("BK GET majors error:", error);
    return NextResponse.json({ error: "Gagal mengambil data jurusan." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const auth = await authorizeBKRequest(req, "bk:majors:write", {
      resourceType: "Major",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const body = await req.json();
    const {
      code,
      name,
      degree,
      category,
      riasecPrimary,
      riasecSecondary,
      description,
      matchReasons,
      passingGradeTip,
      coreSubjects,
      careerProspects,
      campusIds,
    } = body as {
      code?: string;
      name?: string;
      degree?: string;
      category?: string;
      riasecPrimary?: string;
      riasecSecondary?: string;
      description?: string;
      matchReasons?: string;
      passingGradeTip?: string;
      coreSubjects?: string[];
      careerProspects?: string[];
      campusIds?: number[];
    };

    if (!code?.trim() || !name?.trim() || !riasecPrimary?.trim() || !description?.trim()) {
      return NextResponse.json(
        { error: "Kode prodi, nama jurusan, dimensi RIASEC utama, dan deskripsi wajib diisi." },
        { status: 400 }
      );
    }

    const normalizedCode = code.trim().toUpperCase();
    const existingCode = await prisma.major.findUnique({ where: { code: normalizedCode } });
    if (existingCode) {
      return NextResponse.json(
        { error: `Kode jurusan "${normalizedCode}" sudah digunakan.` },
        { status: 400 }
      );
    }

    const created = await prisma.major.create({
      data: {
        code: normalizedCode,
        name: name.trim(),
        degree: degree?.trim() || "S1",
        category: category?.trim() || "Saintek",
        riasecPrimary: riasecPrimary.trim().toUpperCase(),
        riasecSecondary: riasecSecondary?.trim() ? riasecSecondary.trim().toUpperCase() : null,
        description: description.trim(),
        matchReasons:
          matchReasons?.trim() ||
          "Sesuai bagi siswa yang memiliki ketertarikan kuat pada bidang ini.",
        passingGradeTip: passingGradeTip?.trim() || null,
        coreSubjects: JSON.stringify(coreSubjects || []),
        careerProspects: JSON.stringify(careerProspects || []),
      },
    });

    if (Array.isArray(campusIds) && campusIds.length > 0) {
      for (const cId of campusIds) {
        await prisma.majorOnCampus.create({
          data: {
            majorId: created.id,
            campusId: Number(cId),
            accreditationProdi: "Baik Sekali / Unggul",
          },
        });
      }
    }

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_MAJOR_CREATE",
      resourceType: "Major",
      resourceId: created.id,
      status: "SUCCESS",
      details: { code: created.code, name: created.name },
    });

    return NextResponse.json({
      success: true,
      message: "Program studi baru berhasil ditambahkan.",
      data: created,
    });
  } catch (error) {
    console.error("BK POST major error:", error);
    return NextResponse.json({ error: "Gagal menambahkan program studi." }, { status: 500 });
  }
}
