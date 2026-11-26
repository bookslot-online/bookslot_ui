import { fetchJSON } from "@/lib/api";
import { apiUrl, getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type PortfolioAssetAdminDto = {
  id: string;
  workspaceId: string;
  assetPath: string;
  captionsByLocale: Record<string, string>;
  sortIndex: number;
  published: boolean;
};

export async function fetchAdminPortfolio(workspaceId: string): Promise<PortfolioAssetAdminDto[]> {
  const u = apiUrl("/api/v1/bookslot/admin/portfolio");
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

export async function uploadPortfolioAsset(
  workspaceId: string,
  file: File,
  caption: string,
): Promise<PortfolioAssetAdminDto> {
  const data = new FormData();
  data.set("workspaceId", workspaceId);
  data.set("file", file);
  if (caption.trim()) data.set("caption", caption.trim());
  return fetchJSON<PortfolioAssetAdminDto>(`${API_BASE}/api/v1/bookslot/admin/portfolio/upload`, {
    method: "POST",
    body: data,
  });
}

export async function deletePortfolioAsset(id: string): Promise<void> {
  await fetchJSON<void>(`${API_BASE}/api/v1/bookslot/admin/portfolio/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}