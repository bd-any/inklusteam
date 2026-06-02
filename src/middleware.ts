import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROLE_PREFIX: Record<string, string> = {
  "/student": "student",
  "/teacher": "teacher",
  "/admin": "admin",
};

const ACTIVE_ROLES = new Set(["student", "teacher", "admin"]);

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

  if (!ACTIVE_ROLES.has(role)) {
    const redirectUrl = new URL("/login", request.url);
    redirectUrl.searchParams.set("message", "Bu rol tizimda faol emas");
    return NextResponse.redirect(redirectUrl);
  }

  if (role !== requiredRole) {
    const redirectUrl = new URL(`/${role}/dashboard`, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/student/:path*",
    "/teacher/:path*",
    "/admin/:path*",
  ],
};
