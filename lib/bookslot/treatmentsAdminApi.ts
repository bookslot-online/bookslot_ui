import { rememberAdminEntity } from "@/lib/admin/adminEntityCache";
import { cacheAdminQueryData } from "@/lib/admin/adminQueryClient";
import { adminTreatmentsEntityKey, adminTreatmentsQueryKey } from "@/lib/admin/adminQueryKeys";
import { fetchJSON } from "@/lib/api";
import { apiUrl, getApiBase } from "@/lib/apiBase";
import type { HeroSlideLayout } from "./heroSlideLayout";
import type { TreatmentPricing } from "./treatmentPricing";
import type { BookingQuestionDto } from "./types";
import type { RetranslatePolicy } from "./workspaceAdminApi";

const API_BASE = getApiBase();

export type TreatmentAdminDto = {
  id: string;
  workspaceId: string;
  titlesByLocale: Record<string, string>;
  descriptionsByLocale: Record<string, string>;
  priceMinorUnits: number;
  currency?: string | null;
  durationMinutes: number;
  bufferMinutes?: number;
  bookingQuestions?: BookingQuestionDto[];
  pricing?: TreatmentPricing;
  coverAssetPath?: string;
  resultAssetPaths?: string[];
  resultAssetLayouts?: HeroSlideLayout[];
  categoriesByLocale?: Record<string, string>;
  sortIndex: number;
  published: boolean;
  sourceLocale?: string;
  retranslatePolicy?: RetranslatePolicy;
  rememberRetranslatePolicy?: boolean;
  forceTranslate?: boolean;
  translationQueued?: boolean;
  manualLocalesByField?: Record<string, string[]>;
};

export async function fetchAdminTreatments(workspaceId: string): Promise<TreatmentAdminDto[]> {
  const u = apiUrl("/api/v1/bookslot/admin/treatments");
  u.searchParams.set("workspaceId", workspaceId);
  const items = await fetchJSON<TreatmentAdminDto[]>(u.toString());
  rememberAdminEntity(adminTreatmentsEntityKey(workspaceId), items);
  cacheAdminQueryData(adminTreatmentsQueryKey(workspaceId), items);
  return items;
}

export async function createTreatment(body: Omit<TreatmentAdminDto, "id"> & { id?: string }): Promise<TreatmentAdminDto> {
  return fetchJSON<TreatmentAdminDto>(`${API_BASE}/api/v1/bookslot/admin/treatments`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function replaceTreatment(body: TreatmentAdminDto): Promise<TreatmentAdminDto> {
  return fetchJSON<TreatmentAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/treatments/${encodeURIComponent(body.id)}`,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
  );
}

export async function uploadTreatmentPhoto(id: string, file: File): Promise<TreatmentAdminDto> {
  const data = new FormData();
  data.set("file", file);
  return fetchJSON<TreatmentAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/treatments/${encodeURIComponent(id)}/photos`,
    { method: "POST", body: data },
  );
}

export async function deleteTreatment(id: string): Promise<void> {
  await fetchJSON<void>(`${API_BASE}/api/v1/bookslot/admin/treatments/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function registerTreatmentCategory(
  workspaceId: string,
  name: string,
  sourceLocale: string,
): Promise<string[]> {
  return fetchJSON<string[]>(`${API_BASE}/api/v1/bookslot/admin/treatments/categories/register`, {
    method: "PUT",
    body: JSON.stringify({ workspaceId, to: name, sourceLocale }),
  });
}

export async function rewriteTreatmentCategory(
  workspaceId: string,
  from: string,
  to: string,
  extras?: {
    sourceLocale?: string;
    retranslatePolicy?: RetranslatePolicy;
    rememberRetranslatePolicy?: boolean;
    forceTranslate?: boolean;
  },
): Promise<TreatmentAdminDto[]> {
  return fetchJSON<TreatmentAdminDto[]>(`${API_BASE}/api/v1/bookslot/admin/treatments/categories`, {
    method: "POST",
    body: JSON.stringify({ workspaceId, from, to, ...extras }),
  });
}