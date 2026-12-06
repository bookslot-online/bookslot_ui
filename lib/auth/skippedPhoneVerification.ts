export type SkippedPhoneVerificationResult = {
  emailVerificationToken: string;
  phoneVerificationToken: "";
  phone: "";
};

export function skippedPhoneVerificationResult(
  emailVerificationToken: string,
): SkippedPhoneVerificationResult {
  return {
    emailVerificationToken,
    phoneVerificationToken: "",
    phone: "",
  };
}
