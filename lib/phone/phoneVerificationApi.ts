import { ApiRequestError, apiSessionInit, prepareApiSession } from "@/lib/api";
import { parseRetryAfterSeconds } from "@/lib/auth/authHttpError";
import { attachCaptchaToken } from "@/lib/auth/loginCaptcha";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type PhoneVerificationPurpose = "REGISTER" | "OAUTH_ONBOARDING" | "CHANGE_PHONE";

export type PhoneVerificationSendResponse = {
  challengeId: string;
  expiresAt: string;
  resendAvailableAt: string;
  resendCooldownSeconds: number;
};

export type PhoneVerificationVerifyResponse = {
  verificationToken: string;
  phone: string;
  expiresAt: string;
};

export class PhoneVerificationRequestError extends Error {
  retryAfterSeconds?: number;
  errorCode?: string;
  status: number;

  constructor(message: string, retryAfterSeconds?: number, errorCode?: string, status = 0) {
    super(message);
    this.name = "PhoneVerificationRequestError";
    this.retryAfterSeconds = retryAfterSeconds;
    this.errorCode = errorCode;
    this.status = status;
  }
}

async function parseError(res: Response): Promise<PhoneVerificationRequestError> {
  const data = await res.json().catch(() => null);
  const message =
    (typeof data?.message === "string" && data.message) ||
    (typeof data?.error === "string" && data.error) ||
    res.statusText ||
    "Request failed";
  const retryAfterSeconds = parseRetryAfterSeconds(data?.retryAfterSeconds, res.headers.get("Retry-After"));
  const errorCode = typeof data?.errorCode === "string" && data.errorCode.trim() ? data.errorCode : undefined;
  return new PhoneVerificationRequestError(message, retryAfterSeconds, errorCode, res.status);
}

export async function sendPhoneVerificationCode(
  phone: string,
  purpose: PhoneVerificationPurpose,
  locale: string,
  _token?: string | null,
  captchaToken?: string,
): Promise<PhoneVerificationSendResponse> {
  const url = `${API_BASE}/api/auth/phone-verification/send`;
  const res = await fetch(
    url,
    await prepareApiSession(url, {
      method: "POST",
      body: JSON.stringify(attachCaptchaToken({ phone, purpose, locale }, captchaToken)),
    }),
  );
  if (!res.ok) {
    throw await parseError(res);
  }
  return res.json();
}

export async function verifyPhoneVerificationCode(
  challengeId: string,
  phone: string,
  code: string,
): Promise<PhoneVerificationVerifyResponse> {
  const url = `${API_BASE}/api/auth/phone-verification/verify`;
  const res = await fetch(
    url,
    await prepareApiSession(url, {
      method: "POST",
      body: JSON.stringify({ challengeId, phone, code }),
    }),
  );
  if (!res.ok) {
    throw await parseError(res);
  }
  return res.json();
}

export const PHONE_NUMBER_REGEX = /^\+[1-9]\d{7,14}$/;
const CZ_MOBILE_NATIONAL = /^[67]\d{8}$/;

function czechE164OrNull(digits: string): string | null {
  if (digits.startsWith("420") && digits.length === 12 && CZ_MOBILE_NATIONAL.test(digits.slice(3))) {
    return `+${digits}`;
  }
  if (digits.startsWith("0") && digits.length === 10 && CZ_MOBILE_NATIONAL.test(digits.slice(1))) {
    return `+420${digits.slice(1)}`;
  }
  if (CZ_MOBILE_NATIONAL.test(digits)) {
    return `+420${digits}`;
  }
  return null;
}

export function normalizePhoneInput(value: string): string {
  let compact = value.replace(/[\s()-]/g, "").trim();
  if (compact.startsWith("00")) {
    compact = "+" + compact.slice(2);
  }
  const digits = compact.startsWith("+") ? compact.slice(1).replace(/\D/g, "") : compact.replace(/\D/g, "");
  return czechE164OrNull(digits) ?? (digits ? `+${digits}` : compact);
}

export function isValidPhoneNumber(value: string): boolean {
  return PHONE_NUMBER_REGEX.test(normalizePhoneInput(value));
}

export async function checkPhoneAvailability(phone: string, excludeLogin?: string | null): Promise<boolean> {
  const normalized = normalizePhoneInput(phone);
  const params = new URLSearchParams({ phone: normalized });
  if (excludeLogin?.trim()) {
    params.set("excludeLogin", excludeLogin.trim());
  }
  const res = await fetch(
    `${API_BASE}/api/auth/check-availability?${params.toString()}`,
    apiSessionInit({
      method: "GET",
      cache: "no-store",
    }),
  );
  if (res.status === 429) {
    const data = (await res.json().catch(() => null)) as {
      errorCode?: unknown;
      retryAfterSeconds?: unknown;
      message?: unknown;
    } | null;
    const errorCode = typeof data?.errorCode === "string" && data.errorCode.trim() ? data.errorCode.trim() : undefined;
    const message =
      (typeof data?.message === "string" && data.message) || res.statusText || "Request failed";
    throw new ApiRequestError(
      message,
      res.status,
      errorCode,
      parseRetryAfterSeconds(data?.retryAfterSeconds, res.headers.get("Retry-After")),
    );
  }
  if (!res.ok) {
    return true;
  }
  const data = (await res.json()) as { phoneAvailable?: boolean };
  return data.phoneAvailable !== false;
}
