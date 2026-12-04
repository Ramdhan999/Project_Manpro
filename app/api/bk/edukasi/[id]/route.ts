import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

const ALLOWED_TYPES = ["MITOS_FAKTA", "INFO_BEASISWA", "TIPS_SELEKSI"];

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const itemId = Number(params.id);
    if (Number.isNaN(itemId)) {
      return NextResponse.json({ error: "ID informasi tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:edukasi:write", {
      resourceType: "EducationItem",
      resourceId: itemId,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const body = await req.json();
    const { type, title, subtitle, content, isPublished } = body as {
      type?: string;
      title?: string;
      subtitle?: string;
      content?: string;
      isPublished?: boolean;
    };

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Judul / pernyataan dan isi informasi wajib diisi." },
        { status: 400 }
      );
    }

    const updated = await prisma.educationItem.update({
      where: { id: itemId },
      data: {
        type: type && ALLOWED_TYPES.includes(type) ? type : "TIPS_SELEKSI",
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        content: content.trim(),
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      },
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_EDUKASI_UPDATE",
      resourceType: "EducationItem",
      resourceId: itemId,
      status: "SUCCESS",
      details: { title: updated.title },
    });

    return NextResponse.json({
      success: true,
      message: "Informasi edukasi berhasil diperbarui.",
      data: updated,
    });
  } catch (error) {
    console.error("BK PUT edukasi error:", error);
    return NextResponse.json({ error: "Gagal memperbarui informasi edukasi." }, { status: 500 });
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

    const itemId = Number(params.id);
    if (Number.isNaN(itemId)) {
      return NextResponse.json({ error: "ID informasi tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:edukasi:write", {
      resourceType: "EducationItem",
      resourceId: itemId,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    await prisma.educationItem.delete({ where: { id: itemId } });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_EDUKASI_DELETE",
      resourceType: "EducationItem",
      resourceId: itemId,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      message: "Informasi edukasi berhasil dihapus.",
    });
  } catch (error) {
    console.error("BK DELETE edukasi error:", error);
    return NextResponse.json({ error: "Gagal menghapus informasi edukasi." }, { status: 500 });
  }
}
