import { describe, expect, it } from "vitest";
import { mergeLocaleMap } from "./localized";

describe("mergeLocaleMap", () => {
  it("patches only the active locale key", () => {
    const existing = { cs: "Praha", en: "Prague", uk: "Прага" };
    expect(mergeLocaleMap(existing, "en", "New Prague")).toEqual({
      cs: "Praha",
      en: "New Prague",
      uk: "Прага",
    });
  });

  it("adds a locale when the map is empty", () => {
    expect(mergeLocaleMap(undefined, "uk", "Салон")).toEqual({ uk: "Салон" });
  });
});
