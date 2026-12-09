import { isValidEmailAddress } from "@/lib/email/emailVerificationApi";

export type RegisterAvailabilityCopy = {
  emailTaken: string;
  invalidEmail: string;
};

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
  email: string;
  emailAvailable: boolean | null;
  checkingEmail: boolean;
  copy: RegisterAvailabilityCopy;
}): boolean {
  if (opts.checkingEmail) return false;
  return registerEmailFieldError(opts.email, opts.emailAvailable, opts.copy) === null;
}

export function canLeaveRegisterFormForVerification(opts: {
  email: string;
  emailAvailable: boolean | null;
  checkingEmail: boolean;
  copy: RegisterAvailabilityCopy;
}): boolean {
  if (opts.checkingEmail) return false;
  return registerEmailFieldError(opts.email, opts.emailAvailable, opts.copy) === null;
}
