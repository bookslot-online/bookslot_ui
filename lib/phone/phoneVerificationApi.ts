const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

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

  constructor(message: string, retryAfterSeconds?: number) {
    super(message);
    this.name = "PhoneVerificationRequestError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function authHeaders(token?: string | null): HeadersInit {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseError(res: Response): Promise<PhoneVerificationRequestError> {
  const data = await res.json().catch(() => null);
  const message =
    (typeof data?.message === "string" && data.message) ||
    (typeof data?.error === "string" && data.error) ||
    res.statusText ||
    "Request failed";
  const retryAfterSeconds =
    typeof data?.retryAfterSeconds === "number" && Number.isFinite(data.retryAfterSeconds)
      ? Math.max(1, Math.ceil(data.retryAfterSeconds))
      : undefined;
  return new PhoneVerificationRequestError(message, retryAfterSeconds);
}

export async function sendPhoneVerificationCode(
  phone: string,
  purpose: PhoneVerificationPurpose,
  locale: string,
  token?: string | null,
): Promise<PhoneVerificationSendResponse> {
  const res = await fetch(`${API_BASE}/api/auth/phone-verification/send`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ phone, purpose, locale }),
  });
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
  const res = await fetch(`${API_BASE}/api/auth/phone-verification/verify`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ challengeId, phone, code }),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  return res.json();
}

export const PHONE_NUMBER_REGEX = /^\+?[1-9]\d{7,14}$/;

export function normalizePhoneInput(value: string): string {
  let digits = value.replace(/[\s()-]/g, "").trim();
  if (digits.startsWith("00")) {
    digits = "+" + digits.slice(2);
  } else if (digits && !digits.startsWith("+")) {
    digits = "+" + digits;
  }
  return digits;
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
  const res = await fetch(`${API_BASE}/api/auth/check-availability?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    return true;
  }
  const data = (await res.json()) as { phoneAvailable?: boolean };
  return data.phoneAvailable !== false;
}
