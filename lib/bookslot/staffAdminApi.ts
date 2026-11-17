import { fetchJSON } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type StaffMemberDto = {
  id: string;
  login?: string;
  email?: string;
  roles?: string[];
  displayName?: string;
};

export async function fetchStaff(workspaceId: string): Promise<StaffMemberDto[]> {
  const u = new URL(`${API_BASE}/api/v1/bookslot/admin/staff`);
  u.searchParams.set("workspaceId", workspaceId);
  return fetchJSON<StaffMemberDto[]>(u.toString());
}