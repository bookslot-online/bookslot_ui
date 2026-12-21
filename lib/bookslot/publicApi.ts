import { cache } from "react";
import { headers } from "next/headers";
import { resolveServerApiBase } from "@/lib/apiBase";
import type { StorefrontPublicDto, WorkspacePublicDto } from "./types";

async function publicApiOrigin(): Promise<string> {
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

async function publicApiHeaders(): Promise<Record<string, string>> {
  const headersInit: Record<string, string> = { Accept: "application/json" };
  try {
    const ua = (await headers()).get("user-agent");
    if (ua) headersInit["User-Agent"] = ua;
  } catch {
    // outside a request (build) — Spring still accepts the JSON Accept header
  }
  return headersInit;
}

async function readPublicJson<T>(res: Response): Promise<T | null> {
  if (res.status === 404 || !res.ok) return null;
  const type = res.headers.get("content-type") ?? "";
  if (!type.toLowerCase().includes("application/json")) return null;
  return res.json() as Promise<T>;
}

export const fetchWorkspaceByHost = cache(async (hostLabel: string): Promise<WorkspacePublicDto | null> => {
  try {
    const res = await fetch(
      `${await publicApiOrigin()}/api/v1/bookslot/public/workspaces/by-host/${encodeURIComponent(hostLabel)}`,
      { cache: "no-store", headers: await publicApiHeaders() },
    );
    return await readPublicJson<WorkspacePublicDto>(res);
  } catch {
    return null;
  }
});

export async function fetchStorefront(workspaceId: string): Promise<StorefrontPublicDto | null> {
  try {
    const u = new URL(`${await publicApiOrigin()}/api/v1/bookslot/public/storefront`);
    u.searchParams.set("workspaceId", workspaceId);
    const res = await fetch(u.toString(), { cache: "no-store", headers: await publicApiHeaders() });
    return await readPublicJson<StorefrontPublicDto>(res);
  } catch {
    return null;
  }
}
