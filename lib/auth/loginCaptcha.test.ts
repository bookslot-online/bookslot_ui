import { describe, expect, it } from "vitest";
import {
  attachCaptchaToken,
  isCaptchaRequiredBody,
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
});
