import { ApiRequestError } from "@/lib/api";

export function intakeError(
  err: unknown,
  rateLimited: string,
  required: string,
  generic: string,
): string {
  if (err instanceof ApiRequestError) {
    if (err.status === 429 || err.message === "rate_limited" || err.errorCode === "rate_limited") {
      return rateLimited;
    }
    if (err.status === 400) return required;
  }
  return generic;
}
