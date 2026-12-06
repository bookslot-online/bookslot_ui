import { isValidEmailAddress, normalizeEmailInput } from "@/lib/email/emailVerificationApi";
import { isValidPhoneNumber, normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";

export type LoginRequestBody =
  | { email: string; password: string }
  | { phone: string; password: string }
  | { login: string; password: string };

const LOGIN_PATTERN = /^[a-zA-Z0-9._-]{2,64}$/;
const PHONE_TYPED_PATTERN = /^\+?[0-9().\-\s]*$/;

export function identifierInputMode(value: string): "text" | "tel" {
  const compact = value.trim();
  if (!compact) return "text";
  if (PHONE_TYPED_PATTERN.test(compact) && (compact.startsWith("+") || /\d/.test(compact))) {
    return "tel";
  }
  return "text";
}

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
