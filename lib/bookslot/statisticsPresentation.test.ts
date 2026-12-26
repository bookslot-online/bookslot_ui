import { describe, expect, it } from "vitest";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import {
  isStatusPieEmpty,
  serviceFilterOptions,
  STATISTICS_HERO_KPI_IDS,
  STATISTICS_SECONDARY_KPI_IDS,
  statusFilterOptions,
  statusPieSlices,
} from "./statisticsPresentation";

const en = bookslotTranslations("en").admin;

describe("kpi grouping", () => {
  it("lists hero then secondary without overlap", () => {
    expect([...STATISTICS_HERO_KPI_IDS]).toEqual([
      "visits",
      "revenue",
      "averageTicket",
      "noShow",
    ]);
    expect([...STATISTICS_SECONDARY_KPI_IDS]).toEqual([
      "confirmed",
      "pending",
      "cancellation",
      "newPatrons",
      "returningPatrons",
      "bookedMinutes",
    ]);
    const overlap = STATISTICS_HERO_KPI_IDS.filter((id) =>
      (STATISTICS_SECONDARY_KPI_IDS as readonly string[]).includes(id),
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
