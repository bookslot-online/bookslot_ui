import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";
import { rememberAdminWorkspace } from "./adminWorkspaceCache";
import type { WeeklyHourBlock } from "./types";
import type { HeroSlideLayout } from "./heroSlideLayout";

const API_BASE = getApiBase();

export type RetranslatePolicy = "REPLACE_AUTO" | "KEEP_MANUAL";

export type TranslationJobDto = {
  status: "RUNNING" | "DONE" | "FAILED" | string;
  done: number;
  total: number;
  message?: string;
  currentKind?: string | null;
  currentLabel?: string | null;
};

export type WorkspaceAdminDto = {
  id: string;
  hostLabel: string;
  titlesByLocale: Record<string, string>;
  taglineByLocale?: Record<string, string>;
  heroKickerByLocale?: Record<string, string>;
  heroHintByLocale?: Record<string, string>;
  heroKickerEnabled?: boolean;
  heroHintEnabled?: boolean;
  heroTaglineEnabled?: boolean;
  aboutByLocale: Record<string, string>;
  city?: string;
  cityByLocale?: Record<string, string>;
  addressLine?: string;
  mapsPlaceId?: string;
  phoneE164?: string;
  instagramHandle?: string;
  threadsHandle?: string;
  facebookHandle?: string;
  tiktokHandle?: string;
  youtubeHandle?: string;
  pinterestHandle?: string;
  telegramHandle?: string;
  xHandle?: string;
  whatsappHandle?: string;
  logoAssetPath?: string;
  heroAssetPath?: string;
  heroAssetPaths?: string[];
  heroSlideLayouts?: HeroSlideLayout[];
  accentColorHex?: string;
  accentColorHexLight?: string;
  accentColorHexDark?: string;
  accentForegroundHexLight?: string;
  accentForegroundHexDark?: string;
  heroTextMode?: string;
  heroTextSize?: string;
  heroTextColor?: string;
  heroCopyX?: number;
  heroCopyY?: number;
  ianaTimeZone?: string;
  weeklyHours?: WeeklyHourBlock[];
  published?: boolean;
  defaultCurrency?: string;
  sourceLocale?: string;
  retranslatePolicy?: RetranslatePolicy;
  rememberRetranslatePolicy?: boolean;
  forceTranslate?: boolean;
  translationQueued?: boolean;
  manualLocalesByField?: Record<string, string[]>;
  contentRetranslatePolicy?: string;
  contentSourceLocale?: string;
  serviceCatalogEnabled?: boolean;
  serviceCatalogMinCount?: number;
  serviceCatalogDetailSize?: string;
  serviceGroupNamesByLocale?: Record<string, string[]>;
};

export async function fetchAdminWorkspace(
  workspaceId: string,
  skipAuthRedirect?: boolean,
): Promise<WorkspaceAdminDto> {
  const dto = await fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}`,
    undefined,
    skipAuthRedirect,
  );
  rememberAdminWorkspace(dto);
  return dto;
}

export async function patchAdminWorkspace(
  workspaceId: string,
  patch: Partial<WorkspaceAdminDto>,
  skipAuthRedirect?: boolean,
): Promise<WorkspaceAdminDto> {
  const dto = await fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(patch),
    },
    skipAuthRedirect,
  );
  rememberAdminWorkspace(dto);
  return dto;
}

export async function runWorkspaceTranslations(
  workspaceId: string,
  options?: {
    retranslatePolicy?: RetranslatePolicy;
    rememberRetranslatePolicy?: boolean;
  },
): Promise<TranslationJobDto> {
  return fetchJSON<TranslationJobDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/translations/run`,
    {
      method: "POST",
      body: options ? JSON.stringify(options) : undefined,
    },
  );
}

export async function fetchTranslationJob(workspaceId: string): Promise<TranslationJobDto> {
  return fetchJSON<TranslationJobDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/translations/status`,
  );
}

export type OwnerCopyLocaleTranslateField = {
  id: string;
  role: string;
  sourceText: string;
};

export async function translateOwnerCopyLocale(
  workspaceId: string,
  body: {
    sourceLocale: string;
    targetLocale: string;
    fields: OwnerCopyLocaleTranslateField[];
    manualLocalesByField?: Record<string, string[]>;
    retranslatePolicy?: RetranslatePolicy;
    rememberRetranslatePolicy?: boolean;
  },
): Promise<Record<string, string>> {
  const response = await fetchJSON<{ valuesByField?: Record<string, string> }>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/translations/locale`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
  return response.valuesByField ?? {};
}

export async function uploadWorkspaceLogo(
  workspaceId: string,
  file: File,
): Promise<WorkspaceAdminDto> {
  const data = new FormData();
  data.set("file", file);
  const dto = await fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/logo`,
    { method: "POST", body: data },
  );
  rememberAdminWorkspace(dto);
  return dto;
}

export async function uploadWorkspaceHero(
  workspaceId: string,
  file: File,
): Promise<WorkspaceAdminDto> {
  const data = new FormData();
  data.set("file", file);
  const dto = await fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/hero`,
    { method: "POST", body: data },
  );
  rememberAdminWorkspace(dto);
  return dto;
}