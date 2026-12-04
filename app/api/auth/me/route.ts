import { NextResponse } from "next/server";
import { getCurrentUserBK } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUserBK();
  if (!user) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        googleOAuthEnabled: Boolean(
          process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ),
      },
      { status: 401 }
    );
  }
  return NextResponse.json({
    authenticated: true,
    user,
    googleOAuthEnabled: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
  });
}
