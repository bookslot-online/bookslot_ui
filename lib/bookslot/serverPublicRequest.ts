import { headers } from "next/headers";
import { resolveServerApiBase } from "@/lib/apiBase";
import { BOOKSLOT_SERVER_FETCH_USER_AGENT } from "@/lib/bookslot/serverFetchUserAgent";

/** Same-origin `/api` on tenant hosts; never the orange-cloud API host from Node. */
export async function serverPublicApiOrigin(): Promise<string> {
  try {
    const headerList = await headers();
    const forwardedHost = headerList.get("x-forwarded-host");
    const host = forwardedHost?.split(",")[0]?.trim() || headerList.get("host");
    const proto = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim();
    return resolveServerApiBase({
      apiProxyOrigin: process.env.API_PROXY_ORIGIN,
      publicApiBase: process.env.NEXT_PUBLIC_API_BASE_URL,
      platformRootDomain:
        process.env.PLATFORM_ROOT_DOMAIN ?? process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN,
      requestHost: host,
      requestProto: proto,
    });
  } catch {
    return resolveServerApiBase({
      apiProxyOrigin: process.env.API_PROXY_ORIGIN,
      publicApiBase: process.env.NEXT_PUBLIC_API_BASE_URL,
      platformRootDomain:
        process.env.PLATFORM_ROOT_DOMAIN ?? process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN,
    });
  }
}

/** Absolute URL for Spring file routes, using the tenant `/api` rewrite when needed. */
export async function resolveServerPublicAssetUrl(src: string): Promise<string | null> {
  const path = src.trim();
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/api/")) return `${await serverPublicApiOrigin()}${path}`;
  return null;
}

export async function serverPublicRequestHeaders(accept = "application/json"): Promise<Record<string, string>> {
  let userAgent = BOOKSLOT_SERVER_FETCH_USER_AGENT;
  try {
    const incoming = (await headers()).get("user-agent")?.trim();
    if (incoming) userAgent = incoming;
  } catch {
    // outside a request (build)
  }
  return { Accept: accept, "User-Agent": userAgent };
}