import { describe, expect, it } from "vitest";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { resolveEmailVerificationError } from "./resolveEmailVerificationError";
import { EmailVerificationRequestError } from "./emailVerificationApi";
import { isCaptchaRequiredBody } from "@/lib/auth/loginCaptcha";

const copy = onboardingStrings("en");

describe("resolveEmailVerificationError", () => {
  it("maps failed delivery to the send-failed copy", () => {
    expect(
      resolveEmailVerificationError("Failed to send verification email", copy, copy.emailVerificationSendFailed),
    ).toBe(copy.emailVerificationSendFailed);
  });

  it("falls back for unknown messages", () => {
    expect(resolveEmailVerificationError("weird", copy, copy.emailVerificationSendFailed)).toBe(
      copy.emailVerificationSendFailed,
    );
  });
});

describe("captcha send failures", () => {
  it("treats CAPTCHA_FAILED as a captcha body", () => {
    const err = new EmailVerificationRequestError(
      "Captcha verification failed. Try again.",
      undefined,
      "CAPTCHA_FAILED",
      401,
    );
    expect(isCaptchaRequiredBody({ errorCode: err.errorCode, error: err.message })).toBe(true);
  });
});
