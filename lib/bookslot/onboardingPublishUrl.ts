export function publishedStorefrontUrl(hostLabel: string, hostname: string, port?: string | number): string {
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return `http://${hostLabel}.localhost:${port || 3000}`;
  }
  return `https://${hostLabel}.bookslot.online`;
}
