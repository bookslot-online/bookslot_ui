import { describe, expect, it, vi } from "vitest";
import {
  isPhoneVerificationSkipLocked,
  runSkippedPhoneVerification,
  skippedPhoneVerificationResult,
} from "./skippedPhoneVerification";

describe("skippedPhoneVerificationResult", () => {
  it("completes Sequential skip with empty phone and empty phone token", () => {
    expect(skippedPhoneVerificationResult("email-tok")).toEqual({
      emailVerificationToken: "email-tok",
      phoneVerificationToken: "",
      phone: "",
    });
  });
});

describe("isPhoneVerificationSkipLocked", () => {
  it("locks skip when pending or in-flight, like verify", () => {
    expect(isPhoneVerificationSkipLocked(false, false)).toBe(false);
    expect(isPhoneVerificationSkipLocked(true, false)).toBe(true);
    expect(isPhoneVerificationSkipLocked(false, true)).toBe(true);
  });
});

describe("runSkippedPhoneVerification", () => {
  it("awaits onComplete and blocks a second skip until the first finishes", async () => {
    const inFlightRef = { current: false };
    let release!: () => void;
    const onComplete = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const begin = vi.fn();
    const end = vi.fn();

    const first = runSkippedPhoneVerification({
      pending: false,
      inFlightRef,
      emailToken: "email-tok",
      onComplete,
      begin,
      end,
    });
    expect(begin).toHaveBeenCalledTimes(1);
    expect(inFlightRef.current).toBe(true);

    const second = await runSkippedPhoneVerification({
      pending: false,
      inFlightRef,
      emailToken: "email-tok",
      onComplete,
      begin,
      end,
    });
    expect(second).toBe(false);
    expect(onComplete).toHaveBeenCalledTimes(1);

    release();
    expect(await first).toBe(true);
    expect(end).toHaveBeenCalledTimes(1);
    expect(inFlightRef.current).toBe(false);
    expect(onComplete).toHaveBeenCalledWith(skippedPhoneVerificationResult("email-tok"));
  });

  it("does not start skip while pending", async () => {
    const onComplete = vi.fn();
    const started = await runSkippedPhoneVerification({
      pending: true,
      inFlightRef: { current: false },
      emailToken: "email-tok",
      onComplete,
      begin: vi.fn(),
      end: vi.fn(),
    });
    expect(started).toBe(false);
    expect(onComplete).not.toHaveBeenCalled();
  });
});
