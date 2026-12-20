import { afterEach, describe, expect, it, vi } from "vitest";

describe("getApiBase", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
  });

  it("keeps browser fetches same-origin so the session cookie is first-party", async () => {
    vi.stubGlobal("window", { location: { origin: "https://bookslot.online" } });
    const previous = process.env.NEXT_PUBLIC_API_BASE_URL;
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    const { getApiBase } = await import("./apiBase");
    expect(getApiBase()).toBe("");
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_API_BASE_URL;
    } else {
      process.env.NEXT_PUBLIC_API_BASE_URL = previous;
    }
  });
});
