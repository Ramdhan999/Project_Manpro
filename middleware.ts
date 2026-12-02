import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || "arah_default_super_secret_smkn4_padalarang_key_2026"
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Proteksi rute Dasbor Guru BK di level Server / Edge
  if (pathname.startsWith("/guru-bk")) {
    const token = request.cookies.get("arah_bk_session")?.value;

    if (!token) {
      const loginUrl = new URL("/login-bk", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      await jwtVerify(token, secretKey);
      return NextResponse.next();
    } catch (err) {
      const loginUrl = new URL("/login-bk", request.url);
      loginUrl.searchParams.set("from", pathname);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("arah_bk_session");
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/guru-bk/:path*"],
};
