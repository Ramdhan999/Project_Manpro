import { NextResponse } from "next/server";
import { getOidcPublicJwks } from "@/lib/oidc";

export const dynamic = "force-dynamic";

export async function GET() {
  const jwks = await getOidcPublicJwks();
  return NextResponse.json(jwks, {
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
