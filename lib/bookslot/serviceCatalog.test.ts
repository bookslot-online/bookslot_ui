import { describe, expect, it } from "vitest";
import {
  adminTreatmentCategory,
  groupedTreatments,
  matchesServiceQuery,
  mergeAdminCategoryLocale,
  uniqueAdminCategories,
  uniqueCategories,
  shouldUseServiceCatalog,
  treatmentsInCategory,
} from "./serviceCatalog";
import type { TreatmentPublicDto } from "./types";

function trt(id: string, title: string, category = ""): TreatmentPublicDto {
  return {
    id,
    workspaceId: "ws",
    titlesByLocale: { en: title },
    descriptionsByLocale: { en: `${title} desc` },
    priceMinorUnits: 1000,
    durationMinutes: 30,
    sortIndex: 1,
    categoriesByLocale: category ? { en: category } : {},
  };
}

describe("serviceCatalog", () => {
  it("lists unique categories in first-seen order", () => {
    expect(uniqueCategories([trt("1", "A", "Hands"), trt("2", "B", "hands"), trt("3", "C", "Feet")])).toEqual([
      "Hands",
      "Feet",
    ]);
  });

  it("admin category ignores other locales", () => {
    const item = { categoriesByLocale: { uk: "", en: "Hands" } };
    expect(adminTreatmentCategory(item, "uk")).toBe("");
    expect(adminTreatmentCategory(item, "en")).toBe("Hands");
  });

  it("mergeAdminCategoryLocale clears map when empty", () => {
    expect(mergeAdminCategoryLocale({ en: "Hands", uk: "Руки" }, "uk", "")).toEqual({});
    expect(mergeAdminCategoryLocale({ en: "Hands" }, "uk", "Фото")).toEqual({ en: "Hands", uk: "Фото" });
  });

  it("uniqueAdminCategories merges catalog with services", () => {
    expect(
      uniqueAdminCategories([trt("1", "A", "Hands")], "en", ["Feet", "hands"]),
    ).toEqual(["Hands", "Feet"]);
  });

  it("returns English category labels when locale is en", () => {
    const items = [
      { ...trt("1", "A"), categoriesByLocale: { uk: "Руки", en: "Hands" } },
      { ...trt("2", "B"), categoriesByLocale: { uk: "Ноги", en: "Feet" } },
    ];
    expect(uniqueCategories(items, "en")).toEqual(["Hands", "Feet"]);
  });

  it("filters by name, description, or group", () => {
    const items = [trt("1", "Gel polish", "Hands"), trt("2", "Pedicure", "Feet")];
    expect(matchesServiceQuery(items[0], "gel")).toBe(true);
    expect(matchesServiceQuery(items[1], "hands")).toBe(false);
    expect(matchesServiceQuery(items[1], "feet")).toBe(true);
  });

  it("groups uncategorized last-label when empty", () => {
    const groups = groupedTreatments([trt("1", "A", "Hands"), trt("2", "B")], "Other");
    expect(groups.map((g) => g.label)).toEqual(["Hands", "Other"]);
  });

  it("finds treatments in a group case-insensitively", () => {
    const items = [trt("1", "A", "Hands"), trt("2", "B", "hands"), trt("3", "C", "Feet")];
    expect(treatmentsInCategory(items, "HANDS").map((item) => item.id)).toEqual(["1", "2"]);
  });

  it("uses catalog layout for many services or multiple groups", () => {
    expect(shouldUseServiceCatalog([trt("1", "A"), trt("2", "B")])).toBe(false);
    expect(shouldUseServiceCatalog([trt("1", "A", "Hands"), trt("2", "B", "Feet")])).toBe(true);
    expect(shouldUseServiceCatalog([trt("1", "A"), trt("2", "B"), trt("3", "C"), trt("4", "D")])).toBe(true);
  });

  it("respects workspace layout settings", () => {
    const four = [trt("1", "A"), trt("2", "B"), trt("3", "C"), trt("4", "D")];
    expect(shouldUseServiceCatalog(four, { enabled: false })).toBe(false);
    expect(shouldUseServiceCatalog(four, { enabled: true, minCount: 6 })).toBe(false);
    expect(shouldUseServiceCatalog(four, { enabled: true, minCount: 4 })).toBe(true);
    expect(
      shouldUseServiceCatalog([trt("1", "A", "Hands"), trt("2", "B", "Feet")], { enabled: true, minCount: 99 }),
    ).toBe(true);
  });
});
