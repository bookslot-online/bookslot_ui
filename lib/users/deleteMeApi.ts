import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

function usersMeUrl(): string {
  return `${API_BASE}/api/v1/users/me`;
}

function deleteMeUrl(): string {
  const path = usersMeUrl();
  if (typeof window === "undefined") return path;
  return `${path}?frontendOrigin=${encodeURIComponent(window.location.origin)}`;
}

/** Starts the 30-day grace deletion already implemented by DELETE /api/v1/users/me. */
export async function deleteMe(): Promise<void> {
  await fetchJSON(deleteMeUrl(), { method: "DELETE" }, true);
}
