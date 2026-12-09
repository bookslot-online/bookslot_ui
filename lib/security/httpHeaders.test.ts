import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import {
  BOOKSLOT_IMAGE_REMOTE_PATTERNS,
  BOOKSLOT_SECURITY_HEADERS,
} from "./httpHeaders";

describe("httpHeaders", () => {
  it("sends clickjacking, sniffing, HSTS, and CSP headers", () => {
    const map = Object.fromEntries(BOOKSLOT_SECURITY_HEADERS.map((h) => [h.key, h.value]));
    expect(map["X-Frame-Options"]).toBe("DENY");
    expect(map["X-Content-Type-Options"]).toBe("nosniff");
    expect(map["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(map["Strict-Transport-Security"]).toContain("max-age=63072000");
    expect(map["Permissions-Policy"]).toContain("camera=()");
    expect(map["Permissions-Policy"]).toContain("autoplay=*");
    expect(map["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(map["Content-Security-Policy"]).toContain("object-src 'none'");
    expect(map["Content-Security-Policy"]).toContain("maps.googleapis.com");
  });

  it("does not allow any remote image hostname", () => {
    expect(BOOKSLOT_IMAGE_REMOTE_PATTERNS.some((p) => p.hostname === "**")).toBe(false);
    expect(BOOKSLOT_IMAGE_REMOTE_PATTERNS.map((p) => p.hostname).sort()).toEqual(
      ["**.bookslot.online", "127.0.0.1", "bookslot.online", "localhost"].sort(),
    );
  });

  it("wires next.config headers and remotePatterns from the security constants", async () => {
    expect(nextConfig.images?.remotePatterns).toEqual(BOOKSLOT_IMAGE_REMOTE_PATTERNS);

    const headerSets = nextConfig.headers ? await nextConfig.headers() : [];
    const pathHeaders = headerSets.find((set) => set.source === "/:path*");
    expect(pathHeaders?.headers).toEqual(BOOKSLOT_SECURITY_HEADERS);

    const swHeaders = headerSets.find((set) => set.source === "/bookslot-push-sw.js");
    expect(swHeaders?.headers).toEqual([
      { key: "Service-Worker-Allowed", value: "/" },
      { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
    ]);
  });
});
