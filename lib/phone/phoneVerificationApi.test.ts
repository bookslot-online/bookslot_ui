import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/lib/api";
import {
  checkPhoneAvailability,
  isValidPhoneNumber,
  normalizePhoneInput,
  sendPhoneVerificationCode,
} from "./phoneVerificationApi";

describe("normalizePhoneInput Czech numbers", () => {
  it("keeps +420 mobile E.164", () => {
    expect(normalizePhoneInput("+420723140416")).toBe("+420723140416");
    expect(normalizePhoneInput("+420 723 140 416")).toBe("+420723140416");
    expect(normalizePhoneInput("420723140416")).toBe("+420723140416");
  });

  it("treats national Czech mobile as +420", () => {
    expect(normalizePhoneInput("723140416")).toBe("+420723140416");
    expect(normalizePhoneInput("723 140 416")).toBe("+420723140416");
    expect(normalizePhoneInput("0723140416")).toBe("+420723140416");
    expect(normalizePhoneInput("+723140416")).toBe("+420723140416");
  });

  it("leaves other country numbers as E.164", () => {
    expect(normalizePhoneInput("+380501112233")).toBe("+380501112233");
    expect(normalizePhoneInput("380 50 111 22 33")).toBe("+380501112233");
  });
});

describe("isValidPhoneNumber", () => {
  it("accepts both Czech writings of the same mobile", () => {
    expect(isValidPhoneNumber("+723140416")).toBe(true);
    expect(isValidPhoneNumber("+420723140416")).toBe(true);
    expect(isValidPhoneNumber("723140416")).toBe(true);
  });
});

describe("checkPhoneAvailability", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("throws ApiRequestError with retryAfter on 429 instead of treating phone as available", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ errorCode: "RATE_LIMITED", retryAfterSeconds: 15 }), {
            status: 429,
            headers: { "Retry-After": "20" },
          }),
      ),
    );
    await expect(checkPhoneAvailability("+420723140416")).rejects.toMatchObject({
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 15,
    });
    await expect(checkPhoneAvailability("+420723140416")).rejects.toBeInstanceOf(ApiRequestError);
  });
});

describe("sendPhoneVerificationCode", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parses Retry-After when the body omits retryAfterSeconds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ errorCode: "PHONE_SEND_RATE_LIMIT", message: "slow down" }), {
            status: 429,
            headers: { "Retry-After": "40" },
          }),
      ),
    );
    await expect(sendPhoneVerificationCode("+420723140416", "REGISTER", "uk")).rejects.toMatchObject({
      status: 429,
      errorCode: "PHONE_SEND_RATE_LIMIT",
      retryAfterSeconds: 40,
    });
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
    await sendPhoneVerificationCode("+420723140416", "REGISTER", "uk", undefined, "turnstile-otp");
    const init = fetchFn.mock.calls[0]?.[1] as { body?: string };
    expect(JSON.parse(init.body ?? "{}")).toMatchObject({
      phone: "+420723140416",
      purpose: "REGISTER",
      captchaToken: "turnstile-otp",
    });
  });
});
