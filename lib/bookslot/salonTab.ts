import path from "node:path";
import { pickLocalized } from "@/lib/bookslot/localized";
import { accentForeground, normalizeHex } from "@/lib/theme/salonAccent";

const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  avif: "image/avif",
};

export function salonTabTitle(
  titlesByLocale: Record<string, string> | undefined,
  locale: string,
  hostLabel: string,
): string {
  const name = pickLocalized(titlesByLocale, locale).trim();
  return name || hostLabel;
}

export function salonMarkLetter(title: string): string {
  const letter = title.trim().charAt(0);
  return letter ? letter.toLocaleUpperCase("uk") : "•";
}

const ICON_CACHE = "png2";

/** Cache-busting href for the salon PNG tab icon. The route ignores `v` and keys off the host. */
export function salonIconHref(version: string): string {
  return `/icon?v=${encodeURIComponent(`${ICON_CACHE}:${version}`)}`;
}

/** Implicit `/favicon.ico` fetch; the route returns the same circular PNG. */
export function salonIcoHref(version: string): string {
  return `/favicon.ico?v=${encodeURIComponent(`${ICON_CACHE}:${version}`)}`;
}

export function salonAppleIconHref(version: string): string {
  return `/apple-icon?v=${encodeURIComponent(`${ICON_CACHE}:${version}`)}`;
}

export function salonIconVersion(logoPath: string | undefined, accent: string, letter: string): string {
  const logo = logoPath?.trim();
  if (logo) return `${logo}:circle`;
  return `${normalizeHex(accent)}:${letter}:v7`;
}

export function imageContentType(pathname: string): string {
  const ext = pathname.split("?")[0]?.split(".").pop()?.toLowerCase() ?? "";
  return IMAGE_TYPES[ext] ?? "application/octet-stream";
}

/** Absolute file under `publicRoot`, or null when the path escapes it. */
export function resolvePublicAssetFile(publicRoot: string, src: string): string | null {
  if (!src.startsWith("/") || src.startsWith("//") || src.includes("\\") || src.includes("\0")) return null;
  const root = path.resolve(publicRoot);
  const file = path.resolve(root, src.slice(1));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  if (file === root) return null;
  return file;
}

export function salonLetterMarkSvg(letter: string, accent: string | undefined): string {
  const bg = normalizeHex(accent ?? "");
  const fg = accentForeground(bg);
  const safe = salonMarkLetter(letter)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  // Favicon engines ignore dominant-baseline; y is the alphabetic baseline.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img">
  <circle cx="16" cy="16" r="16" fill="${bg}"/>
  <text x="16" y="22.75" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="18" font-weight="700" fill="${fg}">${safe}</text>
</svg>`;
}
