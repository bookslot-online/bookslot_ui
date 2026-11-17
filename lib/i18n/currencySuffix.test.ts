import { describe, expect, it } from "vitest";
import { currencySuffixForLocale } from "./currencySuffix";

describe("currencySuffixForLocale", () => {
  it("uses Kč for Czech", () => {
    expect(currencySuffixForLocale("cs")).toBe("Kč");
  });

  it("uses hryvnia for Ukrainian", () => {
    expect(currencySuffixForLocale("uk")).toBe("₴");
  });

  it("uses euro for German and French", () => {
    expect(currencySuffixForLocale("de")).toBe("€");
    expect(currencySuffixForLocale("fr")).toBe("€");
  });

  it("uses dollar for English", () => {
    expect(currencySuffixForLocale("en")).toBe("$");
  });

  it("falls unknown locales to uk suffix", () => {
    expect(currencySuffixForLocale("xx")).toBe("₴");
  });
});
