import { NextRequest, NextResponse } from "next/server";
import { decodeSession, SESSION_COOKIE } from "@/lib/auth";

const PROTECTED_PATHS: string[] = [];

const PUBLIC_PATHS = ["/login", "/register"];

const PUBLIC_API_PREFIX = "/api/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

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

  if (PUBLIC_PATHS.includes(pathname)) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (token) {
      const session = await decodeSession(token);
      if (session) {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    return NextResponse.next();
  }

  const isProtected =
    PROTECTED_PATHS.includes(pathname) ||
    pathname.startsWith("/api/scan");

  if (isProtected) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;

    if (!token) {
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }

    const session = await decodeSession(token);

    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("expired", "true");
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
