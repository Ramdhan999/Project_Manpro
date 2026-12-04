import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeBKRequest } from "@/lib/accessControl";
import { isSafeHttpUrl } from "@/lib/crypto";
import { verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await authorizeBKRequest(req, "bk:catalog:read", {
      resourceType: "Campus",
    });
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const campuses = await prisma.campus.findMany({
      include: {
        majors: { include: { major: true } },
      },
      orderBy: { name: "asc" },
    });

    const formatted = campuses.map((c) => ({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      type: c.type,
      city: c.city,
      province: c.province,
      accreditation: c.accreditation,
      websiteUrl: c.websiteUrl,
      admissionPaths: JSON.parse(c.admissionPaths || "[]") as string[],
      majorsCount: c.majors.length,
    }));

    return NextResponse.json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error("BK GET campuses error:", error);
    return NextResponse.json({ error: "Gagal mengambil data kampus." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const auth = await authorizeBKRequest(req, "bk:campuses:write", {
      resourceType: "Campus",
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
        status: "ALERT",
        details: { rejectedUrl: websiteUrl.trim().slice(0, 100) },
      });
      return NextResponse.json(
        { error: "URL website kampus wajib menggunakan protokol http:// atau https:// yang valid." },
        { status: 400 }
      );
    }

    const created = await prisma.campus.create({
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
      action: "CRUD_CAMPUS_CREATE",
      resourceType: "Campus",
      resourceId: created.id,
      status: "SUCCESS",
      details: { shortName: created.shortName },
    });

    return NextResponse.json({
      success: true,
      message: "Kampus baru berhasil ditambahkan ke direktori.",
      data: created,
    });
  } catch (error) {
    console.error("BK POST campus error:", error);
    return NextResponse.json({ error: "Gagal menambahkan kampus." }, { status: 500 });
  }
}
