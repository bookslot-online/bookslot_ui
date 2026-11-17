const DEMO_PRODUCTION = "https://oksananails.bookslot.online";
const DEMO_DEVELOPMENT = "http://oksananails.localhost:3000";

function originHostname(origin: string): string | null {
  const candidates = [origin, origin.includes("://") ? "" : `http://${origin}`];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return new URL(candidate).hostname.toLowerCase();
    } catch {
      // try the next shape
    }
  }
  return null;
}

export function demoSalonAbsoluteUrl(nodeEnv: string, origin: string): string {
  const host = originHostname(origin);
  const apex = host === "bookslot.online" || host === "www.bookslot.online";
  if (nodeEnv === "production" || apex) return DEMO_PRODUCTION;
  return DEMO_DEVELOPMENT;
}
