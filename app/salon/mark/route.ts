import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { fetchWorkspaceByHost } from "@/lib/bookslot/publicApi";
import { imageBytesToDataUrl, salonLetterMarkPng, salonLogoMarkPng } from "@/lib/bookslot/salonLetterMarkImage";
import {
  imageContentType,
  resolvePublicAssetFile,
  salonMarkLetter,
  salonTabTitle,
} from "@/lib/bookslot/salonTab";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

async function readUploadedLogo(src: string): Promise<{ body: Uint8Array; type: string } | null> {
  const url = src.startsWith("/api/") ? resolveBookslotSrc(src) : src;
  if (!url.startsWith("http://") && !url.startsWith("https://")) return null;
  const res = await fetch(url, { cache: "no-store" });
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

export async function GET() {
  const h = await headers();
  const hostLabel = h.get("x-bookslot-host-label");
  if (!hostLabel) return new Response(null, { status: 404 });

  const workspace = await fetchWorkspaceByHost(hostLabel);
  if (!workspace) return new Response(null, { status: 404 });

  const logo = workspace.logoAssetPath?.trim();
  if (logo) {
    const image = logo.startsWith("/api/") || logo.startsWith("http://") || logo.startsWith("https://")
      ? await readUploadedLogo(logo)
      : await readLocalLogo(logo);
    if (image) {
      return salonLogoMarkPng(imageBytesToDataUrl(image.body, image.type), {
        "Cache-Control": "public, max-age=300",
        Vary: "Host",
      });
    }
  }

  const jar = await cookies();
  const locale = detectPreferredLocale(
    h.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
  const title = salonTabTitle(workspace.titlesByLocale, locale, workspace.hostLabel);
  return salonLetterMarkPng(salonMarkLetter(title), workspace.accentColorHex, {
    "Cache-Control": "public, max-age=300",
    Vary: "Host, Cookie, Accept-Language",
  });
}
