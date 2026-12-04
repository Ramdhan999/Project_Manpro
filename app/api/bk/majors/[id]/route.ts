import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const majorId = Number(params.id);
    if (Number.isNaN(majorId)) {
      return NextResponse.json({ error: "ID jurusan tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:majors:write", {
      resourceType: "Major",
      resourceId: majorId,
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

    const updated = await prisma.major.update({
      where: { id: majorId },
      data: {
        code: code.trim().toUpperCase(),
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

    if (Array.isArray(campusIds)) {
      await prisma.majorOnCampus.deleteMany({ where: { majorId } });
      for (const cId of campusIds) {
        await prisma.majorOnCampus.create({
          data: {
            majorId,
            campusId: Number(cId),
            accreditationProdi: "Baik Sekali / Unggul",
          },
        });
      }
    }

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_MAJOR_UPDATE",
      resourceType: "Major",
      resourceId: majorId,
      status: "SUCCESS",
      details: { code: updated.code },
    });

    return NextResponse.json({
      success: true,
      message: "Data program studi berhasil diperbarui.",
      data: updated,
    });
  } catch (error) {
    console.error("BK PUT major error:", error);
    return NextResponse.json({ error: "Gagal memperbarui program studi." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const majorId = Number(params.id);
    if (Number.isNaN(majorId)) {
      return NextResponse.json({ error: "ID jurusan tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:majors:write", {
      resourceType: "Major",
      resourceId: majorId,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    await prisma.major.delete({ where: { id: majorId } });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_MAJOR_DELETE",
      resourceType: "Major",
      resourceId: majorId,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      message: "Program studi berhasil dihapus.",
    });
  } catch (error) {
    console.error("BK DELETE major error:", error);
    return NextResponse.json({ error: "Gagal menghapus program studi." }, { status: 500 });
  }
}
