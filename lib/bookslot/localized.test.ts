import { describe, expect, it } from "vitest";
import {
  broadcastOwnerText,
  formatMinorUnits,
  mergeLocaleMap,
  pickLocaleOverride,
  pickLocalized,
  pickLocalizedRichText,
  pickOwnerText,
} from "./localized";

describe("pickLocaleOverride", () => {
  it("returns only the active locale, not English fallbacks", () => {
    const map = { en: "Pick a service, choose a time, confirm — takes about a minute." };
    expect(pickLocaleOverride(map, "uk")).toBeUndefined();
    expect(pickLocalized(map, "uk")).toBe(map.en);
    expect(pickLocaleOverride({ ...map, uk: "  Оберіть послугу  " }, "uk")).toBe("Оберіть послугу");
  });

  it("keeps an explicit empty string so the owner can hide the field", () => {
    expect(pickLocaleOverride({ uk: "" }, "uk")).toBe("");
    expect(pickLocaleOverride({ uk: "   " }, "uk")).toBe("");
  });

  it("admin slogan load stays empty instead of borrowing another language", () => {
    const map = { cs: "Czech slogan" };
    expect(pickLocaleOverride(map, "uk") ?? "").toBe("");
    expect(pickLocalized(map, "uk")).toBe("Czech slogan");
  });
});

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

describe("formatMinorUnits", () => {
  it("formats with the requested currency", () => {
    expect(formatMinorUnits(15000, "EUR", "en")).toMatch(/150/);
    expect(formatMinorUnits(15000, "EUR", "en")).toMatch(/€|EUR/);
    expect(formatMinorUnits(45000, "UAH", "uk")).toMatch(/450/);
  });

  it("formats UAH without falling back to CZK", () => {
    expect(formatMinorUnits(80000, "UAH", "uk")).toMatch(/грн|UAH|₴/);
    expect(formatMinorUnits(80000, "UAH", "uk")).not.toMatch(/CZK|Kč/i);
  });
});

describe("pickLocalizedRichText", () => {
  it("keeps the visitor locale when that copy already has markup", () => {
    const map = {
      uk: "<p><strong>60 хвилин</strong></p>",
      en: "<ul><li>60 minutes</li></ul>",
    };
    expect(pickLocalizedRichText(map, "uk")).toBe(map.uk);
  });

  it("does not borrow another locale's markup", () => {
    const map = {
      uk: "Тепла сімейна фотосесія, щоб зберегти живі емоції.",
      en: "<h3>What is included</h3><ul><li><strong>60 minutes</strong></li></ul>",
    };
    expect(pickLocalizedRichText(map, "uk")).toBe(map.uk);
  });
});

describe("pickLocalized", () => {
  it("prefers the requested locale over the first map value", () => {
    const map = { cs: "Individuální focení", uk: "Індивідуальна зйомка", en: "Individual photoshoot" };
    expect(pickLocalized(map, "uk")).toBe("Індивідуальна зйомка");
    expect(pickLocalized(map, "cs")).toBe("Individuální focení");
  });
});

describe("owner-written service copy", () => {
  it("reads the first non-empty value regardless of UI locale", () => {
    expect(pickOwnerText({ uk: "Манікюр", en: "Manicure" })).toBe("Манікюр");
    expect(pickOwnerText({ en: "Manicure" })).toBe("Manicure");
  });

  it("writes the same string to every locale key", () => {
    const next = broadcastOwnerText("Манікюр", { en: "Manicure", cs: "Manikúra" });
    expect(next.uk).toBe("Манікюр");
    expect(next.en).toBe("Манікюр");
    expect(next.cs).toBe("Манікюр");
  });
});
