import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard")) {
    const token = request.cookies.get("bechedaw_token")?.value;
    const betterAuthSession =
      request.cookies.get("better-auth.session_token")?.value ||
      request.cookies.get("__Secure-better-auth.session_token")?.value;

    // Note: localStorage token is client-side only; keep client guard in DashboardLayout
    // and use cookie check here if you also set a cookie on login.
    if (!token && !betterAuthSession) {
      // Allow client-side localStorage check to avoid false redirects in dev
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};