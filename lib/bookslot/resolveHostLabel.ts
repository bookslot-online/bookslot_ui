export function resolveHostLabel(
  hostHeader: string,
  platformRootDomain: string,
  devHostLabel?: string | null,
): string | null {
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

  if ((host === "localhost" || host === "127.0.0.1") && devHostLabel) {
    return devHostLabel;
  }

  return null;
}