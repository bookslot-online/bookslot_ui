import { parseSupportWorkspaceQuery } from "@/lib/bookslot/platformSupportWorkspace";

export function shouldRedirectAdminToOnboarding(
  hydrated: boolean,
  workspaceId: string | null | undefined,
  hasSession = true,
  isPlatformAdmin = false,
): boolean {
  if (isPlatformAdmin) return false;
  return hydrated && hasSession && !workspaceId;
}

function isPlatformAdminStayPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === "/admin/account" ||
    pathname.startsWith("/admin/account/") ||
    pathname.startsWith("/admin/phone-setup")
  );
}

/** Platform admins without a pinned salon land on the client-sites queue — not salon admin. */
export function shouldRedirectPlatformAdminToSites(opts: {
  hydrated: boolean;
  isPlatformAdmin: boolean;
  workspaceId: string;
  platformRoute: boolean;
  search: string | URLSearchParams | null | undefined;
  pathname?: string | null;
}): boolean {
  if (!opts.hydrated || !opts.isPlatformAdmin || opts.platformRoute || opts.workspaceId) {
    return false;
  }
  if (isPlatformAdminStayPath(opts.pathname)) {
    return false;
  }
  return !parseSupportWorkspaceQuery(opts.search);
}
