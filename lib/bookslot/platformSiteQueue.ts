export type PlatformSiteStatus = "draft" | "waiting" | "expired" | "claimed";
export type PlatformSitePrimary = "finish" | "copy" | "renew" | "open";

export type PlatformSiteRow = {
  claimStatus?: string | null;
  token?: string | null;
  tokenExpired?: boolean;
  workspace: { published?: boolean | null; id: string; hostLabel: string };
};

export function platformSiteStatus(row: PlatformSiteRow): PlatformSiteStatus {
  if (row.claimStatus === "CLAIMED") return "claimed";
  if (!row.workspace.published) return "draft";
  if (row.token && row.tokenExpired) return "expired";
  return "waiting";
}

export function visiblePlatformSites<T extends { claimStatus?: string | null }>(
  rows: T[],
  claimedTab: boolean,
): T[] {
  return rows.filter((row) =>
    claimedTab ? row.claimStatus === "CLAIMED" : row.claimStatus !== "CLAIMED",
  );
}

export function platformSitePrimaryAction(status: PlatformSiteStatus): PlatformSitePrimary {
  if (status === "draft") return "finish";
  if (status === "expired") return "renew";
  if (status === "claimed") return "open";
  return "copy";
}

export function canDeletePlatformSite(status: PlatformSiteStatus): boolean {
  return status !== "claimed";
}

export function shouldIssueClaimToken(row: { token?: string | null; tokenExpired?: boolean }): boolean {
  return !row.token || Boolean(row.tokenExpired);
}

export function isClaimedTab(search: string | URLSearchParams | null | undefined): boolean {
  if (search == null) return false;
  const params =
    typeof search === "string"
      ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
      : search;
  return params.get("tab") === "claimed";
}

export function platformSitesNavActive(pathname: string, _search: string = ""): boolean {
  return pathname === "/admin/platform/sites" || pathname.startsWith("/admin/platform/sites/");
}
