import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";

describe("statistics command center copy", () => {
  it("uses owner language, not chart jargon", () => {
    const uk = bookslotTranslations("uk").admin;
    expect(uk.revenueConfirmed).toBe("Виручка");
    expect(uk.weekdayChartTitle).toBe("Коли записують");
    expect(uk.dailyChartTitle).toBe("Виручка");
    expect(uk.exportVisits).toBe("Експорт");
    expect(uk.emptyStatisticsPeriod).toContain("підтверджених");
    expect(uk.pendingDetail).toBe("ще без відповіді");
    expect(uk.pendingDetailNone).toBe("усі з відповіддю");
    expect(uk.weekdayChartTitle.includes("Підтверджені")).toBe(false);
  });
});

describe("AdminStatistics orchestration", () => {
  const src = readFileSync(new URL("../../components/admin/AdminStatistics.tsx", import.meta.url), "utf8");

  it("does not mount tax or status overlay on the command center", () => {
    expect(src).not.toMatch(/StatisticsTaxPanel/);
    expect(src).not.toMatch(/overlayKpis/);
    expect(src).not.toMatch(/next\/link/);
    expect(src).toMatch(/previousStatisticsRange/);
    expect(src).toMatch(/heroKpiTiles/);
  });
});
