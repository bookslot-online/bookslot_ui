import { cache } from "react";
import { getServerApiBase } from "@/lib/apiBase";
import type { StorefrontPublicDto, WorkspacePublicDto } from "./types";

const API_BASE = getServerApiBase();

export const fetchWorkspaceByHost = cache(async (hostLabel: string): Promise<WorkspacePublicDto | null> => {
  const res = await fetch(
    `${API_BASE}/api/v1/bookslot/public/workspaces/by-host/${encodeURIComponent(hostLabel)}`,
    { cache: "no-store" },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`workspace_fetch_failed:${res.status}`);
  return res.json();
});

export async function fetchStorefront(workspaceId: string): Promise<StorefrontPublicDto> {
  const u = new URL(`${API_BASE}/api/v1/bookslot/public/storefront`);
  u.searchParams.set("workspaceId", workspaceId);
  const res = await fetch(u.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error(`storefront_fetch_failed:${res.status}`);
  return res.json();
}