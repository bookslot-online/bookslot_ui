import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { uiStrings } from "./ui-strings";

const BOOKING_ERROR_KEYS = [
  "errGeneric",
  "errSlotConflict",
  "errBeyondLead",
  "errPast",
  "errOutsideHours",
] as const;

describe("uiStrings", () => {
  it("provides booking error copy for every locale", () => {
    for (const locale of APP_LOCALES) {
      const copy = uiStrings(locale);
      for (const key of BOOKING_ERROR_KEYS) {
        expect(copy[key]?.length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("has distinct EN and UK beyond-lead messages", () => {
    expect(uiStrings("en").errBeyondLead).toContain("booking window");
    expect(uiStrings("uk").errBeyondLead).toMatch(/запис/u);
  });
});