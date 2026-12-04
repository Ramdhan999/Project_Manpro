import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const questions = await prisma.question.findMany({
      orderBy: { orderNumber: "asc" },
      select: {
        id: true,
        category: true,
        text: true,
        orderNumber: true,
      },
    });

    return NextResponse.json({ success: true, count: questions.length, questions });
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar pertanyaan." },
      { status: 500 }
    );
  }
}
