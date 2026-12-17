import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { salonMarkLetter } from "@/lib/bookslot/salonTab";
import { accentForeground, normalizeHex } from "@/lib/theme/salonAccent";

export const SALON_MARK_SIZE = 256;
export const TAB_ICON_SIZE = 64;
export const ICO_ICON_SIZE = 32;
export const APPLE_ICON_SIZE = 180;

/** Circle on a transparent canvas. Chrome only skips its rounded-square mask when corners are alpha. */
function circularMarkFrame(size: number, fill: string | undefined, children: ReactNode) {
  return (
    <div
      style={{
        display: "flex",
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
      }}
    >
      <div
        style={{
          display: "flex",
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderRadius: size / 2,
          backgroundColor: fill ?? "transparent",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Raster letter mark so tab icons don't depend on SVG text baseline. */
export function salonLetterMarkPng(
  letter: string,
  accent: string | undefined,
  headers: Record<string, string>,
  size = SALON_MARK_SIZE,
): ImageResponse {
  const bg = normalizeHex(accent ?? "");
  const fg = accentForeground(bg);
  const ch = salonMarkLetter(letter);

  return new ImageResponse(
    circularMarkFrame(
      size,
      bg,
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          fontSize: Math.round(size * (148 / SALON_MARK_SIZE)),
          fontWeight: 700,
          color: fg,
          lineHeight: 0.8,
        }}
      >
        {ch}
      </div>,
    ),
    { width: size, height: size, headers },
  );
}

/** Circular crop, same framing as the header logo. */
export function salonLogoMarkPng(
  src: string,
  headers: Record<string, string>,
  size = SALON_MARK_SIZE,
): ImageResponse {
  return new ImageResponse(
    circularMarkFrame(
      size,
      undefined,
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt=""
        src={src}
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: "cover", borderRadius: size / 2 }}
      />,
    ),
    { width: size, height: size, headers },
  );
}

export function imageBytesToDataUrl(bytes: Uint8Array, type: string): string {
  return `data:${type};base64,${Buffer.from(bytes).toString("base64")}`;
}
