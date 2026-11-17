import { fetchJSON } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type PortfolioAssetAdminDto = {
  id: string;
  workspaceId: string;
  assetPath: string;
  captionsByLocale: Record<string, string>;
  sortIndex: number;
  published: boolean;
};

export async function fetchAdminPortfolio(workspaceId: string): Promise<PortfolioAssetAdminDto[]> {
  const u = new URL(`${API_BASE}/api/v1/bookslot/admin/portfolio`);
  u.searchParams.set("workspaceId", workspaceId);
  return fetchJSON<PortfolioAssetAdminDto[]>(u.toString());
}

export async function createPortfolioAsset(
  body: Omit<PortfolioAssetAdminDto, "id"> & { id?: string },
): Promise<PortfolioAssetAdminDto> {
  return fetchJSON<PortfolioAssetAdminDto>(`${API_BASE}/api/v1/bookslot/admin/portfolio`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function deletePortfolioAsset(id: string): Promise<void> {
  await fetchJSON<void>(`${API_BASE}/api/v1/bookslot/admin/portfolio/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}