import { describe, expect, it } from "vitest";
import { resolveHostLabel } from "./resolveHostLabel";

describe("resolveHostLabel", () => {
  it("extracts label from production subdomain", () => {
    expect(resolveHostLabel("oksananails.bookslot.online", "bookslot.online")).toBe("oksananails");
  });

  it("returns null for apex domain", () => {
    expect(resolveHostLabel("bookslot.online", "bookslot.online")).toBeNull();
  });

  it("extracts label from localhost dev host", () => {
    expect(resolveHostLabel("oksananails.localhost:3000", "bookslot.online")).toBe("oksananails");
  });

  it("ignores DEV_HOST_LABEL on bare localhost", () => {
    expect(resolveHostLabel("localhost:3000", "bookslot.online", "oksananails")).toBeNull();
    expect(resolveHostLabel("127.0.0.1:3000", "bookslot.online", "oksananails")).toBeNull();
  });
});
