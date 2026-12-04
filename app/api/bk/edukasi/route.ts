import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = ["MITOS_FAKTA", "INFO_BEASISWA", "TIPS_SELEKSI"];

export async function GET(req: Request) {
  try {
    const auth = await authorizeBKRequest(req, "bk:catalog:read", {
      resourceType: "EducationItem",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const items = await prisma.educationItem.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, count: items.length, data: items });
  } catch (error) {
    console.error("BK GET edukasi error:", error);
    return NextResponse.json({ error: "Gagal mengambil data pusat edukasi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const auth = await authorizeBKRequest(req, "bk:edukasi:write", {
      resourceType: "EducationItem",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const body = await req.json();
    const { type, title, subtitle, content } = body as {
      type?: string;
      title?: string;
      subtitle?: string;
      content?: string;
    };

    const itemType = type && ALLOWED_TYPES.includes(type) ? type : "TIPS_SELEKSI";
    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Judul / pernyataan dan isi informasi wajib diisi." },
        { status: 400 }
      );
    }

    const created = await prisma.educationItem.create({
      data: {
        type: itemType,
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        content: content.trim(),
        isPublished: true,
      },
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_EDUKASI_CREATE",
      resourceType: "EducationItem",
      resourceId: created.id,
      status: "SUCCESS",
      details: { type: itemType, title: created.title },
    });

    return NextResponse.json({
      success: true,
      message: "Informasi edukasi baru berhasil dipublikasikan.",
      data: created,
    });
  } catch (error) {
    console.error("BK POST edukasi error:", error);
    return NextResponse.json({ error: "Gagal menambahkan informasi edukasi." }, { status: 500 });
  }
}
