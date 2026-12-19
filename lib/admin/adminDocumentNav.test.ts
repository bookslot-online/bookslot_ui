import { describe, expect, it, vi } from "vitest";
import { navigateDocument, shouldUseDocumentNavigation } from "./adminDocumentNav";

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

describe("navigateDocument", () => {
  it("assigns by default", () => {
    const location = { assign: vi.fn(), replace: vi.fn() };
    navigateDocument("/admin/platform/sites", undefined, location);
    expect(location.assign).toHaveBeenCalledOnce();
    expect(location.assign).toHaveBeenCalledWith("/admin/platform/sites");
    expect(location.replace).not.toHaveBeenCalled();
  });

  it("replaces when mode is replace", () => {
    const location = { assign: vi.fn(), replace: vi.fn() };
    navigateDocument("/admin/calendar", "replace", location);
    expect(location.replace).toHaveBeenCalledOnce();
    expect(location.replace).toHaveBeenCalledWith("/admin/calendar");
    expect(location.assign).not.toHaveBeenCalled();
  });
});
