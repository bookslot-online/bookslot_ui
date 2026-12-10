import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api";
import {
  authLockMessage,
  classifiedAuthErrorFromUnknown,
  classifyAuthHttpError,
  formatLockCountdown,
  parseRetryAfterSeconds,
} from "./authHttpError";

describe("classifyAuthHttpError", () => {
  it("treats AUTH_LOGIN_LOCKED as a lock, not invalid credentials", () => {
    expect(
      classifyAuthHttpError(429, {
        errorCode: "AUTH_LOGIN_LOCKED",
        message: "Too many login attempts. Try again later.",
        retryAfterSeconds: 899,
      }),
    ).toEqual({
      kind: "lock",
      errorCode: "AUTH_LOGIN_LOCKED",
      retryAfterSeconds: 899,
    });
  });

  it("treats AUTH_RATE_LIMITED and MFA_CREDENTIAL_LOCKED as locks", () => {
    expect(classifyAuthHttpError(429, { errorCode: "AUTH_RATE_LIMITED", retryAfterSeconds: 40 }).kind).toBe("lock");
    expect(classifyAuthHttpError(429, { errorCode: "MFA_CREDENTIAL_LOCKED", retryAfterSeconds: 12 }).kind).toBe(
      "lock",
    );
  });

  it("does not treat session-limit 429 as a lock", () => {
    expect(
      classifyAuthHttpError(429, {
        error: "SESSION_LIMIT",
        message: "Too many sessions",
        activeSessions: [{ deviceId: "a" }],
        maxSessions: 1,
      }),
    ).toEqual({ kind: "other" });
  });

  it("reads Retry-After when the body omits retryAfterSeconds", () => {
    expect(classifyAuthHttpError(429, { errorCode: "AUTH_LOGIN_LOCKED" }, "120")).toMatchObject({
      kind: "lock",
      retryAfterSeconds: 120,
    });
  });

  it("treats RATE_LIMITED and PHONE_SEND_RATE_LIMIT as locks", () => {
    expect(classifyAuthHttpError(429, { errorCode: "RATE_LIMITED", retryAfterSeconds: 12 })).toMatchObject({
      kind: "lock",
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 12,
    });
    expect(classifyAuthHttpError(429, { errorCode: "PHONE_SEND_RATE_LIMIT", retryAfterSeconds: 40 }).kind).toBe("lock");
  });
});

describe("classifiedAuthErrorFromUnknown", () => {
  it("treats RATE_LIMITED 429 as a lock", () => {
    expect(
      classifiedAuthErrorFromUnknown({ status: 429, errorCode: "RATE_LIMITED", retryAfterSeconds: 8 }),
    ).toMatchObject({
      kind: "lock",
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 8,
    });
  });

  it("treats ApiRequestError 429 as a lock", () => {
    expect(
      classifiedAuthErrorFromUnknown(new ApiRequestError("too many", 429, "RATE_LIMITED", 8)),
    ).toMatchObject({
      kind: "lock",
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 8,
    });
  });
});

describe("authLockMessage", () => {
  it("fills {time} from remaining seconds instead of showing loginFailed", () => {
    expect(
      authLockMessage("Вхід тимчасово заблоковано. Спробуйте знову через {time}.", 899),
    ).toBe("Вхід тимчасово заблоковано. Спробуйте знову через 14:59.");
  });
});

describe("formatLockCountdown", () => {
  it("formats minutes and seconds as mm:ss", () => {
    expect(formatLockCountdown(899)).toBe("14:59");
    expect(formatLockCountdown(5)).toBe("00:05");
  });
});

describe("parseRetryAfterSeconds", () => {
  it("ceils fractional body values and ignores junk headers", () => {
    expect(parseRetryAfterSeconds(7.2, null)).toBe(8);
    expect(parseRetryAfterSeconds(undefined, "not-a-number")).toBeUndefined();
  });
});
