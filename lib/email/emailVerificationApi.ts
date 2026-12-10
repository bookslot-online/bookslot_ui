import { ApiRequestError } from "@/lib/api";
import { parseRetryAfterSeconds } from "@/lib/auth/authHttpError";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type EmailVerificationPurpose = "REGISTER" | "OAUTH_ONBOARDING" | "CHANGE_EMAIL" | "COMPLETE_ACCOUNT";

export type EmailVerificationSendResponse = {
  challengeId: string;
  expiresAt: string;
  resendAvailableAt: string;
  resendCooldownSeconds: number;
};

export type EmailVerificationVerifyResponse = {
  verificationToken: string;
  email: string;
  expiresAt: string;
};

export class EmailVerificationRequestError extends Error {
  retryAfterSeconds?: number;
  errorCode?: string;
  status: number;

  constructor(message: string, retryAfterSeconds?: number, errorCode?: string, status = 0) {
    super(message);
    this.name = "EmailVerificationRequestError";
    this.retryAfterSeconds = retryAfterSeconds;
    this.errorCode = errorCode;
    this.status = status;
  }
}

function authHeaders(token?: string | null): HeadersInit {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseError(res: Response): Promise<EmailVerificationRequestError> {
  const data = await res.json().catch(() => null);
  const message =
    (typeof data?.message === "string" && data.message) ||
    (typeof data?.error === "string" && data.error) ||
    res.statusText ||
    "Request failed";
  const retryAfterSeconds = parseRetryAfterSeconds(data?.retryAfterSeconds, res.headers.get("Retry-After"));
  const errorCode = typeof data?.errorCode === "string" && data.errorCode.trim() ? data.errorCode : undefined;
  return new EmailVerificationRequestError(message, retryAfterSeconds, errorCode, res.status);
}

export async function sendEmailVerificationCode(
  email: string,
  purpose: EmailVerificationPurpose,
  locale: string,
  token?: string | null,
): Promise<EmailVerificationSendResponse> {
  const res = await fetch(`${API_BASE}/api/auth/email-verification/send`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ email, purpose, locale }),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  return res.json();
}

export async function verifyEmailVerificationCode(
  challengeId: string,
  email: string,
  code: string,
): Promise<EmailVerificationVerifyResponse> {
  const res = await fetch(`${API_BASE}/api/auth/email-verification/verify`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ challengeId, email, code }),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  return res.json();
}

// ASCII-only email validation. The local part of a standard SMTP email address is limited to
// printable ASCII (RFC 5321/5322); non-ASCII characters (e.g. Cyrillic "фцвфцв@gmail.com") are
// rejected because real-world providers (Gmail et al.) do not support SMTPUTF8 local parts.
export const EMAIL_ADDRESS_REGEX = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function normalizeEmailInput(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmailAddress(value: string): boolean {
  return EMAIL_ADDRESS_REGEX.test(normalizeEmailInput(value));
}

export async function checkEmailAvailability(email: string, excludeLogin?: string | null): Promise<boolean> {
  const normalized = normalizeEmailInput(email);
  if (!normalized) return true;
  const params = new URLSearchParams({ email: normalized });
  if (excludeLogin?.trim()) {
    params.set("excludeLogin", excludeLogin.trim());
  }
  const res = await fetch(`${API_BASE}/api/auth/check-availability?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
  });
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
  if (!res.ok) return true;
  const data = (await res.json()) as { emailAvailable?: boolean };
  return data.emailAvailable !== false;
}
