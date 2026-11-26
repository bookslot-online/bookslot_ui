export function resolveHostLabel(
  hostHeader: string,
  platformRootDomain: string,
  // Kept for call-site compatibility; apex localhost must not become a salon from DEV_HOST_LABEL.
  devHostLabel?: string | null,
): string | null {
  void devHostLabel;
  const host = hostHeader.split(":")[0]?.toLowerCase() ?? "";
  const root = platformRootDomain.toLowerCase();

  if (host === root || host === `www.${root}`) {
    return null;
  }

  if (host.endsWith(`.${root}`)) {
    const label = host.slice(0, -(root.length + 1));
    return label.length > 0 ? label : null;
  }

  if (host.endsWith(".localhost")) {
    return host.replace(/\.localhost$/, "");
  }

  if (host.endsWith(".trycloudflare.com")) {
    const fallback = devHostLabel?.trim();
    return fallback ? fallback.toLowerCase() : null;
  }

  return null;
}
