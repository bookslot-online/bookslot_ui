import { isValidPhoneNumber, normalizePhoneInput } from "./phoneVerificationApi";

export function telHref(phone: string): string | null {
  const e164 = normalizePhoneInput(phone);
  if (!isValidPhoneNumber(e164)) return null;
  return `tel:${e164}`;
}

export function formatPhoneForDisplay(phone: string): string {
  const e164 = normalizePhoneInput(phone);
  const digits = e164.replace(/\D/g, "");
  if (!digits) return phone.trim();
  if (digits.startsWith("420") && digits.length === 12) {
    return `+420 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  const grouped = digits.replace(/(\d)(?=(\d{3})+$)/g, "$1 ");
  return `+${grouped}`;
}
