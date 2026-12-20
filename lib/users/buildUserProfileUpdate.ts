import { requiresEmailChangeStepUp } from "@/lib/auth/jwtRoles";
import type { PhoneVerificationPurpose } from "@/lib/phone/phoneVerificationApi";
import type { UserMeUpdateBody } from "@/lib/users/meApi";

export type UserProfileUpdateInput = {
  firstName: string;
  lastName: string;
  savedEmail: string;
  email: string;
  emailVerificationToken?: string;
  savedPhone: string;
  phone: string;
  phoneVerificationToken?: string;
  roles?: string[] | null;
  currentPassword?: string;
  mfaCode?: string;
};

export type UserProfileUpdatePayload = UserMeUpdateBody & {
  firstName: string;
  lastName: string;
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
    if (requiresEmailChangeStepUp(input.roles)) {
      const currentPassword = input.currentPassword?.trim();
      const mfaCode = input.mfaCode?.trim();
      if (currentPassword) payload.currentPassword = currentPassword;
      if (mfaCode) payload.mfaCode = mfaCode;
    }
  }

  const nextPhone = normalizeContact(input.phone);
  const savedPhone = normalizeContact(input.savedPhone);
  if (nextPhone && nextPhone !== savedPhone && input.phoneVerificationToken) {
    payload.phone = nextPhone;
    payload.phoneVerificationToken = input.phoneVerificationToken;
  }

  return payload;
}
