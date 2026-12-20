export const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export const TURNSTILE_LOGIN_ACTION = "login";
export const TURNSTILE_REGISTER_ACTION = "register";
export const TURNSTILE_OTP_ACTION = "otp";
export const TURNSTILE_RESET_ACTION = "reset";

export const TURNSTILE_MAX_TOKEN_LENGTH = 2048;

export type CaptchaAuthBody = {
  captchaRequired?: unknown;
  errorCode?: unknown;
  error?: unknown;
};

export function isCaptchaRequiredBody(
  body: CaptchaAuthBody | null | undefined,
): boolean {
  if (!body) return false;
  if (body.captchaRequired === true || body.captchaRequired === "true") {
    return true;
  }
  const code =
    typeof body.errorCode === "string"
      ? body.errorCode
      : typeof body.error === "string"
        ? body.error
        : "";
  return code === "CAPTCHA_REQUIRED" || code === "CAPTCHA_FAILED";
}

export function attachCaptchaToken<T extends object>(
  body: T,
  token: string | undefined,
): T & { captchaToken?: string } {
  if (!token || token.length > TURNSTILE_MAX_TOKEN_LENGTH) return body;
  return { ...body, captchaToken: token };
}

export function getTurnstileSiteKey(): string | null {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  return key ? key : null;
}

/** Matches server `app.captcha.failed-attempts-before-challenge`. */
export const LOGIN_CAPTCHA_AFTER_FAILURES = 3;

export type LoginAttemptFailureView = {
  showCaptcha: boolean;
  unreachable: boolean;
};

export type LoginAttemptFailureInput = {
  fetchFailed: boolean;
  status?: number;
  body?: CaptchaAuthBody | null;
  priorFailures: number;
};

export function interpretLoginAttemptFailure(
  input: LoginAttemptFailureInput,
): LoginAttemptFailureView {
  if (isCaptchaRequiredBody(input.body)) {
    return { showCaptcha: true, unreachable: false };
  }
  if (typeof input.status === "number" && input.status >= 500) {
    return { showCaptcha: false, unreachable: true };
  }
  const atThreshold = input.priorFailures >= LOGIN_CAPTCHA_AFTER_FAILURES;
  if (input.fetchFailed && atThreshold) {
    return { showCaptcha: true, unreachable: false };
  }
  if (input.fetchFailed) {
    return { showCaptcha: false, unreachable: true };
  }
  if (atThreshold) {
    return { showCaptcha: true, unreachable: false };
  }
  return { showCaptcha: false, unreachable: false };
}
