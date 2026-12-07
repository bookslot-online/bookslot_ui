import { describe, expect, it } from "vitest";
import { clientLanguageLabel } from "./clientLanguage";

describe("clientLanguageLabel", () => {
  it("uses the native language name", () => {
    expect(clientLanguageLabel("uk")).toBe("Українська");
    expect(clientLanguageLabel("cs")).toBe("Čeština");
    expect(clientLanguageLabel("en")).toBe("English");
  });

  it("returns empty for missing locale", () => {
    expect(clientLanguageLabel(undefined)).toBe("");
    expect(clientLanguageLabel("")).toBe("");
  });
});
