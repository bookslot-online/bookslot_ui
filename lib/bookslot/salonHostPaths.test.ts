import { describe, expect, it } from "vitest";
import { BOOKSLOT_PUSH_SW } from "./webPush";
import { isLegalPath } from "@/lib/legal/legalPaths";
import { isSalonHostPublicAsset, salonHostBlockedPath, shouldRewriteSalonHostPath } from "./salonHostPaths";

describe("salonHostBlockedPath", () => {
  it("allows admin on a salon host and still blocks auth and onboarding", () => {
    expect(salonHostBlockedPath("/admin")).toBe(false);
    expect(salonHostBlockedPath("/admin/calendar")).toBe(false);
    expect(salonHostBlockedPath("/onboarding")).toBe(true);
    expect(salonHostBlockedPath("/auth/login")).toBe(true);
    expect(salonHostBlockedPath("/claim/abc")).toBe(true);
  });
});

describe("shouldRewriteSalonHostPath", () => {
  it("keeps tab icon routes and CSP theme at the public root on a salon host", () => {
    expect(isSalonHostPublicAsset("/csp-theme")).toBe(true);
    expect(shouldRewriteSalonHostPath("/icon")).toBe(false);
    expect(shouldRewriteSalonHostPath("/apple-icon")).toBe(false);
    expect(shouldRewriteSalonHostPath("/favicon-mark")).toBe(false);
    expect(shouldRewriteSalonHostPath("/favicon.ico")).toBe(false);
  });

  it("keeps the web-push service worker at the public root on a salon host", () => {
    expect(shouldRewriteSalonHostPath(BOOKSLOT_PUSH_SW)).toBe(false);
    expect(shouldRewriteSalonHostPath("/bookslot-push-sw.js")).toBe(false);
    expect(shouldRewriteSalonHostPath("/manifest.webmanifest")).toBe(false);
    expect(shouldRewriteSalonHostPath("/brand/bookslot-mark.png")).toBe(false);
  });

  it("keeps the brand theme stylesheet at the public root so salon accent is not HTML", () => {
    expect(shouldRewriteSalonHostPath("/csp-theme")).toBe(false);
  });

  it("still rewrites the salon home path", () => {
    expect(shouldRewriteSalonHostPath("/")).toBe(true);
  });

  it("does not rewrite legal pages on a salon host", () => {
    for (const path of [
      "/privacy",
      "/privacy/delete-request",
      "/terms",
      "/cookies",
      "/refund",
      "/licenses",
      "/report",
    ]) {
      expect(isLegalPath(path)).toBe(true);
      expect(shouldRewriteSalonHostPath(path)).toBe(false);
    }
    expect(shouldRewriteSalonHostPath("/")).toBe(true);
    expect(shouldRewriteSalonHostPath("/services")).toBe(true);
  });
});
