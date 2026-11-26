import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";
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
  aboutByLocale: Record<string, string>;
  city?: string;
  addressLine?: string;
  mapsPlaceId?: string;
  phoneE164?: string;
  instagramHandle?: string;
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
};

export async function fetchAdminWorkspace(
  workspaceId: string,
  skipAuthRedirect?: boolean,
): Promise<WorkspaceAdminDto> {
  return fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}`,
    undefined,
    skipAuthRedirect,
  );
}

export async function patchAdminWorkspace(
  workspaceId: string,
  patch: Partial<WorkspaceAdminDto>,
  skipAuthRedirect?: boolean,
): Promise<WorkspaceAdminDto> {
  return fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(patch),
    },
    skipAuthRedirect,
  );
}

export async function runWorkspaceTranslations(workspaceId: string): Promise<TranslationJobDto> {
  return fetchJSON<TranslationJobDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/translations/run`,
    { method: "POST" },
  );
}

export async function fetchTranslationJob(workspaceId: string): Promise<TranslationJobDto> {
  return fetchJSON<TranslationJobDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/translations/status`,
  );
}

export async function uploadWorkspaceLogo(
  workspaceId: string,
  file: File,
): Promise<WorkspaceAdminDto> {
  const data = new FormData();
  data.set("file", file);
  return fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/logo`,
    { method: "POST", body: data },
  );
}

export async function uploadWorkspaceHero(
  workspaceId: string,
  file: File,
): Promise<WorkspaceAdminDto> {
  const data = new FormData();
  data.set("file", file);
  return fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/hero`,
    { method: "POST", body: data },
  );
}