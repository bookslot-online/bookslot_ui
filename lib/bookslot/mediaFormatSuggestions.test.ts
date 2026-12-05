import { describe, expect, it } from "vitest";
import {
  formatDisplayAspectRatio,
  heroPhotoFormatTokens,
  interpolateFormatHint,
  serviceResultPhotoFormatTokens,
} from "./mediaFormatSuggestions";

describe("mediaFormatSuggestions", () => {
  it("picks a readable aspect label for service card frames", () => {
    const standard = serviceResultPhotoFormatTokens("standard");
    expect(standard.aspect).toMatch(/∶/);
    expect(standard.size).toMatch(/×/);
    const spacious = serviceResultPhotoFormatTokens("spacious");
    expect(formatDisplayAspectRatio(0.99)).toBe("1∶1");
    expect(spacious.aspect).toBe("1∶1");
  });

  it("interpolates hint templates", () => {
    const out = interpolateFormatHint("about {aspect}, {size}", heroPhotoFormatTokens());
    expect(out).toContain("16∶9");
    expect(out).toContain("1920×1080");
  });

  it("returns empty string when template is missing", () => {
    expect(interpolateFormatHint(undefined, heroPhotoFormatTokens())).toBe("");
  });
});