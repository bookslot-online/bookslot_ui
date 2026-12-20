import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { EXTENSION_ATTR_STRIP_SCRIPT } from "@/lib/hydration/extensionAttrStripScript";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme/themeBootstrapScript";
import {
  BOOKSLOT_IMAGE_REMOTE_PATTERNS,
  BOOKSLOT_SECURITY_HEADERS,
  bookslotSecurityHeaders,
} from "./httpHeaders";

function sha256Csp(source: string): string {
  return `'sha256-${createHash("sha256").update(source, "utf8").digest("base64")}'`;
}

function directive(csp: string, name: string): string {
  const match = csp.match(new RegExp(`${name} ([^;]+)`));
  if (!match) throw new Error(`missing ${name}`);
  return match[1];
}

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
    expect(map["Content-Security-Policy"]).toMatch(
      /script-src[^;]*https:\/\/challenges\.cloudflare\.com/,
    );
    expect(map["Content-Security-Policy"]).toMatch(
      /frame-src[^;]*https:\/\/challenges\.cloudflare\.com/,
    );
    const scriptSrc = directive(map["Content-Security-Policy"], "script-src");
    expect(scriptSrc).not.toContain("'unsafe-eval'");
    expect(scriptSrc).not.toContain("'unsafe-inline'");
    expect(scriptSrc).toContain(sha256Csp(THEME_BOOTSTRAP_SCRIPT));
    expect(scriptSrc).toContain(sha256Csp(EXTENSION_ATTR_STRIP_SCRIPT));
    const styleSrc = directive(map["Content-Security-Policy"], "style-src");
    expect(styleSrc).not.toContain("'unsafe-inline'");
    expect(styleSrc).toContain("'self'");
    expect(styleSrc).toContain("https://fonts.googleapis.com");
    expect(map["Content-Security-Policy"]).toContain("upgrade-insecure-requests");
    expect(map["Content-Security-Policy"]).toMatch(
      /media-src[^;]*'self'[^;]*blob:[^;]*https:\/\/bookslot\.online/,
    );
    expect(map["Content-Security-Policy"]).toContain("https://*.r2.dev");
  });

  it("drops localhost from prod connect-src and keeps it for local", () => {
    const prod = Object.fromEntries(
      bookslotSecurityHeaders({ enforceHttps: true }).map((h) => [h.key, h.value]),
    )["Content-Security-Policy"];
    const local = Object.fromEntries(
      bookslotSecurityHeaders({ enforceHttps: false }).map((h) => [h.key, h.value]),
    )["Content-Security-Policy"];
    expect(directive(prod, "connect-src")).not.toContain("localhost");
    expect(directive(prod, "connect-src")).not.toContain("127.0.0.1");
    expect(directive(local, "connect-src")).toContain("localhost:9999");
    expect(directive(local, "connect-src")).toContain("127.0.0.1:9999");
  });

  it("keeps HSTS and HTTPS upgrade only when HTTPS is enforced", () => {
    const prod = Object.fromEntries(
      bookslotSecurityHeaders({ enforceHttps: true }).map((h) => [h.key, h.value]),
    );
    expect(prod).toEqual(
      Object.fromEntries(BOOKSLOT_SECURITY_HEADERS.map((h) => [h.key, h.value])),
    );

    const local = Object.fromEntries(
      bookslotSecurityHeaders({ enforceHttps: false }).map((h) => [h.key, h.value]),
    );
    expect(local["Strict-Transport-Security"]).toBeUndefined();
    expect(local["Content-Security-Policy"]).not.toContain("upgrade-insecure-requests");
    expect(local["X-Frame-Options"]).toBe("DENY");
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
    expect(pathHeaders?.headers).toEqual(
      bookslotSecurityHeaders({ enforceHttps: process.env.NODE_ENV === "production" }),
    );

    const swHeaders = headerSets.find((set) => set.source === "/bookslot-push-sw.js");
    expect(swHeaders?.headers).toEqual([
      { key: "Service-Worker-Allowed", value: "/" },
      { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
    ]);
  });
});
