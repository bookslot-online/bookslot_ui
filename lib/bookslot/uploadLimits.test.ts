import { describe, expect, it } from "vitest";
import {
  BOOKSLOT_LOGO_MAX_BYTES,
  BOOKSLOT_LOGO_SOURCE_MAX_BYTES,
  isValidLogoSourceDimensions,
} from "./uploadLimits";

describe("isValidLogoSourceDimensions", () => {
  it("accepts any aspect ratio when the short side is at least 128px", () => {
    expect(isValidLogoSourceDimensions(128, 128)).toBe(true);
    expect(isValidLogoSourceDimensions(512, 200)).toBe(true);
    expect(isValidLogoSourceDimensions(4000, 3000)).toBe(true);
    expect(isValidLogoSourceDimensions(1280, 720)).toBe(true);
  });

  it("rejects images that are too small to crop into an icon", () => {
    expect(isValidLogoSourceDimensions(64, 64)).toBe(false);
    expect(isValidLogoSourceDimensions(400, 80)).toBe(false);
    expect(isValidLogoSourceDimensions(0, 512)).toBe(false);
  });
});

describe("logo byte caps", () => {
  it("allows a 20 MB source photo and a 2 MB cropped icon", () => {
    expect(BOOKSLOT_LOGO_SOURCE_MAX_BYTES).toBe(20 * 1024 * 1024);
    expect(BOOKSLOT_LOGO_MAX_BYTES).toBe(2 * 1024 * 1024);
  });
});
