import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { fetchWorkspaceByHost } from "@/lib/bookslot/publicApi";
import {
  resolveServerPublicAssetUrl,
  serverPublicRequestHeaders,
} from "@/lib/bookslot/serverPublicRequest";
import { pngToIco } from "@/lib/bookslot/pngToIco";
import {
  ICO_ICON_SIZE,
  imageBytesToDataUrl,
  salonLetterMarkPng,
  salonLogoMarkPng,
} from "@/lib/bookslot/salonLetterMarkImage";
import {
  imageContentType,
  parseSalonLetterIconVersion,
  parseSalonLogoIconVersion,
  resolvePublicAssetFile,
  salonMarkLetter,
  salonTabTitle,
  shouldUsePlatformMark,
} from "@/lib/bookslot/salonTab";
import { SALON_ICON_VERSION_HEADER } from "@/lib/bookslot/salonIconVersionHeader";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";
import { resolveSalonAccentHex, workspaceBrandColors } from "@/lib/theme/salonAccent";

const PLATFORM_MARK = "public/brand/bookslot-mark.png";
const MARK_HEADERS = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  Vary: `Host, ${SALON_ICON_VERSION_HEADER}`,
} as const;

async function readUploadedLogo(src: string): Promise<{ body: Uint8Array; type: string } | null> {
  const url = await resolveServerPublicAssetUrl(src);
  if (!url) return null;
  const res = await fetch(url, {
    cache: "no-store",
    headers: await serverPublicRequestHeaders("image/*,*/*"),
  });
  if (!res.ok) return null;
  const type = res.headers.get("content-type")?.split(";")[0]?.trim() || imageContentType(url);
  if (!type.startsWith("image/")) return null;
  return { body: new Uint8Array(await res.arrayBuffer()), type };
}

async function readLocalLogo(src: string): Promise<{ body: Uint8Array; type: string } | null> {
  const file = resolvePublicAssetFile(path.join(process.cwd(), "public"), src);
  if (!file) return null;
  try {
    const bytes = await readFile(file);
    return { body: new Uint8Array(bytes), type: imageContentType(file) };
  } catch {
    return null;
  }
}

async function loadSalonLogo(src: string): Promise<{ body: Uint8Array; type: string } | null> {
  const logo = src.trim();
  if (!logo) return null;
  if (logo.startsWith("/api/") || logo.startsWith("http://") || logo.startsWith("https://")) {
    return readUploadedLogo(logo);
  }
  return readLocalLogo(logo);
}

export async function hostMarkPng(hostLabel: string | null, size: number) {
  const iconVersion = (await headers()).get(SALON_ICON_VERSION_HEADER);
  if (!hostLabel || shouldUsePlatformMark(hostLabel, iconVersion)) {
    const bytes = await readFile(path.join(process.cwd(), PLATFORM_MARK));
    return salonLogoMarkPng(imageBytesToDataUrl(bytes, "image/png"), MARK_HEADERS, size);
  }

  const requested = parseSalonLetterIconVersion(iconVersion);
  if (requested) {
    return salonLetterMarkPng(requested.letter, requested.accent, MARK_HEADERS, size);
  }

  const versionLogo = parseSalonLogoIconVersion(iconVersion);
  if (versionLogo) {
    const image = await loadSalonLogo(versionLogo);
    if (image) {
      return salonLogoMarkPng(imageBytesToDataUrl(image.body, image.type), MARK_HEADERS, size);
    }
  }

  let workspace = null;
  try {
    workspace = await fetchWorkspaceByHost(hostLabel);
  } catch {
    workspace = null;
  }
  if (!workspace) {
    return salonLetterMarkPng(salonMarkLetter(hostLabel), undefined, MARK_HEADERS, size);
  }

  const logo = workspace.logoAssetPath?.trim();
  if (logo) {
    const image = await loadSalonLogo(logo);
    if (image) {
      return salonLogoMarkPng(imageBytesToDataUrl(image.body, image.type), MARK_HEADERS, size);
    }
  }

  const h = await headers();
  const jar = await cookies();
  const locale = detectPreferredLocale(
    h.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
  const title = salonTabTitle(workspace.titlesByLocale, locale, workspace.hostLabel);
  return salonLetterMarkPng(
    salonMarkLetter(title),
    resolveSalonAccentHex(workspaceBrandColors(workspace), "light"),
    MARK_HEADERS,
    size,
  );
}

export async function hostMarkPngResponse(hostLabel: string | null, size: number): Promise<Response> {
  const image = await hostMarkPng(hostLabel, size);
  const bytes = new Uint8Array(await image.arrayBuffer());
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/png",
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": MARK_HEADERS["Cache-Control"],
      Vary: MARK_HEADERS.Vary,
    },
  });
}

/** 24-bit BMP ICO. WebKit (Safari / DuckDuckGo on Mac) cannot paint PNG favicons with alpha. */
export function icoResponseFromPng(
  png: Uint8Array,
  size: number,
  cacheHeaders: Record<string, string>,
): Response {
  const ico = pngToIco(png, size, size);
  const body = new Uint8Array(ico);
  return new Response(body, {
    headers: {
      "Content-Type": "image/x-icon",
      "Content-Length": String(body.byteLength),
      "Cache-Control": cacheHeaders["Cache-Control"] ?? MARK_HEADERS["Cache-Control"],
      Vary: cacheHeaders.Vary ?? MARK_HEADERS.Vary,
    },
  });
}

export async function hostMarkIcoResponse(hostLabel: string | null): Promise<Response> {
  const image = await hostMarkPng(hostLabel, ICO_ICON_SIZE);
  const png = new Uint8Array(await image.arrayBuffer());
  return icoResponseFromPng(png, ICO_ICON_SIZE, MARK_HEADERS);
}
