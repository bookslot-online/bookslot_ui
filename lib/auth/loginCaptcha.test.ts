import { describe, expect, it } from "vitest";
import {
  attachCaptchaToken,
  isCaptchaRequiredBody,
  TURNSTILE_LOGIN_ACTION,
  TURNSTILE_SCRIPT_SRC,
} from "./loginCaptcha";

describe("isCaptchaRequiredBody", () => {
  it("is true when captchaRequired is true", () => {
    expect(isCaptchaRequiredBody({ captchaRequired: true })).toBe(true);
  });

  it("is true for CAPTCHA_REQUIRED errorCode", () => {
    expect(isCaptchaRequiredBody({ errorCode: "CAPTCHA_REQUIRED" })).toBe(true);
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

describe("Turnstile login widget contract", () => {
  it("uses the login action and explicit render script", () => {
    expect(TURNSTILE_LOGIN_ACTION).toBe("login");
    expect(TURNSTILE_SCRIPT_SRC).toBe(
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
    );
  });
});
