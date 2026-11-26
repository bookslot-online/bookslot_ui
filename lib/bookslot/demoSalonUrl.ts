const DEMO_DEVELOPMENT = "http://velvetnails.localhost:3000";

function originUrl(origin: string): URL | null {
  const candidates = [origin, origin.includes("://") ? "" : `http://${origin}`];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return new URL(candidate);
    } catch {
      // try the next shape
    }
  }
  return null;
}

function isBookslotOnlineHost(host: string | null): boolean {
  if (!host) return false;
  return host === "bookslot.online" || host === "www.bookslot.online" || host.endsWith(".bookslot.online");
}

export function hostStorefrontAbsoluteUrl(
  hostLabel: string | null | undefined,
  origin: string,
  nodeEnv: string,
): string | null {
  const label = hostLabel?.trim();
  if (!label) return null;
  const parsed = originUrl(origin);
  const host = parsed?.hostname.toLowerCase() ?? null;
  if (nodeEnv === "production" || isBookslotOnlineHost(host)) {
    return `https://${label}.bookslot.online`;
  }
  const port = parsed?.port || "3000";
  return `http://${label}.localhost:${port}`;
}

export function demoSalonAbsoluteUrl(nodeEnv: string, origin: string): string {
  return hostStorefrontAbsoluteUrl("velvetnails", origin, nodeEnv) ?? DEMO_DEVELOPMENT;
}
