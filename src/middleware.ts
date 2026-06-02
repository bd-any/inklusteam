import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROLE_PREFIX: Record<string, string> = {
  "/student": "student",
  "/teacher": "teacher",
  "/moderator": "moderator",
  "/expert": "expert",
  "/admin": "admin",
  "/researcher": "researcher",
};

function getRequiredRole(pathname: string) {
  return Object.entries(ROLE_PREFIX).find(([prefix]) =>
    pathname.startsWith(prefix),
  )?.[1];
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requiredRole = getRequiredRole(pathname);

  if (!requiredRole) {
    return NextResponse.next();
  }

  const role = request.cookies.get("sp_role")?.value;

  if (!role) {
    return NextResponse.next();
  }

  const roleMatches = role === requiredRole || (requiredRole === "expert" && role === "methodist");

  if (!roleMatches) {
    const dashboardPrefix = role === "methodist" ? "expert" : role;
    const redirectUrl = new URL(`/${dashboardPrefix}/dashboard`, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/student/:path*",
    "/teacher/:path*",
    "/moderator/:path*",
    "/expert/:path*",
    "/admin/:path*",
    "/researcher/:path*",
  ],
};
