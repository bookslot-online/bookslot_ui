import { isValidEmailAddress } from "@/lib/email/emailVerificationApi";
import { isValidPhoneNumber } from "@/lib/phone/phoneVerificationApi";

export type RegisterAvailabilityCopy = {
  phoneInvalidFormat: string;
  phoneVerificationPhoneTaken: string;
  emailTaken: string;
  invalidEmail: string;
};

export function registerPhoneFieldError(
  phone: string,
  available: boolean | null,
  copy: RegisterAvailabilityCopy,
): string | null {
  if (!phone.trim()) return null;
  if (!isValidPhoneNumber(phone)) return copy.phoneInvalidFormat;
  if (available === false) return copy.phoneVerificationPhoneTaken;
  return null;
}

export function registerEmailFieldError(
  email: string,
  available: boolean | null,
  copy: RegisterAvailabilityCopy,
): string | null {
  if (!email.trim()) return null;
  if (!isValidEmailAddress(email)) return copy.invalidEmail;
  if (available === false) return copy.emailTaken;
  return null;
}

export function canSubmitRegisterWithoutVerification(opts: {
  phone: string;
  email: string;
  phoneAvailable: boolean | null;
  emailAvailable: boolean | null;
  checkingPhone: boolean;
  checkingEmail: boolean;
  copy: RegisterAvailabilityCopy;
}): boolean {
  if (opts.checkingEmail) return false;
  if (registerEmailFieldError(opts.email, opts.emailAvailable, opts.copy) !== null) return false;
  if (!opts.phone.trim()) return true;
  if (opts.checkingPhone) return false;
  return registerPhoneFieldError(opts.phone, opts.phoneAvailable, opts.copy) === null;
}

export function canLeaveRegisterFormForVerification(opts: {
  phone: string;
  email: string;
  phoneAvailable: boolean | null;
  emailAvailable: boolean | null;
  checkingPhone: boolean;
  checkingEmail: boolean;
  copy: RegisterAvailabilityCopy;
}): boolean {
  if (opts.checkingPhone || opts.checkingEmail) return false;
  return (
    registerPhoneFieldError(opts.phone, opts.phoneAvailable, opts.copy) === null &&
    registerEmailFieldError(opts.email, opts.emailAvailable, opts.copy) === null
  );
}
