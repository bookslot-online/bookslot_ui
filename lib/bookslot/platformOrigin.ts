import { resolveHostLabel } from "./resolveHostLabel";

const PLATFORM_ROOT = process.env.PLATFORM_ROOT_DOMAIN ?? "bookslot.online";

/** Marketing / operator apex — never a client storefront subdomain. */
export function platformApexUrl(origin: string): string {
  try {
    const url = new URL(origin);
    return platformOriginFromHost(url.host, url.protocol);
  } catch {
    return "/";
  }
}

export function platformOriginFromHost(hostHeader: string, protocol: string): string {
  const host = hostHeader.trim() || "localhost";
  const hostname = host.split(":")[0]?.toLowerCase() ?? "localhost";
  const portSuffix = host.slice(hostname.length);
  const proto = `${protocol.replace(/:$/, "")}:`;

  let apex = hostname;
  if (hostname.endsWith(".localhost")) {
    apex = "localhost";
  } else if (hostname === `www.${PLATFORM_ROOT}` || hostname.endsWith(`.${PLATFORM_ROOT}`)) {
    apex = PLATFORM_ROOT;
  }

  const keepDevPort = apex === "localhost" || apex === "127.0.0.1";
  return `${proto}//${apex}${keepDevPort ? portSuffix : ""}`;
}

/** Owner login/admin live on the platform apex, not the public salon host. */
export function platformOperatorUrl(
  hostHeader: string,
  protocol: string,
  pathname: string,
  search = "",
): string | null {
  const label = resolveHostLabel(hostHeader, PLATFORM_ROOT);
  if (!label) return null;
  const origin = platformOriginFromHost(hostHeader, protocol);
  const url = new URL(pathname || "/", origin);
  if (search) {
    url.search = search.startsWith("?") ? search : `?${search}`;
  }
  return url.toString();
}
