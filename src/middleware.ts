import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const { pathname } = request.nextUrl;

  // Ignore internal Next.js assets, public files, and api routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Allow dedicated app routes directly on both main domain and app subdomain
  if (
    pathname === "/research" ||
    pathname.startsWith("/research/") ||
    pathname === "/library" ||
    pathname.startsWith("/library/") ||
    pathname === "/settings" ||
    pathname.startsWith("/settings/")
  ) {
    return NextResponse.next();
  }

  // Redirect legacy /app/* routes cleanly
  if (pathname === "/app" || pathname === "/app/") {
    return NextResponse.redirect(new URL("/research", request.url));
  }
  if (pathname.startsWith("/app/")) {
    const targetPath = pathname.replace(/^\/app/, "");
    return NextResponse.redirect(new URL(targetPath, request.url));
  }

  // Detect if incoming request is hitting the "app" subdomain
  const isAppSubdomain = host.startsWith("app.");

  if (isAppSubdomain && pathname === "/") {
    return NextResponse.redirect(new URL("/research", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
