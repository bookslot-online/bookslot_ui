import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { imageBytesToDataUrl, salonLetterMarkPng, salonLogoMarkPng } from "./salonLetterMarkImage";

function pngFirstPixelAlpha(bytes: Buffer): number {
  let offset = 8;
  let width = 0;
  let color = 0;
  const idats: Buffer[] = [];
  while (offset + 8 <= bytes.length) {
    const len = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    const data = bytes.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      color = data[9];
    } else if (type === "IDAT") {
      idats.push(Buffer.from(data));
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }
  if (color === 2) return 255;
  const bpp = color === 6 ? 4 : 1;
  const raw = inflateSync(Buffer.concat(idats));
  const stride = 1 + width * bpp;
  const filter = raw[0];
  const row = Buffer.from(raw.subarray(1, stride));
  if (filter === 1) row[0] = row[0];
  return color === 6 ? row[3] : 255;
}

describe("salon letter mark png", () => {
  it("renders an opaque PNG Safari can use as a tab icon", async () => {
    const res = salonLetterMarkPng("V", "#a33d4a", {});
    const bytes = Buffer.from(await res.arrayBuffer());
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(pngFirstPixelAlpha(bytes)).toBe(255);
  });
});

describe("salon logo mark png", () => {
  it("fills the tab icon with an opaque crop of the logo", async () => {
    const square = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64",
    );
    const src = imageBytesToDataUrl(square, "image/png");
    const res = salonLogoMarkPng(src, {});
    const bytes = Buffer.from(await res.arrayBuffer());
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(pngFirstPixelAlpha(bytes)).toBe(255);
  });
});
