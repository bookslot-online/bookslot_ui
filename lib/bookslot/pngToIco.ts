import { inflateSync } from "node:zlib";

/** 24-bit BMP ICO. WebKit (Safari / DuckDuckGo on Mac) cannot paint PNG-in-ICO or alpha favicons. */
export function pngToIco(png: Uint8Array, width: number, height: number): Buffer {
  const decoded = decodePngRgba(png);
  const w = decoded.width || width;
  const h = decoded.height || height;
  const xorRow = (w * 3 + 3) & ~3;
  const andRow = ((w + 31) >> 5) << 2;
  const xorSize = xorRow * h;
  const andSize = andRow * h;
  const dib = Buffer.alloc(40 + xorSize + andSize);
  dib.writeUInt32LE(40, 0);
  dib.writeInt32LE(w, 4);
  dib.writeInt32LE(h * 2, 8);
  dib.writeUInt16LE(1, 12);
  dib.writeUInt16LE(24, 14);
  dib.writeUInt32LE(xorSize, 20);

  for (let y = 0; y < h; y++) {
    const srcY = h - 1 - y;
    const xorOff = 40 + y * xorRow;
    const andOff = 40 + xorSize + y * andRow;
    for (let x = 0; x < w; x++) {
      const si = (srcY * w + x) * 4;
      const a = decoded.data[si + 3] / 255;
      const r = Math.round(decoded.data[si] * a);
      const g = Math.round(decoded.data[si + 1] * a);
      const b = Math.round(decoded.data[si + 2] * a);
      const px = xorOff + x * 3;
      dib[px] = b;
      dib[px + 1] = g;
      dib[px + 2] = r;
      if (decoded.data[si + 3] < 128) {
        dib[andOff + (x >> 3)] |= 0x80 >> (x & 7);
      }
    }
  }

  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);

  const entry = Buffer.alloc(16);
  entry.writeUInt8(w >= 256 ? 0 : w, 0);
  entry.writeUInt8(h >= 256 ? 0 : h, 1);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(24, 6);
  entry.writeUInt32LE(dib.byteLength, 8);
  entry.writeUInt32LE(22, 12);

  return Buffer.concat([header, entry, dib]);
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function unfilter(filter: number, row: Buffer, prev: Buffer, bpp: number) {
  if (filter === 0) return;
  for (let i = 0; i < row.length; i++) {
    const left = i >= bpp ? row[i - bpp] : 0;
    const up = prev[i];
    const upLeft = i >= bpp ? prev[i - bpp] : 0;
    let recon = 0;
    if (filter === 1) recon = left;
    else if (filter === 2) recon = up;
    else if (filter === 3) recon = Math.floor((left + up) / 2);
    else if (filter === 4) recon = paeth(left, up, upLeft);
    else throw new Error(`unsupported png filter ${filter}`);
    row[i] = (row[i] + recon) & 0xff;
  }
}

function decodePngRgba(png: Uint8Array): { width: number; height: number; data: Buffer } {
  const buf = Buffer.from(png);
  if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error("pngToIco: not a PNG");
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idats: Buffer[] = [];
  while (offset + 8 <= buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString("ascii", offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8] ?? 0;
      colorType = data[9] ?? 0;
    } else if (type === "IDAT") {
      idats.push(Buffer.from(data));
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`pngToIco: unsupported PNG ${bitDepth}/${colorType}`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idats));
  const stride = 1 + width * bpp;
  const rgba = Buffer.alloc(width * height * 4);
  let prev = Buffer.alloc(width * bpp);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * stride] ?? 0;
    const row = Buffer.from(raw.subarray(y * stride + 1, y * stride + stride));
    unfilter(filter, row, prev, bpp);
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
