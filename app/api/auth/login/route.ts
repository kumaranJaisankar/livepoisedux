import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  // Redirect to NextAuth signin page with keycloak provider
  const signinUrl = new URL("/api/auth/signin", request.url);
  signinUrl.searchParams.set("callbackUrl", callbackUrl);

  return NextResponse.redirect(signinUrl);
}
