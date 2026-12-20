import { describe, expect, it } from "vitest";
import { buildRegisterPayload, registerPhoneFieldsFromVerification } from "./buildRegisterPayload";
import { skippedPhoneVerificationResult } from "./skippedPhoneVerification";
import { isValidPhoneNumber, normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";
import { formatVerificationResendWait, retryAfterSecondsFromUnknown } from "./verificationResendWait";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";

describe("buildRegisterPayload", () => {
  it("includes email and phone verification tokens with register fields", () => {
    const payload = buildRegisterPayload({
      email: "  Maria@Studio.com ",
      password: "secret123",
      firstName: " Maria ",
      lastName: " Nails ",
      phone: "  +380501112233 ",
      emailVerificationToken: "email-tok",
      phoneVerificationToken: "phone-tok",
      termsAcceptedAt: "2026-12-09T12:00:00.000Z",
    });

    expect(payload).toEqual({
      login: "maria",
      email: "Maria@Studio.com",
      password: "secret123",
      firstName: "Maria",
      lastName: "Nails",
      phone: "+380501112233",
      emailVerificationToken: "email-tok",
      phoneVerificationToken: "phone-tok",
      termsAcceptedAt: "2026-12-09T12:00:00.000Z",
    });
  });

  it("attaches captchaToken when present", () => {
    const payload = buildRegisterPayload({
      email: "a@b.com",
      password: "secret123",
      firstName: "A",
      lastName: "",
      phone: "",
      emailVerificationToken: "e",
      phoneVerificationToken: "",
      captchaToken: "turnstile-register",
    });
    expect(payload.captchaToken).toBe("turnstile-register");
    expect(payload.emailVerificationToken).toBe("e");
  });

  it("omits blank phone and blank verification tokens", () => {
    const payload = buildRegisterPayload({
      email: "oksana@studio.com",
      password: "secret123",
      firstName: "Оксана Коваль",
      lastName: "",
      phone: "",
      emailVerificationToken: "",
      phoneVerificationToken: "",
    });
    expect(payload.phone).toBe("");
    expect(payload.emailVerificationToken).toBe("");
    expect(payload.phoneVerificationToken).toBe("");
    expect(payload.firstName).toBe("Оксана Коваль");
  });

  it("uses the verified phone from sequential codes when present", () => {
    const payload = buildRegisterPayload({
      email: "a@b.com",
      password: "secret123",
      firstName: "A",
      lastName: "B",
      phone: "+380501112233",
      verifiedPhone: "+380509998877",
      emailVerificationToken: "e",
      phoneVerificationToken: "p",
    });

    expect(payload.phone).toBe("+380509998877");
    expect(payload.emailVerificationToken).toBe("e");
    expect(payload.phoneVerificationToken).toBe("p");
  });

  it("skip vs verify: empty phone token never sends an unverified form number", () => {
    const skipped = skippedPhoneVerificationResult("email-tok");
    const skipFields = registerPhoneFieldsFromVerification(skipped);
    const skipPayload = buildRegisterPayload({
      email: "a@b.com",
      password: "secret123",
      firstName: "A",
      lastName: "",
      phone: "+380501112233",
      ...skipFields,
      emailVerificationToken: skipped.emailVerificationToken,
    });
    expect(skipPayload.phone).toBe("");
    expect(skipPayload.phoneVerificationToken).toBe("");
    expect(skipPayload.emailVerificationToken).toBe("email-tok");

    const verifiedFields = registerPhoneFieldsFromVerification({
      phone: "+380509998877",
      phoneVerificationToken: "phone-tok",
    });
    const verifyPayload = buildRegisterPayload({
      email: "a@b.com",
      password: "secret123",
      firstName: "A",
      lastName: "",
      ...verifiedFields,
      emailVerificationToken: "email-tok",
    });
    expect(verifyPayload.phone).toBe("+380509998877");
    expect(verifyPayload.phoneVerificationToken).toBe("phone-tok");
  });

  it("drops form phone when the phone verification token is blank", () => {
    const payload = buildRegisterPayload({
      email: "a@b.com",
      password: "secret123",
      firstName: "A",
      lastName: "",
      phone: "+380501112233",
      verifiedPhone: "+380501112233",
      emailVerificationToken: "email-tok",
      phoneVerificationToken: "",
    });
    expect(payload.phone).toBe("");
    expect(payload.phoneVerificationToken).toBe("");
  });
});

describe("register phone gate (same as Sequential)", () => {
  it("rejects local numbers Sequential would reject after prefixing +", () => {
    expect(isValidPhoneNumber("0501112233")).toBe(false);
    expect(normalizePhoneInput("0501112233")).toBe("+0501112233");
  });

  it("accepts international numbers the register payload will send", () => {
    expect(isValidPhoneNumber("+380501112233")).toBe(true);
    expect(isValidPhoneNumber("380 50 111 22 33")).toBe(true);
    const payload = buildRegisterPayload({
      email: "a@b.com",
      password: "secret123",
      firstName: "A",
      lastName: "B",
      phone: "380 50 111 22 33",
      verifiedPhone: "+380501112233",
      emailVerificationToken: "email-tok",
      phoneVerificationToken: "phone-tok",
    });
    expect(payload.phone).toBe("+380501112233");
    expect(payload.emailVerificationToken).toBe("email-tok");
    expect(payload.phoneVerificationToken).toBe("phone-tok");
  });
});

describe("OTP resend cooldown copy", () => {
  it("replaces {seconds} from retryAfterSeconds", () => {
    const wait = onboardingStrings("en").phoneVerificationResendInlineWait;
    expect(wait).toContain("{seconds}");
    expect(formatVerificationResendWait(wait, 42)).toBe("Resend in 42s");
    expect(formatVerificationResendWait(wait, 42)).not.toContain("{seconds}");
    expect(retryAfterSecondsFromUnknown({ retryAfterSeconds: 7.2 })).toBe(8);
  });
});
