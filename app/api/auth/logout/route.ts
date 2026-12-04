import { NextResponse } from "next/server";
import { getCurrentUserBK } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: Request) {
  const user = await getCurrentUserBK();
  if (user) {
    await logAuditEvent({
      req,
      actor: { id: user.id, email: user.email, role: user.role },
      action: "LOGOUT",
      resourceType: "SessionBK",
      resourceId: user.id,
      status: "SUCCESS",
    });
  }

  const response = NextResponse.json({ success: true, message: "Berhasil keluar." });
  response.cookies.delete("arah_bk_session");
  response.cookies.delete("arah_oidc_tx");
  return response;
}
