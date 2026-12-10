import { ApiRequestError } from "@/lib/api";
import { authLockMessage, classifiedAuthErrorFromUnknown } from "@/lib/auth/authHttpError";

export function intakeError(
  err: unknown,
  rateLimited: string,
  required: string,
  generic: string,
): string {
  const classified = classifiedAuthErrorFromUnknown(err);
  if (classified.kind === "lock") {
    return authLockMessage(rateLimited, classified.retryAfterSeconds);
  }
  if (err instanceof ApiRequestError) {
    if (err.status === 429 || err.message === "rate_limited" || err.errorCode === "rate_limited") {
      return authLockMessage(rateLimited, err.retryAfterSeconds ?? 1);
    }
    if (err.status === 400) return required;
  }
  return generic;
}
