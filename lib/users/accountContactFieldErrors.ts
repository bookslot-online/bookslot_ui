import { isValidEmailAddress } from "@/lib/email/emailVerificationApi";
import { isValidPhoneNumber, normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";

export type AccountContactFieldCopy = {
  phoneInvalidFormat: string;
  phoneUnchanged: string;
  invalidEmail: string;
  emailUnchanged: string;
};

export type AccountContactFieldOptions = {
  /** When true, incomplete but plausible numbers surface a format error (blur / send). */
  commit?: boolean;
};

const PHONE_TYPING_CHARS = /^[\d\s()+-]*$/;

/** Letters or other symbols that can never be part of E.164. */
export function hasDisallowedPhoneCharacters(phone: string): boolean {
  const trimmed = phone.trim();
  return trimmed.length > 0 && !PHONE_TYPING_CHARS.test(trimmed);
}

/** User may still be typing a valid international number (e.g. +380). */
export function isPlausibleIncompletePhone(normalized: string): boolean {
  if (normalized === "" || normalized === "+") return true;
  return /^\+[1-9]\d{0,14}$/.test(normalized);
}

export function accountPhoneFieldError(
  phone: string,
  currentPhone: string | undefined,
  copy: AccountContactFieldCopy,
  options?: AccountContactFieldOptions,
): string | null {
  const commit = options?.commit ?? false;
  if (!phone.trim()) return null;
  if (hasDisallowedPhoneCharacters(phone)) return copy.phoneInvalidFormat;

  const normalized = normalizePhoneInput(phone);
  if (isValidPhoneNumber(phone)) {
    if (currentPhone?.trim()) {
      const current = normalizePhoneInput(currentPhone);
      if (normalized === current) return copy.phoneUnchanged;
    }
    return null;
  }

  if (!commit && isPlausibleIncompletePhone(normalized)) return null;
  return copy.phoneInvalidFormat;
}

export function accountEmailFieldError(
  email: string,
  currentEmail: string | undefined,
  copy: AccountContactFieldCopy,
): string | null {
  const trimmed = email.trim();
  if (!trimmed) return null;
  const normalized = trimmed.toLowerCase();
  if (!isValidEmailAddress(normalized)) return copy.invalidEmail;
  const current = currentEmail?.trim().toLowerCase();
  if (current && normalized === current) return copy.emailUnchanged;
  return null;
}