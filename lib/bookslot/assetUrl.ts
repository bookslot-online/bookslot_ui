import { getApiBase, getServerApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export function resolveBookslotSrc(src: string): string {
  if (src.startsWith("/api/")) return `${API_BASE}${src}`;
  return src;
}

/** Absolute URL for server-side fetch. Browser `resolveBookslotSrc` stays same-origin. */
export function resolveBookslotServerSrc(src: string): string {
  if (src.startsWith("/api/")) return `${getServerApiBase()}${src}`;
  return resolveBookslotSrc(src);
}

export function isHeroVideo(src: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src);
}

export function usesNextImageOptimizer(src: string, resolved: string): boolean {
  if (src.startsWith("/api/") || src.startsWith("blob:") || src.startsWith("data:")) return false;
  if (/\.svg(\?|#|$)/i.test(src) || /\.svg(\?|#|$)/i.test(resolved)) return false;
  if (isHeroVideo(src) || isHeroVideo(resolved)) return false;
  try {
    const u = new URL(resolved);
    if (u.pathname.includes("/api/v1/bookslot/public/portfolio-files/")) return false;
    if (!isOptimizerHost(u.hostname)) return false;
    if (u.protocol === "https:") return true;
    return u.protocol === "http:" && u.port !== "9999";
  } catch {
    return src.startsWith("/") && !src.startsWith("/api/");
  }
}

function isOptimizerHost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "bookslot.online" ||
    hostname.endsWith(".bookslot.online")
  );
}
