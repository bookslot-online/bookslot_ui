import { describe, expect, it } from "vitest";
import { pngToIco } from "./pngToIco";
import { icoResponseFromPng } from "./hostMarkPng";
import { salonLetterMarkPng } from "./salonLetterMarkImage";

const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

describe("pngToIco", () => {
  it("writes a 24-bit BMP ICO WebKit / DuckDuckGo can decode", () => {
    const ico = pngToIco(PIXEL, 1, 1);
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(1);
    expect(ico[6]).toBe(1);
    expect(ico[7]).toBe(1);
    expect(ico.readUInt16LE(12)).toBe(24);
    expect(ico.subarray(22, 26).toString("ascii")).not.toBe("PNG");
    expect(ico.readUInt32LE(22)).toBe(40);
    expect(ico.readInt32LE(26)).toBe(1);
    expect(ico.readInt32LE(30)).toBe(2);
    expect(ico.readUInt16LE(36)).toBe(24);
  });

  it("converts a 32px letter mark without embedding a PNG", async () => {
    const png = Buffer.from(await salonLetterMarkPng("S", "#a33d4a", {}, 32).arrayBuffer());
    const ico = pngToIco(png, 32, 32);
    expect(ico[6]).toBe(32);
    expect(ico[7]).toBe(32);
    expect(ico.readUInt16LE(12)).toBe(24);
    expect(ico.subarray(22, 26).equals(Buffer.from("\x89PNG"))).toBe(false);
    expect(ico.readUInt32LE(22)).toBe(40);
  });

  it("masks the corners of a circular letter mark", async () => {
    const png = Buffer.from(await salonLetterMarkPng("S", "#a33d4a", {}, 32).arrayBuffer());
    const ico = pngToIco(png, 32, 32);
    const xorRow = (32 * 3 + 3) & ~3;
    const xorSize = xorRow * 32;
    const andRow = ((32 + 31) >> 5) << 2;
    const andBase = 22 + 40 + xorSize;
    const topLeft = ico[andBase + 31 * andRow] ?? 0;
    expect(topLeft & 0x80).toBe(0x80);
    const centerRow = ico[andBase + 15 * andRow + 2] ?? 0;
    expect(centerRow & 0x80).toBe(0);
  });

  it("serves BMP ICO as image/x-icon, not PNG, for /favicon.ico", async () => {
    const png = Buffer.from(await salonLetterMarkPng("K", "#a33d4a", {}, 32).arrayBuffer());
    const res = icoResponseFromPng(png, 32, { "Cache-Control": "public, max-age=0, must-revalidate" });
    expect(res.headers.get("Content-Type")).toBe("image/x-icon");
    const body = Buffer.from(await res.arrayBuffer());
    expect(body.subarray(0, 8).toString("hex")).not.toBe("89504e470d0a1a0a");
    expect(body.readUInt16LE(2)).toBe(1);
    expect(body.readUInt16LE(12)).toBe(24);
  });
});
