import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as bcrypt from "bcryptjs";
import { createSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/rateLimit";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan lintas-origin ditolak (CSRF)." }, { status: 403 });
    }

    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`bk_login:${ip}:${email}`, 5, 5 * 60 * 1000);
    if (!rate.allowed) {
      await logAuditEvent({
        req,
        actor: { email, role: "guest" },
        action: "RATE_LIMIT_TRIGGERED",
        resourceType: "AuthLogin",
        status: "ALERT",
        details: { retryAfterSec: rate.retryAfterSec, reason: "Melebihi batas 5 percobaan/5 menit" },
      });
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${rate.retryAfterSec} detik.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSec) },
        }
      );
    }

    const user = await prisma.userBK.findUnique({
      where: { email },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      await logAuditEvent({
        req,
        actor: { email, role: "guest" },
        action: "LOGIN_FAILED",
        resourceType: "UserBK",
        status: "DENIED",
        details: { remainingAttempts: rate.remaining },
      });
      return NextResponse.json(
        { error: "Kombinasi email atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      await logAuditEvent({
        req,
        actor: { id: user.id, email: user.email, role: user.role },
        action: "ABAC_DENIED",
        resourceType: "UserBK",
        resourceId: user.id,
        status: "DENIED",
        details: { reason: "Akun dinonaktifkan (isActive=false)" },
      });
      return NextResponse.json(
        { error: "Akun Anda sedang dinonaktifkan oleh Koordinator BK." },
        { status: 403 }
      );
    }

    const token = await createSessionToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      school: user.school,
      assignedGrades: user.assignedGrades,
      isActive: user.isActive,
      authMethod: "password",
    });

    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "LOGIN_SUCCESS",
      resourceType: "SessionBK",
      resourceId: user.id,
      status: "SUCCESS",
      details: { method: "password", school: user.school, assignedGrades: user.assignedGrades },
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        school: user.school,
        assignedGrades: user.assignedGrades,
        authMethod: "password",
      },
    });

    // Session Cookie: tanpa maxAge agar otomatis terhapus saat browser ditutup
    response.cookies.set("arah_bk_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal pada server." },
      { status: 500 }
    );
  }
}
