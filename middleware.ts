import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET wajib dikonfigurasi di environment production.");
  }
  return new TextEncoder().encode(
    secret || "arah_default_super_secret_smkn4_padalarang_key_2026"
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/guru-bk")) {
    const token = request.cookies.get("arah_bk_session")?.value;

    if (!token) {
      const loginUrl = new URL("/login-bk", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const { payload } = await jwtVerify(token, getSecretKey());
      if (payload.isActive === false) {
        const loginUrl = new URL("/login-bk", request.url);
        loginUrl.searchParams.set("error", "Akun BK sedang nonaktif.");
        const response = NextResponse.redirect(loginUrl);
        response.cookies.delete("arah_bk_session");
        return response;
      }
      return NextResponse.next();
    } catch {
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
