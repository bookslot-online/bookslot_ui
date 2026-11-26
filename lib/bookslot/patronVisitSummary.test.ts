import { describe, expect, it } from "vitest";
import { formatPatronVisitSummary } from "./patronVisitSummary";

const copy = {
  noVisits: "No visits yet.",
  visits: "visits",
  lastVisit: "Last",
  nextVisit: "Next",
};

describe("formatPatronVisitSummary", () => {
  it("says there are no visits when the count is zero", () => {
    expect(formatPatronVisitSummary({ visitCount: 0, copy, locale: "en" })).toBe("No visits yet.");
  });

  it("shows visit count and last visit date", () => {
    const line = formatPatronVisitSummary({
      visitCount: 3,
      lastVisitAt: "2026-01-10T10:00:00Z",
      copy,
      locale: "en",
    });
    expect(line).toContain("3");
    expect(line).toContain("visits");
    expect(line).toContain("Last");
  });
});
