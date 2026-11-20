import { NextResponse } from "next/server";
import { getCurrentUserBK } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUserBK();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user });
}
