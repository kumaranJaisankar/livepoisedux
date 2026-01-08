import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  console.log("Token in logout:", token); // Debug log
  console.log("ID Token:", token?.idToken); // Debug log

  const appLoginUrl = `${process.env.NEXT_PUBLIC_APP_URL}/signin`;

  const logoutParams = new URLSearchParams({
    client_id: process.env.KEYCLOAK_CLIENT_ID ?? "",
    post_logout_redirect_uri: appLoginUrl,
  });

  if (token?.idToken) {
    logoutParams.set("id_token_hint", String(token.idToken));
    console.log("Added id_token_hint to logout URL"); // Debug log
  } else {
    console.log("No idToken found in token"); // Debug log
  }

  const keycloakLogoutUrl = `${process.env.KEYCLOAK_URL}/realms/${
    process.env.KEYCLOAK_REALM
  }/protocol/openid-connect/logout?${logoutParams.toString()}`;

  console.log("Keycloak logout URL:", keycloakLogoutUrl); // Debug log

  return NextResponse.redirect(keycloakLogoutUrl);
}
