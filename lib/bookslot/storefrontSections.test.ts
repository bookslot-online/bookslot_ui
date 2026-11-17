import { describe, expect, it } from "vitest";
import { SALON_SECTION_ORDER } from "./storefrontSections";

describe("SALON_SECTION_ORDER", () => {
  it("matches product spec sequence", () => {
    expect([...SALON_SECTION_ORDER]).toEqual([
      "hero",
      "services",
      "about",
      "gallery",
      "contact",
      "footer",
    ]);
  });
});