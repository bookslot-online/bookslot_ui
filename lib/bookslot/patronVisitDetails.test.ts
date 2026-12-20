import { describe, expect, it } from "vitest";
import { formatPatronVisitWhen, patronVisitServiceTitle } from "./patronVisitDetails";
import type { ReservationPublicDto } from "./types";

describe("patronVisitServiceTitle", () => {
  it("uses the treatment name from the snapshot", () => {
    expect(
      patronVisitServiceTitle(
        {
          titlesByLocale: { cs: "Manikúra", uk: "Манікюр", en: "Manicure" },
        },
        "uk",
      ),
    ).toBe("Манікюр");
  });

  it("returns empty when there is no service", () => {
    expect(patronVisitServiceTitle(undefined, "uk")).toBe("");
    expect(patronVisitServiceTitle({}, "cs")).toBe("");
  });
});

describe("formatPatronVisitWhen", () => {
  it("shows the day and a time range when duration is known", () => {
    const visit: Pick<ReservationPublicDto, "startsAt"> = {
      startsAt: "2026-11-19T14:15:00Z",
    };
    const line = formatPatronVisitWhen(visit.startsAt, 60, "en-US");
    expect(line).toMatch(/November|Nov/);
    expect(line).toMatch(/19/);
    expect(line).toContain("–");
  });
});
