import { describe, expect, it } from "vitest";
import { resolveBookslotServerSrc, resolveBookslotSrc, usesNextImageOptimizer } from "./assetUrl";

describe("assetUrl", () => {
  it("keeps public API paths same-origin when API base is unset", () => {
    expect(resolveBookslotSrc("/api/v1/bookslot/public/portfolio-files/ws/pf_abc.jpg")).toBe(
      "/api/v1/bookslot/public/portfolio-files/ws/pf_abc.jpg",
    );
  });

  it("resolves public API paths against the server API origin", () => {
    expect(resolveBookslotServerSrc("/api/v1/bookslot/public/portfolio-files/ws/pf_abc.jpg")).toBe(
      "http://127.0.0.1:9999/api/v1/bookslot/public/portfolio-files/ws/pf_abc.jpg",
    );
  });

  it("does not send API portfolio files through the Next image optimizer", () => {
    const src = "/api/v1/bookslot/public/portfolio-files/ws/pf_abc.jpg";
    expect(usesNextImageOptimizer(src, resolveBookslotSrc(src))).toBe(false);
  });

  it("does not send SVG logos through the Next image optimizer", () => {
    expect(usesNextImageOptimizer("/assets/demo/velvet-logo.svg", "/assets/demo/velvet-logo.svg")).toBe(false);
  });
});
