import { describe, expect, it } from "vitest";
import { authSubmitCopy, authSubmitHoldMs, isUnreachableLoginFailure } from "./authSubmit";

const labels = {
  idle: "Log in",
  pending: "Signing in",
  success: "You're in",
  error: "Couldn’t sign in",
};

describe("authSubmitCopy", () => {
  it("uses pending/success/error labels instead of ellipsis", () => {
    expect(authSubmitCopy("idle", labels)).toBe("Log in");
    expect(authSubmitCopy("pending", labels)).toBe("Signing in");
    expect(authSubmitCopy("success", labels)).toBe("You're in");
    expect(authSubmitCopy("error", labels)).toBe("Couldn’t sign in");
  });
});

describe("authSubmitHoldMs", () => {
  it("skips the success beat when motion is reduced", () => {
    expect(authSubmitHoldMs(false)).toBe(520);
    expect(authSubmitHoldMs(true)).toBe(0);
  });
});

describe("isUnreachableLoginFailure", () => {
  it("treats proxy 500 and network failures as unreachable, not wrong password", () => {
    expect(isUnreachableLoginFailure(undefined, 500)).toBe(true);
    expect(isUnreachableLoginFailure(new TypeError("Failed to fetch"))).toBe(true);
    expect(isUnreachableLoginFailure(new DOMException("timeout", "TimeoutError"))).toBe(true);
    expect(isUnreachableLoginFailure(new Error("Wrong password"), 401)).toBe(false);
  });
});
