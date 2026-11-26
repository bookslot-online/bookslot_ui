import { isValidEmailAddress, normalizeEmailInput } from "@/lib/email/emailVerificationApi";
import { isValidPhoneNumber, normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";

export type LoginRequestBody = { email: string; password: string } | { phone: string; password: string };

export function loginRequestBody(identifier: string, password: string): LoginRequestBody | null {
  const trimmed = identifier.trim();
  if (isValidEmailAddress(trimmed)) {
    return { email: normalizeEmailInput(trimmed), password };
  }
  if (isValidPhoneNumber(trimmed)) {
    return { phone: normalizePhoneInput(trimmed), password };
  }
  return null;
}
