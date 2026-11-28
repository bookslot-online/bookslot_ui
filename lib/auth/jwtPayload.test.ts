import { describe, expect, it, vi } from "vitest";
import { decodeJwtPayload, isJwtExpired } from "./jwtPayload";

function tokenWith(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${body}.sig`;
}

describe("isJwtExpired", () => {
  it("treats missing or malformed tokens as expired", () => {
    expect(isJwtExpired(null)).toBe(true);
    expect(isJwtExpired("")).toBe(true);
    expect(isJwtExpired("not-a-jwt")).toBe(true);
  });

  it("treats tokens without exp as not expired", () => {
    expect(isJwtExpired(tokenWith({ sub: "user" }), 1_700_000_000_000)).toBe(false);
  });

  it("expires at or after the exp claim", () => {
    const token = tokenWith({ exp: 1_700_000_000 });
    expect(isJwtExpired(token, 1_700_000_000_000 - 1)).toBe(false);
    expect(isJwtExpired(token, 1_700_000_000_000)).toBe(true);
    expect(isJwtExpired(token, 1_700_000_000_001)).toBe(true);
  });

  it("does not read Date.now when the caller omits nowMs", () => {
    const spy = vi.spyOn(Date, "now");
    expect(isJwtExpired(tokenWith({ exp: 1_700_000_000 }))).toBe(false);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("decodeJwtPayload", () => {
  it("reads JSON claims", () => {
    expect(decodeJwtPayload(tokenWith({ workspaceId: "ws_a", exp: 9 }))).toEqual({
      workspaceId: "ws_a",
      exp: 9,
    });
  });
});
