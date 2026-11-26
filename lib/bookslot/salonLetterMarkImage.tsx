import { ImageResponse } from "next/og";
import { salonMarkLetter } from "@/lib/bookslot/salonTab";
import { accentForeground, normalizeHex } from "@/lib/theme/salonAccent";

const SIZE = 256;

/** Raster letter mark so tab icons don't depend on SVG text baseline. */
export function salonLetterMarkPng(
  letter: string,
  accent: string | undefined,
  headers: Record<string, string>,
): ImageResponse {
  const bg = normalizeHex(accent ?? "");
  const fg = accentForeground(bg);
  const ch = salonMarkLetter(letter);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: bg,
          fontSize: 148,
          fontWeight: 700,
          color: fg,
          lineHeight: 0.8,
        }}
      >
        {ch}
      </div>
    ),
    { width: SIZE, height: SIZE, headers },
  );
}

/** Full-bleed opaque crop. Safari drops tab icons that have a transparent alpha channel. */
export function salonLogoMarkPng(src: string, headers: Record<string, string>): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          backgroundColor: "#111111",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src={src}
          width={SIZE}
          height={SIZE}
          style={{ width: SIZE, height: SIZE, objectFit: "cover" }}
        />
      </div>
    ),
    { width: SIZE, height: SIZE, headers },
  );
}

export function imageBytesToDataUrl(bytes: Uint8Array, type: string): string {
  return `data:${type};base64,${Buffer.from(bytes).toString("base64")}`;
}
