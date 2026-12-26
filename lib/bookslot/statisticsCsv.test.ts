import { describe, expect, it, vi, afterEach } from "vitest";
import {
  clampTaxPercent,
  csvEscape,
  estimatedTaxMinor,
  taxSummaryCsv,
  toCsv,
  triggerCsvDownload,
  visitLedgerCsv,
} from "./statisticsCsv";

describe("csv", () => {
  it("prefixes UTF-8 BOM and quotes commas and quotes", () => {
    const csv = toCsv(["a", "b"], [["x", "y,z"], ['he said "hi"', "1"]]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("\"y,z\"");
    expect(csv).toContain("\"he said \"\"hi\"\"\"");
    expect(csv).toMatch(/\r\n/);
  });
});

describe("tax", () => {
  it("rounds estimated tax and clamps percent", () => {
    expect(estimatedTaxMinor(1000, 19.5)).toBe(195);
    expect(estimatedTaxMinor(100, 0)).toBe(0);
    expect(clampTaxPercent(100.04)).toBe(100);
    expect(clampTaxPercent(-1)).toBe(0);
    expect(clampTaxPercent("12.34")).toBe(12.3);
  });
});

describe("builders", () => {
  it("emits visit and tax headers", () => {
    const visits = visitLedgerCsv([
      {
        id: "1",
        startsAt: "2026-12-02T10:00:00Z",
        localDate: "2026-12-02",
        localTime: "12:00",
        status: "CONFIRMED",
        guestGivenName: "Olena",
        guestFamilyName: "Koval",
        guestPhone: "+380",
        treatmentTitle: "Cut",
        treatmentId: "t1",
        durationMinutes: 60,
        priceMinorUnits: 45000,
        currency: "UAH",
      },
    ]);
    expect(visits).toContain("id,startsAt,localDate,localTime,status");
    const tax = taxSummaryCsv({
      fromDate: "2026-12-01",
      toDate: "2026-12-31",
      taxPercent: 5,
      revenueByCurrency: [{ currency: "UAH", confirmedRevenueMinor: 10000, confirmedCount: 2 }],
    });
    expect(tax).toContain("periodFrom,periodTo,confirmedCount,revenueMinor,currency,taxPercent,estimatedTaxMinor");
    expect(tax).toContain("500");
  });

  it("visitLedgerCsv can be prefiltered by treatmentId", () => {
    const rows = [
      {
        id: "1",
        startsAt: "2026-12-02T10:00:00Z",
        localDate: "2026-12-02",
        localTime: "12:00",
        status: "CONFIRMED",
        guestGivenName: "Olena",
        guestFamilyName: "Koval",
        guestPhone: "+380",
        treatmentTitle: "Cut",
        treatmentId: "t1",
        durationMinutes: 60,
        priceMinorUnits: 45000,
        currency: "UAH",
      },
      {
        id: "2",
        startsAt: "2026-12-03T10:00:00Z",
        localDate: "2026-12-03",
        localTime: "13:00",
        status: "CONFIRMED",
        guestGivenName: "Ivan",
        guestFamilyName: "Petrenko",
        guestPhone: "+381",
        treatmentTitle: "Color",
        treatmentId: "t2",
        durationMinutes: 90,
        priceMinorUnits: 80000,
        currency: "UAH",
      },
    ];
    const filtered = rows.filter((r) => r.treatmentId === "t1");
    expect(visitLedgerCsv(filtered)).toContain("t1");
    expect(visitLedgerCsv(filtered)).not.toContain("t2");
  });
});

describe("triggerCsvDownload", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("appends, clicks, removes, then revokes the object URL", () => {
    const click = vi.fn();
    const remove = vi.fn();
    const anchor = { href: "", download: "", click, remove };
    const createElement = vi.fn(() => anchor);
    const appendChild = vi.fn();
    const createObjectURL = vi.fn(() => "blob:csv");
    const revokeObjectURL = vi.fn();

    vi.stubGlobal("document", {
      createElement,
      body: { appendChild },
    });
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    vi.stubGlobal(
      "Blob",
      class {
        constructor(public parts: unknown[], public options?: unknown) {}
      },
    );

    triggerCsvDownload("bookslot-visits.csv", "a,b");

    expect(appendChild).toHaveBeenCalledWith(anchor);
    expect(click).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:csv");
    expect(anchor.download).toBe("bookslot-visits.csv");
    expect(anchor.href).toBe("blob:csv");
  });
});
