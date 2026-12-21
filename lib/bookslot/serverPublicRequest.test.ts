import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const headerStore = new Map<string, string>();

vi.mock("next/headers", () => ({
  headers: async () => ({
    get: (name: string) => headerStore.get(name.toLowerCase()) ?? null,
  }),
}));

describe("resolveServerPublicAssetUrl", () => {
  beforeEach(() => {
    headerStore.clear();
    headerStore.set("host", "katka-nails-cz.bookslot.online");
    headerStore.set("x-forwarded-proto", "https");
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    delete process.env.API_PROXY_ORIGIN;
    vi.resetModules();
  });

  afterEach(() => {
    vi.resetModules();
  });

  it("rewrites /api logo paths through the tenant host, not api.bookslot.online", async () => {
    const { resolveServerPublicAssetUrl } = await import("./serverPublicRequest");
    await expect(
      resolveServerPublicAssetUrl("/api/v1/bookslot/public/logo-files/katka.png"),
    ).resolves.toBe("https://katka-nails-cz.bookslot.online/api/v1/bookslot/public/logo-files/katka.png");
  });
});