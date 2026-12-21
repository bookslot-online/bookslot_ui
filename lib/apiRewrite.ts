import { isOrangeCloudApiOrigin } from "./apiBase";

const LOCAL_API = "http://127.0.0.1:9999";

function platformRootDomain(): string | undefined {
  return process.env.PLATFORM_ROOT_DOMAIN ?? process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN;
}

function stripOrigin(origin: string): string {
  return origin.trim().replace(/\/$/, "");
}

/** Next.js rewrite target so the browser can call same-origin `/api`. */
export function apiRewriteDestination(apiOrigin: string | undefined): string {
  const root = platformRootDomain();
  const directProxy = process.env.API_PROXY_ORIGIN?.trim();
  if (directProxy && !isOrangeCloudApiOrigin(directProxy, root)) {
    return `${stripOrigin(directProxy)}/api/:path*`;
  }

  const origin = stripOrigin(apiOrigin ?? "") || LOCAL_API;
  return `${origin}/api/:path*`;
}
