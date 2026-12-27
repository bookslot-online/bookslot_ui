import path from "node:path";
import { resolveVisitorHeroTitle } from "@/lib/bookslot/heroTextStyle";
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
  const name = resolveVisitorHeroTitle(titlesByLocale, locale).trim();
  return name || hostLabel;
}

export function salonMarkLetter(title: string): string {
  const letter = title.trim().charAt(0);
  return letter ? letter.toLocaleUpperCase("uk") : "•";
}

const ICON_CACHE = "png2";
const ICO_CACHE = "bmp1";
const PLATFORM_VERSION = "platform";
const LETTER_MARK_VERSION = /^#([0-9a-fA-F]{6}):(.+):v7$/;
const VERSION_PREFIXES = [`${ICON_CACHE}:`, `${ICO_CACHE}:`];

/** Cache-busting href for the salon PNG tab icon. Letter-mark `v` carries accent + letter. */
export function salonIconHref(version: string): string {
  return `/icon?v=${encodeURIComponent(`${ICON_CACHE}:${version}`)}`;
}

/** Bookslot mark; wins over salon host branding. */
export function platformIconHref(): string {
  return `/icon?v=${encodeURIComponent(`${ICON_CACHE}:${PLATFORM_VERSION}`)}`;
}

export function platformIcoHref(): string {
  return `/favicon.ico?v=${encodeURIComponent(`${ICO_CACHE}:${PLATFORM_VERSION}`)}`;
}

export function platformAppleIconHref(): string {
  return `/apple-icon?v=${encodeURIComponent(`${ICON_CACHE}:${PLATFORM_VERSION}`)}`;
}

export function isPlatformIconVersion(raw: string | null | undefined): boolean {
  return salonIconVersionPayload(raw) === PLATFORM_VERSION;
}

export function shouldUsePlatformMark(hostLabel: string | null, iconVersion: string | null | undefined): boolean {
  return isPlatformIconVersion(iconVersion) || !hostLabel;
}

/** Implicit `/favicon.ico` fetch; BMP ICO so WebKit / DuckDuckGo can paint it. */
export function salonIcoHref(version: string): string {
  return `/favicon.ico?v=${encodeURIComponent(`${ICO_CACHE}:${version}`)}`;
}

/** Tab links that WebKit can paint. Never SVG data URLs — DuckDuckGo ignores those. */
export function salonTabIconLinks(version: string): {
  png: { href: string; type: "image/png"; sizes: "64x64" };
  ico: { href: string; type: "image/x-icon"; sizes: "32x32" };
  apple: { href: string; type: "image/png"; sizes: "180x180" };
} {
  return {
    png: { href: salonIconHref(version), type: "image/png", sizes: "64x64" },
    ico: { href: salonIcoHref(version), type: "image/x-icon", sizes: "32x32" },
    apple: { href: salonAppleIconHref(version), type: "image/png", sizes: "180x180" },
  };
}

export function salonAppleIconHref(version: string): string {
  return `/apple-icon?v=${encodeURIComponent(`${ICON_CACHE}:${version}`)}`;
}

export function salonIconVersion(logoPath: string | undefined, accent: string, letter: string): string {
  const logo = logoPath?.trim();
  if (logo) return `${logo}:circle`;
  return `${normalizeHex(accent)}:${letter}:v7`;
}

/** Strip the cache prefix from `?v=` so letter-mark versions can be parsed. */
export function salonIconVersionPayload(raw: string | null | undefined): string {
  const value = raw?.trim() ?? "";
  if (!value) return "";
  for (const prefix of VERSION_PREFIXES) {
    if (value.startsWith(prefix)) return value.slice(prefix.length);
  }
  return value;
}

export function parseSalonLetterIconVersion(
  raw: string | null | undefined,
): { accent: string; letter: string } | null {
  const match = LETTER_MARK_VERSION.exec(salonIconVersionPayload(raw));
  if (!match) return null;
  return { accent: normalizeHex(`#${match[1]}`), letter: match[2] };
}

const LOGO_MARK_SUFFIX = ":circle";

/** Uploaded logo path from `salonIconVersion` (`/api/...:circle` or `/assets/...:circle`). */
export function parseSalonLogoIconVersion(raw: string | null | undefined): string | null {
  const payload = salonIconVersionPayload(raw);
  if (!payload || payload === PLATFORM_VERSION) return null;
  if (LETTER_MARK_VERSION.test(payload)) return null;
  if (!payload.endsWith(LOGO_MARK_SUFFIX)) return null;
  const logo = payload.slice(0, -LOGO_MARK_SUFFIX.length).trim();
  return logo || null;
}

export function salonLetterMarkDataHref(letter: string, accent: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(salonLetterMarkSvg(letter, accent))}`;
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
