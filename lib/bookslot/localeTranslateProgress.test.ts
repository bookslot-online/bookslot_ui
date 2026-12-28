import { describe, expect, it } from "vitest";
import { interpolateLocaleTranslateCopy } from "./localeTranslateProgress";

describe("interpolateLocaleTranslateCopy", () => {
  it("fills locale and elapsed seconds", () => {
    expect(
      interpolateLocaleTranslateCopy("Translating {locale}… {seconds}s", {
        locale: "EN",
        seconds: 12.9,
      }),
    ).toBe("Translating EN… 12s");
  });

  it("does not go below zero seconds", () => {
    expect(interpolateLocaleTranslateCopy("{seconds}s", { seconds: -3 })).toBe("0s");
  });
});
