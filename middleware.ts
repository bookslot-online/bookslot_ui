import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { resolveHostLabel } from "@/lib/bookslot/resolveHostLabel";
import { SALON_ICON_VERSION_HEADER } from "@/lib/bookslot/salonIconVersionHeader";
import { isSalonHostPublicAsset, salonHostBlockedPath, shouldRewriteSalonHostPath } from "@/lib/bookslot/salonHostPaths";
import { adminRouteAuthFailure } from "@/lib/auth/adminRouteAccess";
import { loginNextPath } from "@/lib/auth/loginNextPath";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { AUTH_PAGE_CACHE_HEADERS } from "@/lib/security/httpHeaders";

const PLATFORM_ROOT = process.env.PLATFORM_ROOT_DOMAIN ?? "bookslot.online";

const PUBLIC_AUTH = new Set(["/auth/login", "/auth/register", "/auth/forgot", "/auth/reset"]);

function withAuthPageCache(res: NextResponse): NextResponse {
  for (const header of AUTH_PAGE_CACHE_HEADERS) {
    res.headers.set(header.key, header.value);
  }
  return res;
}

function withSalonDynamicCache(res: NextResponse): NextResponse {
  res.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate");
  res.headers.set("CDN-Cache-Control", "no-store");
  res.headers.set("Vercel-CDN-Cache-Control", "no-store");
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = req.headers.get("host") ?? "";
  const label = resolveHostLabel(host, PLATFORM_ROOT, process.env.DEV_HOST_LABEL);
  const requestHeaders = new Headers(req.headers);

  if (label) {
    requestHeaders.set("x-bookslot-host-label", label);
  }

  const iconVersion = req.nextUrl.searchParams.get("v");
  if (iconVersion) {
    requestHeaders.set(SALON_ICON_VERSION_HEADER, iconVersion);
  }

  if (pathname === "/favicon.ico") {
    const url = req.nextUrl.clone();
    url.pathname = "/favicon-mark";
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }

  if (pathname === "/apple-touch-icon.png" || pathname === "/apple-touch-icon-precomposed.png") {
    const url = req.nextUrl.clone();
    url.pathname = "/apple-icon";
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }

  if (pathname === "/icon" || pathname === "/apple-icon" || pathname === "/favicon-mark") {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (isSalonHostPublicAsset(pathname)) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (label && salonHostBlockedPath(pathname)) {
    const home = req.nextUrl.clone();
    home.pathname = "/";
    home.search = "";
    return NextResponse.redirect(home);
  }

  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get("at")?.value;
    const failure = adminRouteAuthFailure(token);
    if (failure === "unauthenticated") {
      const url = new URL("/auth/login", req.url);
      url.searchParams.set("next", safeNextPath(loginNextPath(pathname, req.nextUrl.search), pathname));
      return withAuthPageCache(NextResponse.redirect(url));
    }
    if (failure === "forbidden") {
      return withAuthPageCache(NextResponse.redirect(new URL("/", req.url)));
    }
    return withAuthPageCache(NextResponse.next({ request: { headers: requestHeaders } }));
  }

  if (PUBLIC_AUTH.has(pathname)) {
    return withAuthPageCache(NextResponse.next({ request: { headers: requestHeaders } }));
  }

  if (pathname.startsWith("/onboarding")) {
    const token = req.cookies.get("at")?.value;
    if (!token) {
      const url = new URL("/auth/register", req.url);
      url.searchParams.set("next", pathname);
      return withAuthPageCache(NextResponse.redirect(url));
    }
    return withAuthPageCache(NextResponse.next({ request: { headers: requestHeaders } }));
  }

  if (label && shouldRewriteSalonHostPath(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/salon${pathname === "/" ? "" : pathname}`;
    return withSalonDynamicCache(
      NextResponse.rewrite(url, { request: { headers: requestHeaders } }),
    );
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
