import { describe, expect, it } from "vitest";
import {
  chipScrollLeftToCenter,
  isSiteProfileSectionId,
  pickSiteProfileSection,
  SITE_PROFILE_SECTION_IDS,
} from "./siteProfileNav";

describe("SITE_PROFILE_SECTION_IDS", () => {
  it("keeps the six onboarding-stable section ids", () => {
    expect([...SITE_PROFILE_SECTION_IDS]).toEqual([
      "site-profile",
      "site-hero",
      "site-contact",
      "site-socials",
      "site-look",
      "site-booking",
    ]);
  });
});

describe("isSiteProfileSectionId", () => {
  it("accepts only catalog ids", () => {
    expect(isSiteProfileSectionId("site-hero")).toBe(true);
    expect(isSiteProfileSectionId("site-services")).toBe(false);
  });
});

describe("pickSiteProfileSection", () => {
  const ids = ["a", "b", "c"];

  it("returns the last id at the page bottom", () => {
    expect(pickSiteProfileSection(ids, [10, 200, 400], 160, true)).toBe("c");
  });

  it("picks the last section whose top has crossed the marker", () => {
    expect(pickSiteProfileSection(ids, [20, 140, 400], 160, false)).toBe("b");
  });

  it("stays on the first section when none have reached the marker", () => {
    expect(pickSiteProfileSection(ids, [200, 400, 600], 160, false)).toBe("a");
  });

  it("returns empty string for an empty catalog", () => {
    expect(pickSiteProfileSection([], [], 160, false)).toBe("");
  });
});

describe("chipScrollLeftToCenter", () => {
  it("centers the chip in the viewport", () => {
    expect(chipScrollLeftToCenter(200, 80, 320, 400)).toBe(80);
  });

  it("clamps to 0 and maxScroll", () => {
    expect(chipScrollLeftToCenter(10, 80, 320, 400)).toBe(0);
    expect(chipScrollLeftToCenter(900, 80, 320, 400)).toBe(400);
  });

  it("treats negative maxScroll as zero", () => {
    expect(chipScrollLeftToCenter(200, 80, 320, -10)).toBe(0);
  });
});
