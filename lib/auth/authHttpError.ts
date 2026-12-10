const LOCK_ERROR_CODES = new Set([
  "AUTH_LOGIN_LOCKED",
  "AUTH_RATE_LIMITED",
  "RATE_LIMITED",
  "PHONE_SEND_RATE_LIMIT",
  "MFA_CREDENTIAL_LOCKED",
  "EMAIL_SEND_RATE_LIMIT",
  "RESEND_COOLDOWN",
  "login_locked",
]);

export type AuthHttpErrorBody = {
  errorCode?: unknown;
  error?: unknown;
  retryAfterSeconds?: unknown;
  activeSessions?: unknown;
};

export type ClassifiedAuthHttpError =
  | { kind: "lock"; errorCode: string; retryAfterSeconds: number }
  | { kind: "other" };

export function parseRetryAfterSeconds(
  bodyValue: unknown,
  header?: string | null,
): number | undefined {
  if (typeof bodyValue === "number" && Number.isFinite(bodyValue)) {
    return Math.max(1, Math.ceil(bodyValue));
  }
  if (typeof bodyValue === "string" && bodyValue.trim()) {
    const parsed = Number(bodyValue);
    if (Number.isFinite(parsed)) {
      return Math.max(1, Math.ceil(parsed));
    }
  }
  if (header && header.trim()) {
    const parsed = Number(header.trim());
    if (Number.isFinite(parsed)) {
      return Math.max(1, Math.ceil(parsed));
    }
  }
  return undefined;
}

export function formatLockCountdown(seconds: number): string {
  const safe = Math.max(0, Math.ceil(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function authLockMessage(template: string, seconds: number): string {
  return template.replaceAll("{time}", formatLockCountdown(seconds));
}

export function classifyAuthHttpError(
  status: number,
  body: AuthHttpErrorBody | null | undefined,
  retryAfterHeader?: string | null,
): ClassifiedAuthHttpError {
  if (body && Array.isArray(body.activeSessions)) {
    return { kind: "other" };
  }
  const errorCode =
    typeof body?.errorCode === "string" && body.errorCode.trim()
      ? body.errorCode.trim()
      : typeof body?.error === "string" && body.error.trim()
        ? body.error.trim()
        : undefined;
  const retryAfter = parseRetryAfterSeconds(body?.retryAfterSeconds, retryAfterHeader);
  if (errorCode && LOCK_ERROR_CODES.has(errorCode)) {
    return { kind: "lock", errorCode, retryAfterSeconds: retryAfter ?? 1 };
  }
  if (status === 429 && retryAfter != null && !body?.activeSessions) {
    return { kind: "lock", errorCode: "AUTH_RATE_LIMITED", retryAfterSeconds: retryAfter };
  }
  return { kind: "other" };
}

export function classifiedAuthErrorFromUnknown(error: unknown): ClassifiedAuthHttpError {
  if (!error || typeof error !== "object") {
    return { kind: "other" };
  }
  const record = error as {
    status?: unknown;
    errorCode?: unknown;
    retryAfterSeconds?: unknown;
  };
  const status = typeof record.status === "number" ? record.status : 0;
  return classifyAuthHttpError(status, {
    errorCode: record.errorCode,
    retryAfterSeconds: record.retryAfterSeconds,
  });
}

export function lockMessageFromUnknown(error: unknown, template: string): string | undefined {
  const classified = classifiedAuthErrorFromUnknown(error);
  if (classified.kind !== "lock") return undefined;
  return authLockMessage(template, classified.retryAfterSeconds);
}
