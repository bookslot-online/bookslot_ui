import { describe, expect, it } from "vitest";
import { resolveHostLabel } from "./resolveHostLabel";

describe("resolveHostLabel", () => {
  it("extracts label from production subdomain", () => {
    expect(resolveHostLabel("velvetnails.bookslot.online", "bookslot.online")).toBe("velvetnails");
  });

  it("returns null for apex domain", () => {
    expect(resolveHostLabel("bookslot.online", "bookslot.online")).toBeNull();
  });

  it("extracts label from localhost dev host", () => {
    expect(resolveHostLabel("velvetnails.localhost:3000", "bookslot.online")).toBe("velvetnails");
  });

  it("ignores DEV_HOST_LABEL on bare localhost", () => {
    expect(resolveHostLabel("localhost:3000", "bookslot.online", "velvetnails")).toBeNull();
    expect(resolveHostLabel("127.0.0.1:3000", "bookslot.online", "velvetnails")).toBeNull();
  });

  it("uses DEV_HOST_LABEL on Cloudflare quick tunnels", () => {
    expect(
      resolveHostLabel("alloy-sunglasses-geo-used.trycloudflare.com", "bookslot.online", "velvetnails"),
    ).toBe("velvetnails");
    expect(resolveHostLabel("foo.trycloudflare.com", "bookslot.online")).toBeNull();
  });
});
