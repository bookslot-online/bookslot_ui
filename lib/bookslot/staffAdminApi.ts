import { fetchJSON } from "@/lib/api";
import { apiUrl, getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type StaffMemberDto = {
  id: string;
  login?: string;
  email?: string;
  roles?: string[];
  displayName?: string;
};

export async function fetchStaff(workspaceId: string): Promise<StaffMemberDto[]> {
  const u = apiUrl("/api/v1/bookslot/admin/staff");
  u.searchParams.set("workspaceId", workspaceId);
  return fetchJSON<StaffMemberDto[]>(u.toString());
}