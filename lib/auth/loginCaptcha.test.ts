import { describe, expect, it } from "vitest";
import {
  attachCaptchaToken,
  interpretLoginAttemptFailure,
  isCaptchaRequiredBody,
  LOGIN_CAPTCHA_AFTER_FAILURES,
  TURNSTILE_LOGIN_ACTION,
  TURNSTILE_OTP_ACTION,
  TURNSTILE_REGISTER_ACTION,
  TURNSTILE_RESET_ACTION,
  TURNSTILE_SCRIPT_SRC,
} from "./loginCaptcha";

describe("isCaptchaRequiredBody", () => {
  it("is true when captchaRequired is true", () => {
    expect(isCaptchaRequiredBody({ captchaRequired: true })).toBe(true);
  });

  it("is true for CAPTCHA_REQUIRED errorCode", () => {
    expect(isCaptchaRequiredBody({ errorCode: "CAPTCHA_REQUIRED" })).toBe(true);
  });

  it("is true for CAPTCHA_FAILED errorCode", () => {
    expect(isCaptchaRequiredBody({ errorCode: "CAPTCHA_FAILED" })).toBe(true);
  });

  it("is false for ordinary invalid credentials", () => {
    expect(isCaptchaRequiredBody({ error: "INVALID_CREDENTIALS" })).toBe(false);
    expect(isCaptchaRequiredBody(null)).toBe(false);
  });
});

describe("attachCaptchaToken", () => {
  it("adds captchaToken only when a token is present", () => {
    const body = { email: "a@b.com", password: "x" };
    expect(attachCaptchaToken(body, undefined)).toEqual(body);
    expect(attachCaptchaToken(body, "turnstile-ok")).toEqual({
      ...body,
      captchaToken: "turnstile-ok",
    });
  });

  it("does not attach oversized tokens", () => {
    const body = { email: "a@b.com", password: "x" };
    expect(attachCaptchaToken(body, "x".repeat(2049))).toEqual(body);
  });
});

describe("interpretLoginAttemptFailure", () => {
  it("shows captcha for CAPTCHA_REQUIRED even on 401", () => {
    expect(
      interpretLoginAttemptFailure({
        fetchFailed: false,
        status: 401,
        body: { errorCode: "CAPTCHA_REQUIRED", captchaRequired: true },
        priorFailures: 0,
      }),
    ).toEqual({ showCaptcha: true, unreachable: false });
  });

  it("does not call a 401 invalid-credentials response unreachable", () => {
    expect(
      interpretLoginAttemptFailure({
        fetchFailed: false,
        status: 401,
        body: { error: "INVALID_CREDENTIALS" },
        priorFailures: 1,
      }),
    ).toEqual({ showCaptcha: false, unreachable: false });
  });

  it("treats a first Failed to fetch as unreachable, not captcha", () => {
    expect(
      interpretLoginAttemptFailure({
        fetchFailed: true,
        priorFailures: 0,
      }),
    ).toEqual({ showCaptcha: false, unreachable: true });
  });

  it("shows captcha instead of unreachable after N failed logins when fetch fails", () => {
    expect(LOGIN_CAPTCHA_AFTER_FAILURES).toBe(3);
    expect(
      interpretLoginAttemptFailure({
        fetchFailed: true,
        priorFailures: 3,
      }),
    ).toEqual({ showCaptcha: true, unreachable: false });
  });

  it("keeps real 5xx as unreachable", () => {
    expect(
      interpretLoginAttemptFailure({
        fetchFailed: false,
        status: 502,
        body: {},
        priorFailures: 3,
      }),
    ).toEqual({ showCaptcha: false, unreachable: true });
  });
});

describe("Turnstile login widget contract", () => {
  it("uses the login action and explicit render script", () => {
    expect(TURNSTILE_LOGIN_ACTION).toBe("login");
    expect(TURNSTILE_SCRIPT_SRC).toBe(
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
    );
  });

  it("uses matching actions for register, otp, and reset", () => {
    expect(TURNSTILE_REGISTER_ACTION).toBe("register");
    expect(TURNSTILE_OTP_ACTION).toBe("otp");
    expect(TURNSTILE_RESET_ACTION).toBe("reset");
  });
});
