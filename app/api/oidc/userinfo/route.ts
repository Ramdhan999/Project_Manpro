import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOidcClientId, getRequestOrigin, verifyOidcJwt } from "@/lib/oidc";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "invalid_token" }, { status: 401 });
    }

    const token = authHeader.slice(7).trim();
    const origin = getRequestOrigin(req);
    const payload = await verifyOidcJwt(token, `${origin}/api/oidc`, getOidcClientId());

    if (payload.token_use !== "access" || !payload.uid) {
      return NextResponse.json({ error: "invalid_token" }, { status: 401 });
    }

    const user = await prisma.userBK.findUnique({
      where: { id: Number(payload.uid) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        school: true,
        assignedGrades: true,
        isActive: true,
        oauthSubject: true,
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "access_denied" }, { status: 403 });
    }

    return NextResponse.json({
      sub: user.oauthSubject || `smkn4-bk-${user.id}`,
      name: user.name,
      email: user.email,
      email_verified: true,
      role: user.role,
      school: user.school,
      assigned_grades: user.assignedGrades,
    });
  } catch {
    return NextResponse.json({ error: "invalid_token" }, { status: 401 });
  }
}
