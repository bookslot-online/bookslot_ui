import type { ServiceCatalogDetailSize } from "@/lib/bookslot/serviceCatalogLayout";
import { servicePhotoCardMediaRem } from "@/lib/bookslot/serviceResultPhotoLayout";

const REM_PX = 16;
const RETINA = 2;

/** Friendly ratio label closest to the live frame (e.g. 1.62 → 16∶10). */
export function formatDisplayAspectRatio(widthOverHeight: number): string {
  const candidates: Array<{ label: string; ratio: number }> = [
    { label: "16∶9", ratio: 16 / 9 },
    { label: "16∶10", ratio: 16 / 10 },
    { label: "3∶2", ratio: 3 / 2 },
    { label: "5∶4", ratio: 5 / 4 },
    { label: "4∶3", ratio: 4 / 3 },
    { label: "1∶1", ratio: 1 },
    { label: "3∶4", ratio: 3 / 4 },
    { label: "9∶16", ratio: 9 / 16 },
  ];
  let best = candidates[0];
  let bestDelta = Math.abs(widthOverHeight - best.ratio);
  for (const candidate of candidates) {
    const delta = Math.abs(widthOverHeight - candidate.ratio);
    if (delta < bestDelta) {
      best = candidate;
      bestDelta = delta;
    }
  }
  return best.label;
}

/** Tokens for admin i18n strings (`{aspect}`, `{size}`). */
export function heroPhotoFormatTokens(): { aspect: string; size: string } {
  return { aspect: "16∶9–16∶10", size: "1920×1080–2560×1440" };
}

export function serviceResultPhotoFormatTokens(detailSize: ServiceCatalogDetailSize): {
  aspect: string;
  size: string;
} {
  const frame = servicePhotoCardMediaRem(detailSize);
  const ratio = frame.width / frame.height;
  const widthPx = Math.round((frame.width * REM_PX * RETINA) / 50) * 50;
  const heightPx = Math.round(widthPx / ratio / 10) * 10;
  return {
    aspect: formatDisplayAspectRatio(ratio),
    size: `${widthPx}×${heightPx}`,
  };
}

export function interpolateFormatHint(
  template: string | undefined | null,
  tokens: Record<string, string>,
): string {
  if (!template) return "";
  return Object.entries(tokens).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value ?? ""),
    template,
  );
}
