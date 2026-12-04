import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import ExcelJS from "exceljs";
import { authorizeBKRequest, evaluateABAC } from "@/lib/accessControl";
import { decryptPII, sanitizeSpreadsheetCell } from "@/lib/crypto";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await authorizeBKRequest(req, "bk:export", {
      resourceType: "ExcelExport",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const { user } = auth;

    const rawSessions = await prisma.assessmentSession.findMany({
      where: {
        student: { school: user.school },
      },
      orderBy: { completedAt: "desc" },
      include: {
        student: true,
        results: {
          orderBy: { rank: "asc" },
          include: { major: true },
        },
      },
    });

    const sessions = rawSessions.filter(
      (s) =>
        evaluateABAC(user, {
          school: s.student.school,
          studentClassName: s.student.className,
        }).allowed
    );

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Aplikasi arah. - SMKN 4 Padalarang";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet("Rekapitulasi Minat Siswa", {
      views: [{ showGridLines: true }],
    });

    worksheet.mergeCells("A1:L1");
    const titleCell = worksheet.getCell("A1");
    titleCell.value = "REKAPITULASI HASIL ASESMEN PEMINATAN SISWA SMKN 4 PADALARANG";
    titleCell.font = { name: "Arial", size: 14, bold: true, color: { argb: "FFFFFFFF" } };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };
    titleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF312E81" },
    };
    worksheet.getRow(1).height = 32;

    worksheet.mergeCells("A2:L2");
    const subTitleCell = worksheet.getCell("A2");
    subTitleCell.value = `Unit Bimbingan dan Konseling (BK) ${user.school} | Diunduh oleh: ${user.name} (${user.role})`;
    subTitleCell.font = { name: "Arial", size: 10, italic: true, color: { argb: "FF374151" } };
    subTitleCell.alignment = { vertical: "middle", horizontal: "center" };
    worksheet.getRow(2).height = 20;

    worksheet.addRow([]);

    const headers = [
      "No",
      "NISN",
      "Nama Siswa",
      "Kelas / Jurusan SMK",
      "No. WhatsApp",
      "Email",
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
        fgColor: { argb: "FF4F46E5" },
      };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "medium" },
        right: { style: "thin" },
      };
    });

    sessions.forEach((s, idx) => {
      const top1 = s.results.find((r) => r.rank === 1);
      const top2 = s.results.find((r) => r.rank === 2);

      const dateStr = new Date(s.completedAt).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      const statusLabelMap: Record<string, string> = {
        BELUM_AJUKAN: "Eksplorasi Mandiri",
        MENGAJUKAN: "Ajukan Pendampingan",
        TERJADWAL: "Terjadwal Konseling",
        SELESAI: "Sudah Didampingi",
      };

      const status = statusLabelMap[s.counselingStatus] || "Eksplorasi Mandiri";
      const decryptedPhone = decryptPII(s.student.phone) || "-";
      const decryptedEmail = decryptPII(s.student.email) || "-";

      const row = worksheet.addRow([
        idx + 1,
        sanitizeSpreadsheetCell(s.student.nisn),
        sanitizeSpreadsheetCell(s.student.name),
        sanitizeSpreadsheetCell(s.student.className),
        sanitizeSpreadsheetCell(decryptedPhone),
        sanitizeSpreadsheetCell(decryptedEmail),
        dateStr,
        sanitizeSpreadsheetCell(s.dominantRiasec),
        sanitizeSpreadsheetCell(top1 ? top1.major.name : "-"),
        top1 ? `${top1.matchScore}%` : "0%",
        sanitizeSpreadsheetCell(top2 ? top2.major.name : "-"),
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
        if ([1, 2, 5, 7, 8, 10, 12].includes(colNumber)) {
          cell.alignment = { vertical: "middle", horizontal: "center" };
        } else {
          cell.alignment = { vertical: "middle", horizontal: "left" };
        }
      });
    });

    worksheet.columns = [
      { width: 6 },
      { width: 16 },
      { width: 26 },
      { width: 20 },
      { width: 16 },
      { width: 24 },
      { width: 15 },
      { width: 14 },
      { width: 34 },
      { width: 10 },
      { width: 30 },
      { width: 22 },
    ];

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "EXPORT_EXCEL",
      resourceType: "ExcelExport",
      status: "SUCCESS",
      details: { exportedRows: sessions.length, assignedGrades: user.assignedGrades },
    });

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
