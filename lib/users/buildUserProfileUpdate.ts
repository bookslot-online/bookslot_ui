import type { PhoneVerificationPurpose } from "@/lib/phone/phoneVerificationApi";

export type UserProfileUpdateInput = {
  firstName: string;
  lastName: string;
  savedEmail: string;
  email: string;
  emailVerificationToken?: string;
  savedPhone: string;
  phone: string;
  phoneVerificationToken?: string;
};

export type UserProfileUpdatePayload = {
  firstName: string;
  lastName: string;
  email?: string;
  emailVerificationToken?: string;
  phone?: string;
  phoneVerificationToken?: string;
};

function normalizeContact(value: string): string {
  return value.trim();
}

export function phoneChangePurpose(savedPhone: string): PhoneVerificationPurpose {
  return normalizeContact(savedPhone) ? "CHANGE_PHONE" : "OAUTH_ONBOARDING";
}

export function buildUserProfileUpdate(input: UserProfileUpdateInput): UserProfileUpdatePayload {
  const payload: UserProfileUpdatePayload = {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
  };

  const nextEmail = normalizeContact(input.email).toLowerCase();
  const savedEmail = normalizeContact(input.savedEmail).toLowerCase();
  if (nextEmail && nextEmail !== savedEmail && input.emailVerificationToken) {
    payload.email = nextEmail;
    payload.emailVerificationToken = input.emailVerificationToken;
  }

  const nextPhone = normalizeContact(input.phone);
  const savedPhone = normalizeContact(input.savedPhone);
  if (nextPhone && nextPhone !== savedPhone && input.phoneVerificationToken) {
    payload.phone = nextPhone;
    payload.phoneVerificationToken = input.phoneVerificationToken;
  }

  return payload;
}
