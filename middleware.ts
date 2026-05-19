import { NextRequest, NextResponse } from "next/server";
import { decodeSession, SESSION_COOKIE } from "@/lib/auth";

// Routes that require a valid session
const PROTECTED_PATHS = ["/"];

// Routes that are always public
const PUBLIC_PATHS = ["/login", "/register"];

// API routes that never need auth checking here
const PUBLIC_API_PREFIX = "/api/auth";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always allow public API routes, static files, and Next internals
  if (
    pathname.startsWith(PUBLIC_API_PREFIX) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/og-image") ||
    pathname.startsWith("/apple-touch-icon") ||
    pathname.startsWith("/manifest") ||
    pathname.startsWith("/robots") ||
    pathname.startsWith("/sitemap")
  ) {
    return NextResponse.next();
  }

  // Always allow public pages
  if (PUBLIC_PATHS.includes(pathname)) {
    // If already logged in, redirect away from login/register
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (token) {
      const session = decodeSession(token);
      if (session) {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    return NextResponse.next();
  }

  // Protected routes — check session
  const isProtected =
    PROTECTED_PATHS.includes(pathname) ||
    pathname.startsWith("/api/scan"); // all scan APIs also require auth

  if (isProtected) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;

    if (!token) {
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }

    const session = decodeSession(token);

    if (!session) {
      // Expired or invalid
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("expired", "true");
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
