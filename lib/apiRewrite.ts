const LOCAL_API = "http://127.0.0.1:9999";

/** Next.js rewrite target so the browser can call same-origin `/api`. */
export function apiRewriteDestination(apiOrigin: string | undefined): string {
  const origin = (apiOrigin ?? "").trim().replace(/\/$/, "") || LOCAL_API;
  return `${origin}/api/:path*`;
}
