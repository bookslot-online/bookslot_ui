import { isValidEmailAddress, normalizeEmailInput } from "@/lib/email/emailVerificationApi";
import { isValidPhoneNumber, normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";

export type LoginRequestBody =
  | { email: string; password: string }
  | { phone: string; password: string }
  | { login: string; password: string };

const LOGIN_PATTERN = /^[a-zA-Z0-9._-]{2,64}$/;

export function loginRequestBody(identifier: string, password: string): LoginRequestBody | null {
  const trimmed = identifier.trim();
  if (isValidEmailAddress(trimmed)) {
    return { email: normalizeEmailInput(trimmed), password };
  }
  if (isValidPhoneNumber(trimmed)) {
    return { phone: normalizePhoneInput(trimmed), password };
  }
  if (LOGIN_PATTERN.test(trimmed)) {
    return { login: trimmed, password };
  }
  return null;
}
