import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  const isAuthRoute = pathname.startsWith("/api/auth");
  if (isAuthRoute) {
    return NextResponse.next();
  }

  const protectedPaths = ["/", "/admin", "/mentor", "/mentee"];
  const isProtected = protectedPaths.some((path) =>
    path === "/" ? pathname === path : pathname.startsWith(path)
  );

  if (token && (pathname === "/" || pathname === "/login")) {
    const userType = token.user_type as string;
    if (userType) {
      const dashboardUrl = new URL(
        `/${userType.toLowerCase()}/dashboard`,
        req.url
      );
      return NextResponse.redirect(dashboardUrl);
    }
  }

  if (!token && isProtected) {
    return NextResponse.redirect(new URL("/signin", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*", "/mentor/:path*", "/mentee/:path*"],
};
