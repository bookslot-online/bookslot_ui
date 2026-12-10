import { describe, expect, it } from "vitest";
import { isHeroVideo, resolveBookslotServerSrc, resolveBookslotSrc, usesNextImageOptimizer } from "./assetUrl";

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

  it("treats saved treatment media on the CDN as video when the path is mp4/webm/mov", () => {
    expect(isHeroVideo("https://media.bookslot.online/ws/pf_abc123.mp4")).toBe(true);
    expect(isHeroVideo("/api/v1/bookslot/public/portfolio-files/ws/pf_abc123.webm")).toBe(true);
    expect(isHeroVideo("https://media.bookslot.online/ws/pf_abc123.jpg")).toBe(false);
  });

  it("does not send saved videos through the Next image optimizer", () => {
    const src = "https://media.bookslot.online/ws/pf_abc123.mp4";
    expect(usesNextImageOptimizer(src, src)).toBe(false);
  });

  it("does not send Cloudflare R2 photos through the Next image optimizer", () => {
    const src = "https://pub-abc.r2.dev/ws/pf_abc123.jpg";
    expect(usesNextImageOptimizer(src, src)).toBe(false);
  });
});
