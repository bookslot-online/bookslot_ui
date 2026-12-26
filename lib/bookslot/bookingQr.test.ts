import { describe, expect, it } from "vitest";
import { bookingQrMatrix } from "./bookingQr";

describe("bookingQrMatrix", () => {
  it("encodes a booking URL into a square module grid", () => {
    const { size, dark } = bookingQrMatrix("https://katka-nails-cz.bookslot.online");
    expect(size).toBeGreaterThan(20);
    expect(dark).toHaveLength(size);
    expect(dark.every((row) => row.length === size)).toBe(true);
    expect(dark.some((row) => row.some(Boolean))).toBe(true);
  });
});
