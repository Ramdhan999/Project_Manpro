import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

const ALLOWED_CATEGORIES = ["R", "I", "A", "S", "E", "C"];

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const questionId = Number(params.id);
    if (Number.isNaN(questionId)) {
      return NextResponse.json({ error: "ID soal tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:questions:write", {
      resourceType: "Question",
      resourceId: questionId,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const body = await req.json();
    const { category, text, orderNumber } = body as {
      category?: string;
      text?: string;
      orderNumber?: number;
    };

    const cat = category?.toUpperCase().trim() || "";
    if (!ALLOWED_CATEGORIES.includes(cat)) {
      return NextResponse.json({ error: "Dimensi RIASEC tidak valid." }, { status: 400 });
    }

    if (!text || text.trim().length < 10 || text.trim().length > 500) {
      return NextResponse.json(
        { error: "Teks pernyataan harus 10–500 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.question.findUnique({ where: { id: questionId } });
    if (!existing) {
      return NextResponse.json({ error: "Soal tidak ditemukan." }, { status: 404 });
    }

    const updated = await prisma.question.update({
      where: { id: questionId },
      data: {
        category: cat,
        text: text.trim(),
        orderNumber: orderNumber ? Number(orderNumber) : existing.orderNumber,
      },
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_QUESTION_UPDATE",
      resourceType: "Question",
      resourceId: questionId,
      status: "SUCCESS",
      details: { category: cat },
    });

    return NextResponse.json({
      success: true,
      message: "Pernyataan soal berhasil diperbarui.",
      question: updated,
    });
  } catch (error) {
    console.error("Error updating question:", error);
    return NextResponse.json({ error: "Gagal memperbarui soal." }, { status: 500 });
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

    const questionId = Number(params.id);
    if (Number.isNaN(questionId)) {
      return NextResponse.json({ error: "ID soal tidak valid." }, { status: 400 });
    }

    const auth = await authorizeBKRequest(req, "bk:questions:write", {
      resourceType: "Question",
      resourceId: questionId,
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    await prisma.question.delete({ where: { id: questionId } });

    const remaining = await prisma.question.findMany({
      orderBy: { orderNumber: "asc" },
    });
    for (let i = 0; i < remaining.length; i++) {
      if (remaining[i].orderNumber !== i + 1) {
        await prisma.question.update({
          where: { id: remaining[i].id },
          data: { orderNumber: i + 1 },
        });
      }
    }

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_QUESTION_DELETE",
      resourceType: "Question",
      resourceId: questionId,
      status: "SUCCESS",
    });

    return NextResponse.json({
      success: true,
      message: "Soal berhasil dihapus dan nomor urut dirapikan.",
    });
  } catch (error) {
    console.error("Error deleting question:", error);
    return NextResponse.json({ error: "Gagal menghapus soal." }, { status: 500 });
  }
}
