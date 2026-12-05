import { describe, expect, it } from "vitest";
import {
  BOOKSLOT_HERO_MEDIA_MAX_BYTES,
  BOOKSLOT_IMAGE_MAX_BYTES,
  BOOKSLOT_LOGO_MAX_BYTES,
  BOOKSLOT_LOGO_SOURCE_MAX_BYTES,
  assertPortfolioUploadSize,
  isUploadVideoFile,
  isValidLogoSourceDimensions,
  portfolioUploadMaxBytes,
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

describe("portfolio upload limits", () => {
  it("treats mp4 extension as video when MIME is missing", () => {
    expect(isUploadVideoFile({ type: "", name: "clip.MP4" })).toBe(true);
    expect(portfolioUploadMaxBytes({ type: "", name: "clip.mp4" })).toBe(BOOKSLOT_HERO_MEDIA_MAX_BYTES);
    expect(portfolioUploadMaxBytes({ type: "image/jpeg", name: "x.jpg" })).toBe(BOOKSLOT_IMAGE_MAX_BYTES);
  });

  it("assertPortfolioUploadSize rejects files over the cap", () => {
    const huge = { size: BOOKSLOT_IMAGE_MAX_BYTES + 1, type: "image/jpeg", name: "a.jpg" } as File;
    expect(() => assertPortfolioUploadSize(huge, "too big")).toThrow("too big");
  });
});
