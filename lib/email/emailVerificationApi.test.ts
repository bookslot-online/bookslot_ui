import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { checkEmailAvailability, sendEmailVerificationCode } from "./emailVerificationApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("checkEmailAvailability", () => {
  it("throws ApiRequestError with retryAfter on 429 instead of treating email as available", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ errorCode: "RATE_LIMITED", retryAfterSeconds: 15 }), {
          status: 429,
          headers: { "Retry-After": "20" },
        }),
      ),
    );
    await expect(checkEmailAvailability("user@example.com")).rejects.toMatchObject({
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 15,
    });
    await expect(checkEmailAvailability("user@example.com")).rejects.toBeInstanceOf(ApiRequestError);
  });

  it("throws ApiRequestError on 500 instead of treating email as available", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ message: "internal" }), {
          status: 500,
          statusText: "Internal Server Error",
        }),
      ),
    );
    await expect(checkEmailAvailability("user@example.com")).rejects.toBeInstanceOf(ApiRequestError);
    await expect(checkEmailAvailability("user@example.com")).rejects.toMatchObject({
      status: 500,
    });
  });

  it("returns false when 200 body has emailAvailable false", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ emailAvailable: false }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    await expect(checkEmailAvailability("user@example.com")).resolves.toBe(false);
  });
});

describe("sendEmailVerificationCode", () => {
  it("uses cookie credentials and CSRF instead of Authorization", async () => {
    const fetchFn = vi.fn(
      async () =>
        new Response(JSON.stringify({ challengeId: "c1", expiresAt: "", resendAvailableAt: "", resendCooldownSeconds: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchFn);
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=csrf-plain" });
    await sendEmailVerificationCode("user@example.com", "CHANGE_EMAIL", "uk", "leftover-jwt");
    expect(fetchFn.mock.calls[0]?.[1]).toMatchObject({ credentials: "include", method: "POST" });
    const headers = fetchFn.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
    expect(headers["X-XSRF-TOKEN"]).toBe("csrf-plain");
  });

  it("attaches captchaToken for anonymous OTP send", async () => {
    const fetchFn = vi.fn(
      async () =>
        new Response(JSON.stringify({ challengeId: "c1", expiresAt: "", resendAvailableAt: "", resendCooldownSeconds: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchFn);
    vi.stubGlobal("document", { cookie: "XSRF-TOKEN=csrf-plain" });
    await sendEmailVerificationCode("user@example.com", "REGISTER", "uk", undefined, "turnstile-otp");
    const init = fetchFn.mock.calls[0]?.[1] as { body?: string };
    expect(JSON.parse(init.body ?? "{}")).toMatchObject({
      email: "user@example.com",
      purpose: "REGISTER",
      captchaToken: "turnstile-otp",
    });
  });

  it("parses Retry-After when the body omits retryAfterSeconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ errorCode: "EMAIL_SEND_RATE_LIMIT", message: "slow down" }), {
          status: 429,
          headers: { "Retry-After": "40" },
        }),
      ),
    );
    await expect(sendEmailVerificationCode("user@example.com", "REGISTER", "uk")).rejects.toMatchObject({
      status: 429,
      errorCode: "EMAIL_SEND_RATE_LIMIT",
      retryAfterSeconds: 40,
    });
  });
});
