import type { Metadata } from "next";
import { resolveOptionalLocalizedHeroLine } from "@/lib/bookslot/heroTextStyle";
import { resolveSalonAccentHex, workspaceBrandColors } from "@/lib/theme/salonAccent";
import type { WorkspacePublicDto } from "./types";
import {
  salonIconVersion,
  salonMarkLetter,
  salonTabIconLinks,
  salonTabTitle,
} from "./salonTab";

/** Tab title, description, and icon links for salon-host SSR (no client JS required). */
export function salonStorefrontMetadata(workspace: WorkspacePublicDto, locale: string): Metadata {
  const title = salonTabTitle(workspace.titlesByLocale, locale, workspace.hostLabel);
  const tagline = resolveOptionalLocalizedHeroLine(
    workspace.heroTaglineEnabled !== false,
    workspace.taglineByLocale,
    locale,
    "",
  );
  const tabAccent = resolveSalonAccentHex(workspaceBrandColors(workspace), "light");
  const iconVersion = salonIconVersion(
    workspace.logoAssetPath,
    tabAccent,
    salonMarkLetter(title),
  );
  const { png, ico, apple } = salonTabIconLinks(iconVersion);

  return {
    title,
    description: tagline || title,
    icons: {
      icon: [
        { url: ico.href, type: ico.type, sizes: ico.sizes },
        { url: png.href, type: png.type, sizes: png.sizes },
      ],
      shortcut: [{ url: ico.href, type: ico.type, sizes: ico.sizes }],
      apple: [{ url: apple.href, type: apple.type, sizes: apple.sizes }],
    },
  };
}