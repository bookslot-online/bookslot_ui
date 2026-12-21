import { resolvePublicServerApiOrigin } from "@/lib/bookslot/apiUpstream";

/** Match `next.config.ts` rewrites (`127.0.0.1:9999`) to avoid localhost → ::1 connection issues. */
const LOCAL_API = "http://127.0.0.1:9999";
const DEFAULT_PLATFORM_ROOT = "bookslot.online";

function configuredApiBase(): string | null {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : null;
}

function stripTrailingSlash(origin: string): string {
  return origin.trim().replace(/\/$/, "");
}

function hostnameOf(origin: string): string | null {
  try {
    const withScheme = origin.includes("://") ? origin : `https://${origin}`;
    return new URL(withScheme).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isLoopbackRequestHost(hostHeader: string): boolean {
  const hostname = hostHeader.split(":")[0]?.toLowerCase() ?? "";
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".localhost");
}

/** Orange-cloud `api.{root}` — Cloudflare JS-challenges Node fetches from Vercel. */
export function isOrangeCloudApiOrigin(
  origin: string | null | undefined,
  platformRootDomain?: string | null,
): boolean {
  if (!origin?.trim()) return false;
  const host = hostnameOf(origin);
  if (!host) return false;
  const root = (platformRootDomain?.trim() || DEFAULT_PLATFORM_ROOT).toLowerCase();
  return host === `api.${root}`;
}

export type ServerApiBaseInput = {
  apiProxyOrigin?: string | null;
  publicApiBase?: string | null;
  platformRootDomain?: string | null;
  requestHost?: string | null;
  requestProto?: string | null;
};

/**
 * Origin for server-side Spring fetches.
 * Never fetch orange-cloud `api.{root}` directly from Node — use platform apex
 * `/api`, `API_PROXY_ORIGIN`, or local Spring.
 */
export function resolveServerApiBase(input: ServerApiBaseInput): string {
  return resolvePublicServerApiOrigin(input);
}

/**
 * Browser-facing URLs stay same-origin `/api` (Next rewrites to Spring).
 * Cross-origin `NEXT_PUBLIC_API_BASE_URL` would drop the first-party `at` cookie.
 */
export function getApiBase(): string {
  if (typeof window !== "undefined") {
    return "";
  }
  return configuredApiBase() ?? "";
}

/** Absolute origin for server-side fetch when no request headers are available. */
export function getServerApiBase(): string {
  return resolveServerApiBase({
    apiProxyOrigin: process.env.API_PROXY_ORIGIN,
    publicApiBase: configuredApiBase(),
    platformRootDomain:
      process.env.PLATFORM_ROOT_DOMAIN ?? process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN,
  });
}

/** Build an API URL that stays same-origin in the browser. */
export function apiUrl(path: string): URL {
  const configured = configuredApiBase();
  const origin =
    configured ??
    (typeof globalThis.location?.origin === "string" ? globalThis.location.origin : LOCAL_API);
  return new URL(path, `${origin}/`);
}
