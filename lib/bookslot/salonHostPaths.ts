import { isLegalPath } from "@/lib/legal/legalPaths";
import { BOOKSLOT_PUSH_SW } from "./webPush";

const PUBLIC_PREFIXES = ["/_next", "/favicon", "/assets", "/brand", "/.well-known", "/api", "/csp-theme"];

export function salonHostBlockedPath(pathname: string): boolean {
  return (
    pathname.startsWith("/auth") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/claim")
  );
}

/** Favicon, assets, and the web-push service worker stay on the public root. */
export function isSalonHostPublicAsset(pathname: string): boolean {
  return (
    pathname === BOOKSLOT_PUSH_SW ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/manifest.json" ||
    PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))
  );
}

/** Whether a salon-host request should be rewritten under `/salon`. */
export function shouldRewriteSalonHostPath(pathname: string): boolean {
  if (isSalonHostPublicAsset(pathname) || isLegalPath(pathname)) {
    return false;
  }
  return (
    !pathname.startsWith("/salon") &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/auth") &&
    !pathname.startsWith("/onboarding") &&
    !pathname.startsWith("/api") &&
    pathname !== "/icon" &&
    pathname !== "/apple-icon" &&
    pathname !== "/favicon-mark"
  );
}
