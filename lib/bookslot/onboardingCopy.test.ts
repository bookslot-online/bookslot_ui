import { describe, expect, it } from "vitest";
import { onboardingBrandPatch } from "./onboardingCopy";

describe("onboardingBrandPatch", () => {
  it("writes owner copy in the UI locale and asks the server to retranslate automatically", () => {
    expect(onboardingBrandPatch("de", " Velvet ", "  Nails ", "<p>Hallo</p>")).toEqual({
      sourceLocale: "de",
      titlesByLocale: { de: "Velvet" },
      taglineByLocale: { de: "Nails" },
      aboutByLocale: { de: "<p>Hallo</p>" },
      retranslatePolicy: "REPLACE_AUTO",
    });
  });
});
