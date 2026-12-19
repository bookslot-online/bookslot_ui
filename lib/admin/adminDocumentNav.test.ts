import { describe, expect, it } from "vitest";
import { shouldUseDocumentNavigation } from "./adminDocumentNav";

describe("shouldUseDocumentNavigation", () => {
  it("uses the document for in-app admin paths", () => {
    expect(shouldUseDocumentNavigation("/admin/opening-hours")).toBe(true);
    expect(shouldUseDocumentNavigation("/onboarding")).toBe(true);
  });

  it("leaves absolute http(s) URLs to the existing external-anchor path", () => {
    expect(shouldUseDocumentNavigation("https://www.bookslot.online")).toBe(false);
    expect(shouldUseDocumentNavigation("//cdn.example")).toBe(false);
  });
});
