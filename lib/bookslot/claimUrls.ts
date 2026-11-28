import { hostStorefrontAbsoluteUrl } from "./demoSalonUrl";
import { platformApexUrl } from "./platformOrigin";

export function apexClaimUrl(origin: string, token: string): string {
  const apex = platformApexUrl(origin).replace(/\/$/, "");
  return `${apex}/claim/${encodeURIComponent(token)}`;
}

export function storefrontUrlForLabel(hostLabel: string, origin: string): string {
  return hostStorefrontAbsoluteUrl(hostLabel, origin, process.env.NODE_ENV ?? "development") ?? `https://${hostLabel}.bookslot.online`;
}
