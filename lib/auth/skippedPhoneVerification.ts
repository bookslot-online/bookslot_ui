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

export function isPhoneVerificationSkipLocked(pending: boolean, inFlight: boolean): boolean {
  return pending || inFlight;
}

export async function runSkippedPhoneVerification(options: {
  pending: boolean;
  inFlightRef: { current: boolean };
  emailToken: string;
  onComplete: (result: SkippedPhoneVerificationResult) => void | Promise<void>;
  begin: () => void;
  end: () => void;
}): Promise<boolean> {
  if (isPhoneVerificationSkipLocked(options.pending, options.inFlightRef.current)) {
    return false;
  }
  options.inFlightRef.current = true;
  options.begin();
  try {
    await Promise.resolve(
      options.onComplete(skippedPhoneVerificationResult(options.emailToken)),
    );
    return true;
  } finally {
    options.inFlightRef.current = false;
    options.end();
  }
}
