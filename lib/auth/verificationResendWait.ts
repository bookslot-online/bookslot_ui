export function formatVerificationResendWait(template: string, seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(1, Math.ceil(seconds)) : 1;
  return template.replaceAll("{seconds}", String(safeSeconds));
}

export function retryAfterSecondsFromUnknown(error: unknown): number | undefined {
  if (!error || typeof error !== "object" || !("retryAfterSeconds" in error)) {
    return undefined;
  }
  const value = (error as { retryAfterSeconds?: unknown }).retryAfterSeconds;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }
  return Math.max(1, Math.ceil(value));
}
