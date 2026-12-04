import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES = ["R", "I", "A", "S", "E", "C"];

export async function GET(req: Request) {
  try {
    const auth = await authorizeBKRequest(req, "bk:catalog:read", {
      resourceType: "Question",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const questions = await prisma.question.findMany({
      orderBy: { orderNumber: "asc" },
    });

    return NextResponse.json({ success: true, count: questions.length, questions });
  } catch (error) {
    console.error("Error loading BK questions:", error);
    return NextResponse.json({ error: "Gagal mengambil bank soal." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const auth = await authorizeBKRequest(req, "bk:questions:write", {
      resourceType: "Question",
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
      return NextResponse.json(
        { error: "Dimensi RIASEC harus salah satu dari R, I, A, S, E, atau C." },
        { status: 400 }
      );
    }

    if (!text || text.trim().length < 10 || text.trim().length > 500) {
      return NextResponse.json(
        { error: "Teks pernyataan harus 10–500 karakter." },
        { status: 400 }
      );
    }

    let nextOrder = orderNumber;
    if (!nextOrder || Number.isNaN(Number(nextOrder))) {
      const lastQ = await prisma.question.findFirst({
        orderBy: { orderNumber: "desc" },
      });
      nextOrder = lastQ ? lastQ.orderNumber + 1 : 1;
    }

    const created = await prisma.question.create({
      data: {
        category: cat,
        text: text.trim(),
        orderNumber: Number(nextOrder),
      },
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "CRUD_QUESTION_CREATE",
      resourceType: "Question",
      resourceId: created.id,
      status: "SUCCESS",
      details: { category: cat, orderNumber: created.orderNumber },
    });

    return NextResponse.json({
      success: true,
      message: "Pernyataan soal baru berhasil ditambahkan.",
      question: created,
    });
  } catch (error) {
    console.error("Error creating BK question:", error);
    return NextResponse.json({ error: "Gagal menambahkan soal baru." }, { status: 500 });
  }
}
