import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { imageBytesToDataUrl, salonLetterMarkPng, salonLogoMarkPng } from "./salonLetterMarkImage";

function pngRgba(bytes: Buffer): { width: number; height: number; data: Buffer } {
  let offset = 8;
  let width = 0;
  let height = 0;
  let color = 0;
  const idats: Buffer[] = [];
  while (offset + 8 <= bytes.length) {
    const len = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    const data = bytes.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      color = data[9];
    } else if (type === "IDAT") {
      idats.push(Buffer.from(data));
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }
  const bpp = color === 6 ? 4 : color === 2 ? 3 : 1;
  const raw = inflateSync(Buffer.concat(idats));
  const stride = 1 + width * bpp;
  const rgba = Buffer.alloc(width * height * 4);
  let prev = Buffer.alloc(width * bpp);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * stride] ?? 0;
    const row = Buffer.from(raw.subarray(y * stride + 1, y * stride + stride));
    for (let i = 0; i < row.length; i++) {
      const left = i >= bpp ? row[i - bpp] : 0;
      const up = prev[i];
      const upLeft = i >= bpp ? prev[i - bpp] : 0;
      let recon = 0;
      if (filter === 1) recon = left;
      else if (filter === 2) recon = up;
      else if (filter === 3) recon = Math.floor((left + up) / 2);
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        recon = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      row[i] = (row[i] + recon) & 0xff;
    }
    prev = row;
    for (let x = 0; x < width; x++) {
      const si = x * bpp;
      const di = (y * width + x) * 4;
      rgba[di] = row[si] ?? 0;
      rgba[di + 1] = row[si + 1] ?? 0;
      rgba[di + 2] = row[si + 2] ?? 0;
      rgba[di + 3] = bpp === 4 ? (row[si + 3] ?? 255) : 255;
    }
  }
  return { width, height, data: rgba };
}

function pixelAlpha(png: { width: number; data: Buffer }, x: number, y: number): number {
  return png.data[(y * png.width + x) * 4 + 3] ?? 0;
}

describe("salon letter mark png", () => {
  it("paints a circle with transparent corners", async () => {
    const res = salonLetterMarkPng("V", "#a33d4a", {}, 32);
    const bytes = Buffer.from(await res.arrayBuffer());
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    const png = pngRgba(bytes);
    expect(pixelAlpha(png, 0, 0)).toBeLessThan(32);
    expect(pixelAlpha(png, 31, 0)).toBeLessThan(32);
    expect(pixelAlpha(png, 16, 16)).toBeGreaterThan(200);
  });
});

/** 1×1 opaque red PNG. */
const OPAQUE_RED = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==",
  "base64",
);

describe("salon logo mark png", () => {
  it("clips the logo to a circle", async () => {
    const src = imageBytesToDataUrl(OPAQUE_RED, "image/png");
    const res = salonLogoMarkPng(src, {}, 32);
    const bytes = Buffer.from(await res.arrayBuffer());
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    const png = pngRgba(bytes);
    expect(pixelAlpha(png, 0, 0)).toBeLessThan(32);
    expect(pixelAlpha(png, 16, 16)).toBeGreaterThan(200);
  });

  it("renders a 32px tab icon", async () => {
    const square = OPAQUE_RED;
    const res = salonLogoMarkPng(imageBytesToDataUrl(square, "image/png"), {}, 32);
    const bytes = Buffer.from(await res.arrayBuffer());
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(bytes.byteLength).toBeLessThan(20_000);
  });
});
