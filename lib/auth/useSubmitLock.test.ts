import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { formatLockCountdown } from "@/lib/auth/authHttpError";
import { lockSecondsFromUnknown, lockUntil, remainingLockSeconds, submitLockWaitLabel } from "./useSubmitLock";

describe("lockUntil / remainingLockSeconds", () => {
  it("applyLockSeconds(3) is locked until 3s elapse", () => {
    const now = 1_000_000;
    const until = lockUntil(now, 3);
    expect(remainingLockSeconds(until, now)).toBe(3);
    expect(remainingLockSeconds(until, now) > 0).toBe(true);
    expect(remainingLockSeconds(until, now + 2_000)).toBe(1);
    expect(remainingLockSeconds(until, now + 3_000)).toBe(0);
  });
});

describe("submitLockWaitLabel", () => {
  it("fills waitButton {time} from remaining seconds", () => {
    expect(submitLockWaitLabel("Wait {time}", 5)).toBe(`Wait ${formatLockCountdown(5)}`);
  });
});

describe("lockSecondsFromUnknown", () => {
  it("returns retryAfterSeconds for RATE_LIMITED 429", () => {
    expect(lockSecondsFromUnknown(new ApiRequestError("too many", 429, "RATE_LIMITED", 12))).toBe(12);
  });

  it("returns undefined for ordinary errors", () => {
    expect(lockSecondsFromUnknown(new Error("nope"))).toBeUndefined();
  });
});
