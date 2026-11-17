import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { resolveHostLabel } from "@/lib/bookslot/resolveHostLabel";
import { isFullyAuthenticatedInToken } from "@/lib/auth/authSession";
import { decodeJwtRoles, hasAnyRole } from "@/lib/auth/jwtRoles";

const PLATFORM_ROOT = process.env.PLATFORM_ROOT_DOMAIN ?? "bookslot.online";

const SALON_ADMIN_ROLES = ["SALON_OWNER", "SALON_ADMIN", "STAFF", "ADMIN"];

const PUBLIC_PREFIXES = ["/_next", "/favicon", "/assets", "/.well-known"];
const PUBLIC_AUTH = new Set(["/auth/login", "/auth/register"]);

function isPublicAsset(pathname: string) {
  return PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = req.headers.get("host") ?? "";
  const label = resolveHostLabel(host, PLATFORM_ROOT);
  const requestHeaders = new Headers(req.headers);

  if (label) {
    requestHeaders.set("x-bookslot-host-label", label);
  }

  if (isPublicAsset(pathname)) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get("at")?.value;
    if (!token) {
      const url = new URL("/auth/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (!isFullyAuthenticatedInToken(token)) {
      const url = new URL("/auth/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    const roles = decodeJwtRoles(token);
    if (!hasAnyRole(roles, SALON_ADMIN_ROLES)) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (PUBLIC_AUTH.has(pathname)) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (pathname.startsWith("/onboarding")) {
    const token = req.cookies.get("at")?.value;
    if (!token) {
      const url = new URL("/auth/register", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (
    label &&
    !pathname.startsWith("/salon") &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/auth") &&
    !pathname.startsWith("/onboarding")
  ) {
    const url = req.nextUrl.clone();
    url.pathname = `/salon${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
