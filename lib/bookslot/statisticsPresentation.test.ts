import { describe, expect, it } from "vitest";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import {
  isStatusPieEmpty,
  isTimeSeriesEmpty,
  serviceFilterOptions,
  STATISTICS_HERO_KPI_IDS,
  STATISTICS_HOLE_KPI_IDS,
  statusFilterOptions,
  statusPieSlices,
  timeSeriesChartPoints,
  weekdayChartPoints,
} from "./statisticsPresentation";

const en = bookslotTranslations("en").admin;

describe("kpi grouping", () => {
  it("lists command-center hero then holes without overlap", () => {
    expect([...STATISTICS_HERO_KPI_IDS]).toEqual([
      "revenue",
      "visits",
      "averageTicket",
      "returningPatrons",
    ]);
    expect([...STATISTICS_HOLE_KPI_IDS]).toEqual(["noShow", "cancellation", "pending"]);
    const overlap = STATISTICS_HERO_KPI_IDS.filter((id) =>
      (STATISTICS_HOLE_KPI_IDS as readonly string[]).includes(id),
    );
    expect(overlap).toEqual([]);
  });
});

describe("statusFilterOptions", () => {
  it("uses AppSelect-shaped options in status order", () => {
    expect(statusFilterOptions(en)).toEqual([
      { value: "ALL", label: en.statusAllVisits },
      { value: "CONFIRMED", label: en.statusConfirmed },
      { value: "PENDING", label: en.statusPending },
      { value: "CANCELLED", label: en.statusCancelled },
      { value: "NO_SHOW", label: en.statusNoShow },
    ]);
  });
});

describe("serviceFilterOptions", () => {
  it("dedupes treatmentId and prefixes all-services", () => {
    expect(
      serviceFilterOptions(
        [
          { treatmentId: "t1", title: "Cut", confirmedCount: 1, confirmedRevenueMinor: 1, currency: "UAH" },
          { treatmentId: "t1", title: "Cut EUR", confirmedCount: 1, confirmedRevenueMinor: 1, currency: "EUR" },
          { treatmentId: "t2", title: "Color", confirmedCount: 1, confirmedRevenueMinor: 1, currency: "UAH" },
        ],
        "All services",
      ),
    ).toEqual([
      { value: "", label: "All services" },
      { value: "t1", label: "Cut" },
      { value: "t2", label: "Color" },
    ]);
  });
});

describe("statusPieSlices", () => {
  it("keeps zero slices so the chart card can stay mounted", () => {
    const slices = statusPieSlices(
      { confirmedCount: 0, pendingCount: 0, cancelledCount: 0, noShowCount: 0 },
      en,
    );
    expect(slices).toHaveLength(4);
    expect(isStatusPieEmpty(slices)).toBe(true);
    expect(slices[0]?.fill).toBe("var(--accent)");
  });

  it("is not empty when any status has visits", () => {
    const slices = statusPieSlices(
      { confirmedCount: 2, pendingCount: 0, cancelledCount: 0, noShowCount: 0 },
      en,
    );
    expect(isStatusPieEmpty(slices)).toBe(false);
    expect(slices.find((s) => s.name === en.statusConfirmed)?.value).toBe(2);
  });
});

describe("weekdayChartPoints", () => {
  it("uses count not a raw API field name", () => {
    const points = weekdayChartPoints([1, 0, 2, 0, 0, 0, 0], ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(points[0]).toMatchObject({ label: "Mon", count: 1 });
    expect(points[2]?.count).toBe(2);
    expect(isTimeSeriesEmpty(points)).toBe(false);
    expect(isTimeSeriesEmpty(weekdayChartPoints([0, 0, 0, 0, 0, 0, 0], ["Mon"]))).toBe(true);
    expect(weekdayChartPoints(Array(7).fill(1), en.weekdaysShort)).toHaveLength(7);
  });
});

describe("timeSeriesChartPoints", () => {
  const summary = {
    from: "2026-12-01T00:00:00Z",
    to: "2027-01-01T00:00:00Z",
    timezone: "UTC",
    byDay: [
      { date: "2026-12-02", confirmedCount: 2, confirmedRevenueMinor: 90000 },
      { date: "2026-12-04", confirmedCount: 1, confirmedRevenueMinor: 40000 },
    ],
  };

  it("pads every day even when the period has no confirmed visits", () => {
    const points = timeSeriesChartPoints({ ...summary, byDay: [] }, "en");
    expect(points).toHaveLength(31);
    expect(points.every((point) => point.count === 0 && point.revenueMinor === 0)).toBe(true);
  });

  it("pads every day in a month and keeps zero days", () => {
    const points = timeSeriesChartPoints(summary, "en");
    expect(points).toHaveLength(31);
    expect(points[0]?.key).toBe("2026-12-01");
    expect(points[0]?.count).toBe(0);
    expect(points[1]).toMatchObject({ key: "2026-12-02", count: 2, revenueMinor: 90000 });
    expect(points.some((point) => point.label === "confirmedCount")).toBe(false);
  });

  it("rolls a long range up by month", () => {
    const points = timeSeriesChartPoints(
      {
        from: "2026-01-01T00:00:00Z",
        to: "2027-01-01T00:00:00Z",
        timezone: "UTC",
        byDay: [
          { date: "2026-01-02", confirmedCount: 1, confirmedRevenueMinor: 10 },
          { date: "2026-03-10", confirmedCount: 3, confirmedRevenueMinor: 30 },
        ],
      },
      "en",
    );
    expect(points).toHaveLength(12);
    expect(points[0]).toMatchObject({ key: "2026-01", count: 1, revenueMinor: 10 });
    expect(points[2]).toMatchObject({ key: "2026-03", count: 3, revenueMinor: 30 });
    expect(points[1]?.count).toBe(0);
  });
});

describe("tax field contract", () => {
  it("documents a text field with a spaced suffix, not a native spinner", () => {
    expect(bookslotTranslations("en").admin.taxPercentLabel.endsWith("%")).toBe(false);
    expect(bookslotTranslations("en").admin.taxPercentSuffix).toBe("%");
  });
});

describe("tax percent copy", () => {
  it("keeps % out of the label and in the suffix for every locale", () => {
    const locales = ["uk", "en", "cs", "ru", "de", "fr", "es", "pt-BR", "pl"] as const;
    for (const locale of locales) {
      const admin = bookslotTranslations(locale).admin;
      expect(admin.taxPercentLabel.includes("%"), locale).toBe(false);
      expect(admin.taxPercentSuffix).toBe("%");
    }
    expect(bookslotTranslations("en").admin.quarter).toBe("Quarter");
    expect(bookslotTranslations("en").admin.year).toBe("Year");
    expect(bookslotTranslations("uk").admin.quarter).toBe("Квартал");
    expect(bookslotTranslations("en").admin.taxPercentLabel).toBe("Tax rate");
    expect(bookslotTranslations("uk").admin.taxPercentLabel).toBe("Ставка податку");
    expect(bookslotTranslations("cs").admin.taxPercentLabel).toBe("Sazba daně");
  });
});
