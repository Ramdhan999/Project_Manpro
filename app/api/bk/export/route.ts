import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserBK } from "@/lib/auth";
import ExcelJS from "exceljs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUserBK();
    if (!user) {
      return NextResponse.json(
        { error: "Sesi tidak sah. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const sessions = await prisma.assessmentSession.findMany({
      orderBy: { completedAt: "desc" },
      include: {
        student: true,
        results: {
          orderBy: { rank: "asc" },
          include: { major: true },
        },
      },
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Aplikasi arah. - SMKN 4 Padalarang";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet("Rekapitulasi Minat Siswa", {
      views: [{ showGridLines: true }],
    });

    // 1. Judul Header Laporan
    worksheet.mergeCells("A1:K1");
    const titleCell = worksheet.getCell("A1");
    titleCell.value = "REKAPITULASI HASIL ASESMEN PEMINATAN SISWA KELAS XII";
    titleCell.font = { name: "Arial", size: 14, bold: true, color: { argb: "FFFFFFFF" } };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };
    titleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF312E81" }, // indigo 900
    };
    worksheet.getRow(1).height = 32;

    worksheet.mergeCells("A2:K2");
    const subTitleCell = worksheet.getCell("A2");
    subTitleCell.value =
      "Unit Bimbingan dan Konseling (BK) SMKN 4 Padalarang | Aplikasi arah.";
    subTitleCell.font = { name: "Arial", size: 10, italic: true, color: { argb: "FF374151" } };
    subTitleCell.alignment = { vertical: "middle", horizontal: "center" };
    worksheet.getRow(2).height = 20;

    worksheet.addRow([]); // Blank row

    // 2. Baris Header Tabel
    const headers = [
      "No",
      "NISN",
      "Nama Siswa",
      "Kelas / Jurusan SMK",
      "No. WhatsApp",
      "Tanggal Tes",
      "Profil RIASEC",
      "Rekomendasi 1 (Pilihan Utama)",
      "Skor %",
      "Rekomendasi 2 (Alternatif Dekat)",
      "Status Konseling",
    ];

    const headerRow = worksheet.addRow(headers);
    headerRow.height = 26;
    headerRow.eachCell((cell) => {
      cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF4F46E5" }, // indigo 600
      };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "medium" },
        right: { style: "thin" },
      };
    });

    // 3. Masukkan Data Siswa
    sessions.forEach((s, idx) => {
      const top1 = s.results.find((r) => r.rank === 1);
      const top2 = s.results.find((r) => r.rank === 2);

      const dateStr = new Date(s.completedAt).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      const status =
        top1 && top1.matchScore >= 88 ? "Siap SNBP / PTN" : "Perlu Pendampingan";

      const row = worksheet.addRow([
        idx + 1,
        s.student.nisn,
        s.student.name,
        s.student.className,
        s.student.phone || "-",
        dateStr,
        s.dominantRiasec,
        top1 ? top1.major.name : "-",
        top1 ? `${top1.matchScore}%` : "0%",
        top2 ? top2.major.name : "-",
        status,
      ]);

      row.height = 22;
      row.eachCell((cell, colNumber) => {
        cell.font = { name: "Arial", size: 9 };
        cell.border = {
          top: { style: "thin", color: { argb: "FFE5E7EB" } },
          bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
          left: { style: "thin", color: { argb: "FFE5E7EB" } },
          right: { style: "thin", color: { argb: "FFE5E7EB" } },
        };
        // Align center for numbers, dates, codes
        if ([1, 2, 5, 6, 7, 9, 11].includes(colNumber)) {
          cell.alignment = { vertical: "middle", horizontal: "center" };
        } else {
          cell.alignment = { vertical: "middle", horizontal: "left" };
        }
      });
    });

    // Atur Lebar Kolom
    worksheet.columns = [
      { width: 6 },  // No
      { width: 16 }, // NISN
      { width: 26 }, // Nama
      { width: 20 }, // Kelas
      { width: 16 }, // WhatsApp
      { width: 15 }, // Tanggal
      { width: 14 }, // RIASEC
      { width: 34 }, // Rekomendasi 1
      { width: 10 }, // Skor
      { width: 30 }, // Rekomendasi 2
      { width: 22 }, // Status
    ];

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition":
          'attachment; filename="Rekap_Peminatan_Siswa_SMKN4_Padalarang.xlsx"',
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Gagal membuat berkas Excel." },
      { status: 500 }
    );
  }
}
