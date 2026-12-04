import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { isSafeHttpUrl } from "@/lib/crypto";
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

    const campusId = Number(params.id);
    if (Number.isNaN(campusId)) {
      return NextResponse.json({ error: "ID kampus tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:campuses:write", {
      resourceType: "Campus",
      resourceId: campusId,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const body = await req.json();
    const {
      name,
      shortName,
      type,
      city,
      province,
      accreditation,
      websiteUrl,
      admissionPaths,
    } = body as {
      name?: string;
      shortName?: string;
      type?: string;
      city?: string;
      province?: string;
      accreditation?: string;
      websiteUrl?: string;
      admissionPaths?: string[];
    };

    if (!name?.trim() || !shortName?.trim() || !city?.trim() || !websiteUrl?.trim()) {
      return NextResponse.json(
        { error: "Nama kampus, singkatan, kota, dan URL website wajib diisi." },
        { status: 400 }
      );
    }

    if (!isSafeHttpUrl(websiteUrl)) {
      await logAuditEvent({
        req,
        actor: { id: user.id, email: user.email, role: user.role },
        action: "XSS_URL_BLOCKED",
        resourceType: "Campus",
        resourceId: campusId,
        status: "ALERT",
        details: { rejectedUrl: websiteUrl.trim().slice(0, 100) },
      });
      return NextResponse.json(
        { error: "URL website kampus wajib menggunakan protokol http:// atau https:// yang valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.campus.update({
      where: { id: campusId },
      data: {
        name: name.trim(),
        shortName: shortName.trim(),
        type: type?.trim() || "PTN",
        city: city.trim(),
        province: province?.trim() || "Jawa Barat",
        accreditation: accreditation?.trim() || "Unggul",
        websiteUrl: websiteUrl.trim(),
        admissionPaths: JSON.stringify(
          admissionPaths && admissionPaths.length > 0 ? admissionPaths : ["SNBP", "UTBK-SNBT"]
        ),
      },
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_CAMPUS_UPDATE",
      resourceType: "Campus",
      resourceId: campusId,
      status: "SUCCESS",
      details: { shortName: updated.shortName },
    });

    return NextResponse.json({
      success: true,
      message: "Data kampus berhasil diperbarui.",
      data: updated,
    });
  } catch (error) {
    console.error("BK PUT campus error:", error);
    return NextResponse.json({ error: "Gagal memperbarui data kampus." }, { status: 500 });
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

    const campusId = Number(params.id);
    if (Number.isNaN(campusId)) {
      return NextResponse.json({ error: "ID kampus tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:campuses:write", {
      resourceType: "Campus",
      resourceId: campusId,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    await prisma.campus.delete({ where: { id: campusId } });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_CAMPUS_DELETE",
      resourceType: "Campus",
      resourceId: campusId,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      message: "Kampus berhasil dihapus dari direktori.",
    });
  } catch (error) {
    console.error("BK DELETE campus error:", error);
    return NextResponse.json({ error: "Gagal menghapus kampus." }, { status: 500 });
  }
}
