import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Quick check only: no session cookie, no entry. Whether the account is approved, or an
 * admin, is decided in the page, where the database can be read.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login" || getSessionCookie(request)) return NextResponse.next();

  const signIn = pathname.startsWith("/admin") ? "/admin/login" : "/login";
  return NextResponse.redirect(new URL(signIn, request.url));
}

export const config = {
  matcher: ["/app/:path*", "/pending", "/admin/:path*"],
};
