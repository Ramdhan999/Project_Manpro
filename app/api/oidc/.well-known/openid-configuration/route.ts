import { NextResponse } from "next/server";
import { getRequestOrigin } from "@/lib/oidc";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = getRequestOrigin(req);
  const issuer = `${origin}/api/oidc`;

  return NextResponse.json({
    issuer,
    authorization_endpoint: `${origin}/sso/authorize`,
    token_endpoint: `${origin}/api/oidc/token`,
    userinfo_endpoint: `${origin}/api/oidc/userinfo`,
    jwks_uri: `${origin}/api/oidc/jwks`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code"],
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["RS256"],
    scopes_supported: ["openid", "profile", "email", "role"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_post"],
    code_challenge_methods_supported: ["S256"],
    claims_supported: [
      "sub",
      "iss",
      "aud",
      "exp",
      "iat",
      "nonce",
      "name",
      "email",
      "email_verified",
      "role",
      "school",
      "assigned_grades",
    ],
  });
}
