export function publishedStorefrontUrl(hostLabel: string, hostname: string, port?: string | number): string {
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return `http://${hostLabel}.localhost:${port || 3000}`;
  }
  return `https://${hostLabel}.bookslot.online`;
}

export function publishedAdminUrl(hostLabel: string, hostname: string, port?: string | number): string {
  return `${publishedStorefrontUrl(hostLabel, hostname, port)}/admin/calendar`;
}

/** Calendar on the platform host, where the host-only `at` cookie already exists. */
export function publishedPlatformAdminUrl(origin: string): string {
  return `${origin.replace(/\/$/, "")}/admin/calendar`;
}
