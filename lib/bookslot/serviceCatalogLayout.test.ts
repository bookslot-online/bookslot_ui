import { describe, expect, it } from "vitest";
import { resolvedServiceCatalogDetailSize } from "./serviceCatalogLayout";

describe("serviceCatalogLayout", () => {
  it("resolves detail size with sensible default", () => {
    expect(resolvedServiceCatalogDetailSize(null)).toBe("standard");
    expect(resolvedServiceCatalogDetailSize(undefined)).toBe("standard");
    expect(resolvedServiceCatalogDetailSize("compact")).toBe("compact");
    expect(resolvedServiceCatalogDetailSize("spacious")).toBe("spacious");
    expect(resolvedServiceCatalogDetailSize("s")).toBe("compact");
    expect(resolvedServiceCatalogDetailSize("l")).toBe("spacious");
    expect(resolvedServiceCatalogDetailSize("unknown")).toBe("standard");
  });
});