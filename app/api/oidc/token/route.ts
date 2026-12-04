import { NextResponse } from "next/server";
import { exchangeAuthorizationCode, getRequestOrigin } from "@/lib/oidc";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`oidc_token:${ip}`, 20, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "too_many_requests", error_description: "Rate limit token endpoint terlampaui." },
        { status: 429 }
      );
    }

    let grantType = "";
    let code = "";
    let clientId = "";
    let redirectUri = "";
    let codeVerifier = "";

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData();
      grantType = String(form.get("grant_type") || "");
      code = String(form.get("code") || "");
      clientId = String(form.get("client_id") || "");
      redirectUri = String(form.get("redirect_uri") || "");
      codeVerifier = String(form.get("code_verifier") || "");
    } else {
      const body = await req.json();
      grantType = String(body.grant_type || "");
      code = String(body.code || "");
      clientId = String(body.client_id || "");
      redirectUri = String(body.redirect_uri || "");
      codeVerifier = String(body.code_verifier || "");
    }

    if (grantType !== "authorization_code") {
      return NextResponse.json(
        { error: "unsupported_grant_type", error_description: "Hanya authorization_code yang didukung." },
        { status: 400 }
      );
    }

    if (!code || !clientId || !redirectUri || !codeVerifier) {
      return NextResponse.json(
        { error: "invalid_request", error_description: "Parameter code, client_id, redirect_uri, dan code_verifier wajib diisi." },
        { status: 400 }
      );
    }

    const origin = getRequestOrigin(req);
    const result = await exchangeAuthorizationCode({
      req,
      code,
      clientId,
      redirectUri,
      codeVerifier,
      issuer: `${origin}/api/oidc`,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, error_description: result.errorDescription },
        { status: result.status }
      );
    }

    return NextResponse.json(result.tokenResponse, {
      headers: {
        "Cache-Control": "no-store",
        Pragma: "no-cache",
      },
    });
  } catch (error) {
    console.error("OIDC token error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
