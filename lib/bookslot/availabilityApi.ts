import { apiUrl, getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type PublicSlot = {
  localTime: string;
  startsAt: string;
};

export type PublicAvailability = {
  slotsByDate: Record<string, PublicSlot[]>;
};

export async function fetchPublicAvailability(params: {
  workspaceId: string;
  treatmentId: string;
  from: string;
  to: string;
}): Promise<PublicAvailability> {
  const u = apiUrl("/api/v1/bookslot/public/availability");
  u.searchParams.set("workspaceId", params.workspaceId);
  u.searchParams.set("treatmentId", params.treatmentId);
  u.searchParams.set("from", params.from);
  u.searchParams.set("to", params.to);
  const res = await fetch(u.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error(`availability_failed:${res.status}`);
  return res.json() as Promise<PublicAvailability>;
}
