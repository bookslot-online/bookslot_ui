import { cache } from "react";
import {
  serverPublicApiOrigin,
  serverPublicRequestHeaders,
} from "@/lib/bookslot/serverPublicRequest";
import type { StorefrontPublicDto, WorkspacePublicDto } from "./types";

async function readPublicJson<T>(res: Response): Promise<T | null> {
  if (res.status === 404 || !res.ok) return null;
  const type = res.headers.get("content-type") ?? "";
  if (!type.toLowerCase().includes("application/json")) return null;
  return res.json() as Promise<T>;
}

export const fetchWorkspaceByHost = cache(async (hostLabel: string): Promise<WorkspacePublicDto | null> => {
  try {
    const res = await fetch(
      `${await serverPublicApiOrigin()}/api/v1/bookslot/public/workspaces/by-host/${encodeURIComponent(hostLabel)}`,
      { cache: "no-store", headers: await serverPublicRequestHeaders() },
    );
    return await readPublicJson<WorkspacePublicDto>(res);
  } catch {
    return null;
  }
});

export async function fetchStorefront(workspaceId: string): Promise<StorefrontPublicDto | null> {
  try {
    const u = new URL(`${await serverPublicApiOrigin()}/api/v1/bookslot/public/storefront`);
    u.searchParams.set("workspaceId", workspaceId);
    const res = await fetch(u.toString(), {
      cache: "no-store",
      headers: await serverPublicRequestHeaders(),
    });
    return await readPublicJson<StorefrontPublicDto>(res);
  } catch {
    return null;
  }
}
