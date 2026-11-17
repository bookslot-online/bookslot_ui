import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { isFullyAuthenticatedInToken } from "@/lib/auth/authSession"
import { isPasswordCredentialsEnabledInToken } from "@/lib/auth/passwordCredentials"
import { decodeJwtRoles, hasAnyRole } from "@/lib/auth/jwtRoles"
import { isInfoPageRoute } from "@/lib/sushiboss/infoPageRoutes"

const isPreRelease = process.env.NEXT_PUBLIC_APP_ENV === "pre-release"

const PUBLIC_PATHS = isPreRelease
    ? new Set(["/", "/faq"])
    : new Set([
        "/",
        "/faq",
        "/auth/login",
        "/auth/register",
        "/auth/forgot",
        "/auth/reset",
        "/auth/change",
        "/auth/oauth/callback",
        "/auth/cancel-account-deletion",
        "/auth/profile-setup",
        "/auth/set-password",
        "/auth/complete-account",
    ])

const PUBLIC_PREFIXES = ["/_next", "/favicon", "/assets", "/.well-known", "/images"]
const PUBLIC_EXT = /.(?:png|jpg|jpeg|gif|svg|ico|webp|css|js|map|txt|woff2?)$/i

function isPublic(pathname: string) {
    if (PUBLIC_PATHS.has(pathname)) return true
    if (isInfoPageRoute(pathname)) return true
    if (pathname.startsWith("/shop")) return true
    if (PUBLIC_PREFIXES.some(p => pathname.startsWith(p))) return true
    if (PUBLIC_EXT.test(pathname)) return true
    return false
}

export function middleware(req: NextRequest) {
    const { nextUrl, cookies } = req
    const { pathname, search } = nextUrl

    // In pre-release mode, block direct access to auth pages
    if (isPreRelease && pathname.startsWith("/auth/")) {
        return NextResponse.redirect(new URL("/", nextUrl.origin))
    }

    if (isPublic(pathname)) return NextResponse.next()

    const token = cookies.get("at")?.value

    if (!token) {
        if (isPreRelease) {
            // In pre-release, redirect to home
            return NextResponse.redirect(new URL("/", nextUrl.origin))
        } else {
            // In dev/prod, redirect to login page
            const url = new URL("/auth/login", nextUrl.origin)
            url.searchParams.set("next", pathname + search)
            return NextResponse.redirect(url)
        }
    }

    if (token && !isFullyAuthenticatedInToken(token)) {
        if (!isPasswordCredentialsEnabledInToken(token)) {
            const url = new URL("/auth/set-password", nextUrl.origin)
            url.searchParams.set("next", pathname + search)
            return NextResponse.redirect(url)
        }
        const url = new URL("/auth/profile-setup", nextUrl.origin)
        url.searchParams.set("next", pathname + search)
        return NextResponse.redirect(url)
    }

    const roles = decodeJwtRoles(token!)
    const isAdminLike = hasAnyRole(roles, ["ADMIN", "SUPERADMIN"])

    if (pathname.startsWith("/protected/admin")) {
        if (!isAdminLike) {
            return NextResponse.redirect(new URL("/", nextUrl.origin))
        }
    }
    if (pathname.startsWith("/protected/analytics")) {
        if (!hasAnyRole(roles, ["ANALYST", "ADMIN", "SUPERADMIN"])) {
            return NextResponse.redirect(new URL("/", nextUrl.origin))
        }
    }
    if (pathname.startsWith("/protected/superadmin")) {
        if (!hasAnyRole(roles, ["SUPERADMIN"])) {
            return NextResponse.redirect(new URL("/", nextUrl.origin))
        }
    }
    if (pathname.startsWith("/protected/venue")) {
        if (!hasAnyRole(roles, ["VENUE"]) && !isAdminLike) {
            return NextResponse.redirect(new URL("/", nextUrl.origin))
        }
    }
    if (pathname.startsWith("/protected/courier")) {
        if (!hasAnyRole(roles, ["COURIER"]) && !isAdminLike) {
            return NextResponse.redirect(new URL("/", nextUrl.origin))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}