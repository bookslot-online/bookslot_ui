const LOCAL_API = "http://127.0.0.1:9999";
const DEFAULT_PLATFORM_ROOT = "bookslot.online";

function platformRootDomain(): string {
  return (
    process.env.PLATFORM_ROOT_DOMAIN ??
    process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN ??
    DEFAULT_PLATFORM_ROOT
  ).toLowerCase();
}

function configuredApiBase(): string | null {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : null;
}

function stripOrigin(origin: string): string {
  return origin.trim().replace(/\/$/, "");
}

function hostnameOf(origin: string): string | null {
  try {
    const withScheme = origin.includes("://") ? origin : `https://${origin}`;
    return new URL(withScheme).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isOrangeCloudApiOrigin(origin: string | null | undefined, platformRootDomain?: string | null): boolean {
  if (!origin?.trim()) return false;
  const host = hostnameOf(origin);
  if (!host) return false;
  const root = (platformRootDomain?.trim() || DEFAULT_PLATFORM_ROOT).toLowerCase();
  return host === `api.${root}`;
}

export function platformApexHttpsOrigin(root = platformRootDomain()): string {
  return `https://www.${root}`;
}

function isBookslotProductionHost(hostname: string, root: string): boolean {
  const host = hostname.toLowerCase();
  return host === root || host === `www.${root}` || host.endsWith(`.${root}`);
}

/**
 * Server-side public API origin when orange-cloud `api.{root}` is configured.
 * Uses platform apex `/api` (Vercel edge + UA) — not direct `api.{root}` Node fetch.
 */
export function resolvePublicServerApiOrigin(input: {
  requestHost?: string | null;
  requestProto?: string | null;
  apiProxyOrigin?: string | null;
  publicApiBase?: string | null;
  platformRootDomain?: string | null;
}): string {
  const root = (input.platformRootDomain?.trim() || DEFAULT_PLATFORM_ROOT).toLowerCase();
  const proxy = input.apiProxyOrigin?.trim();
  if (proxy && !isOrangeCloudApiOrigin(proxy, root)) {
    return stripOrigin(proxy);
  }

  const publicApi = input.publicApiBase?.trim() || configuredApiBase();
  const orangeCloud = Boolean(publicApi && isOrangeCloudApiOrigin(publicApi, root));

  const hostHeader = input.requestHost?.split(",")[0]?.trim();
  if (hostHeader) {
    const hostname = hostHeader.split(":")[0]?.toLowerCase() ?? "";
    const isLoopback =
      hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".localhost");
    if (!isLoopback) {
      if (orangeCloud && isBookslotProductionHost(hostname, root)) {
        return platformApexHttpsOrigin(root);
      }
      const proto = (input.requestProto?.split(",")[0]?.trim() || "https").replace(/:$/, "");
      return `${proto}://${hostHeader}`;
    }
  }

  if (publicApi && !orangeCloud) {
    return stripOrigin(publicApi);
  }
  if (orangeCloud) {
    return platformApexHttpsOrigin(root);
  }

  return LOCAL_API;
}

/** Upstream Spring origin for the same-origin `/api` App Route (forwards User-Agent). */
export function resolveSpringApiUpstreamOrigin(): string {
  const root = platformRootDomain();
  const direct = process.env.API_PROXY_ORIGIN?.trim();
  if (direct && !isOrangeCloudApiOrigin(direct, root)) {
    return stripOrigin(direct);
  }

  const configured = configuredApiBase();
  if (configured) {
    return stripOrigin(configured);
  }

  return LOCAL_API;
}