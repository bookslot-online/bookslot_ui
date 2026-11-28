export const PLATFORM_SUPPORT_WS_KEY = "bookslot.platformSupportWorkspaceId";

export type Kv = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

function paramsFromSearch(search: string | URLSearchParams | null | undefined): URLSearchParams | null {
  if (search == null) return null;
  if (search instanceof URLSearchParams) return search;
  return new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
}

export function platformStudioHref(workspaceId: string): string {
  return `/admin/calendar?workspaceId=${encodeURIComponent(workspaceId)}`;
}

export function parseSupportWorkspaceQuery(
  search: string | URLSearchParams | null | undefined,
): string | null {
  const params = paramsFromSearch(search);
  if (!params) return null;
  const raw = params.get("workspaceId")?.trim() ?? "";
  return raw || null;
}

export function writeSupportWorkspaceId(storage: Kv, workspaceId: string): void {
  storage.setItem(PLATFORM_SUPPORT_WS_KEY, workspaceId);
}

export function readSupportWorkspaceId(storage: Kv): string | null {
  const raw = storage.getItem(PLATFORM_SUPPORT_WS_KEY)?.trim() ?? "";
  return raw || null;
}

export function clearSupportWorkspaceId(storage: Kv): void {
  storage.removeItem(PLATFORM_SUPPORT_WS_KEY);
}

export function resolveSupportWorkspaceId(opts: {
  isPlatformAdmin: boolean;
  search: string | URLSearchParams | null | undefined;
  storage: Kv;
}): string | null {
  if (!opts.isPlatformAdmin) return null;
  const fromQuery = parseSupportWorkspaceQuery(opts.search);
  if (fromQuery) {
    writeSupportWorkspaceId(opts.storage, fromQuery);
    return fromQuery;
  }
  return readSupportWorkspaceId(opts.storage);
}
