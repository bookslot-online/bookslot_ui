import { describe, expect, it } from "vitest";
import {
  canLeaveRegisterFormForVerification,
  canSubmitRegisterWithoutVerification,
  registerEmailFieldError,
  registerPhoneFieldError,
} from "./registerFieldErrors";

const copy = {
  phoneInvalidFormat: "bad-phone",
  phoneVerificationPhoneTaken: "phone-taken",
  emailTaken: "email-taken",
  invalidEmail: "bad-email",
};

describe("registerPhoneFieldError", () => {
  it("rejects invalid format before availability", () => {
    expect(registerPhoneFieldError("4124jawlfnawf", false, copy)).toBe("bad-phone");
    expect(registerPhoneFieldError("0501112233", null, copy)).toBe("bad-phone");
    expect(registerPhoneFieldError("", false, copy)).toBeNull();
  });

  it("shows taken on the register form when the number is already used", () => {
    expect(registerPhoneFieldError("+420731484878", false, copy)).toBe("phone-taken");
  });

  it("allows a valid unused number", () => {
    expect(registerPhoneFieldError("+420731484878", true, copy)).toBeNull();
    expect(registerPhoneFieldError("+420731484878", null, copy)).toBeNull();
  });
});

describe("registerEmailFieldError", () => {
  it("rejects invalid format before availability", () => {
    expect(registerEmailFieldError("not-an-email", false, copy)).toBe("bad-email");
    expect(registerEmailFieldError("", false, copy)).toBeNull();
  });

  it("shows taken on the register form when the email is already used", () => {
    expect(registerEmailFieldError("owner@velvetnails.demo", false, copy)).toBe("email-taken");
  });

  it("allows a valid unused email", () => {
    expect(registerEmailFieldError("new@studio.com", true, copy)).toBeNull();
    expect(registerEmailFieldError("new@studio.com", null, copy)).toBeNull();
  });
});

describe("canSubmitRegisterWithoutVerification", () => {
  it("allows empty phone and a valid email without waiting on phone availability", () => {
    expect(
      canSubmitRegisterWithoutVerification({
        phone: "",
        email: "oksana@studio.com",
        phoneAvailable: null,
        emailAvailable: null,
        checkingPhone: true,
        checkingEmail: false,
        copy,
      }),
    ).toBe(true);
  });

  it("treats blank phone as the register path (no SMS uniqueness gate)", () => {
    expect(
      canSubmitRegisterWithoutVerification({
        phone: "   ",
        email: "oksana@studio.com",
        phoneAvailable: false,
        emailAvailable: true,
        checkingPhone: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(true);
  });

  it("still waits on phone availability when a phone is filled", () => {
    expect(
      canSubmitRegisterWithoutVerification({
        phone: "+420731484878",
        email: "oksana@studio.com",
        phoneAvailable: null,
        emailAvailable: true,
        checkingPhone: true,
        checkingEmail: false,
        copy,
      }),
    ).toBe(false);
    expect(
      canSubmitRegisterWithoutVerification({
        phone: "+420731484878",
        email: "oksana@studio.com",
        phoneAvailable: false,
        emailAvailable: true,
        checkingPhone: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(false);
  });
});

describe("canLeaveRegisterFormForVerification", () => {
  it("stays on create-account until phone uniqueness is known and free", () => {
    expect(
      canLeaveRegisterFormForVerification({
        phone: "+420731484878",
        email: "a@b.com",
        phoneAvailable: false,
        emailAvailable: true,
        checkingPhone: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(false);
    expect(
      canLeaveRegisterFormForVerification({
        phone: "+420731484878",
        email: "a@b.com",
        phoneAvailable: true,
        emailAvailable: true,
        checkingPhone: true,
        checkingEmail: false,
        copy,
      }),
    ).toBe(false);
    expect(
      canLeaveRegisterFormForVerification({
        phone: "+420731484878",
        email: "a@b.com",
        phoneAvailable: true,
        emailAvailable: false,
        checkingPhone: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(false);
    expect(
      canLeaveRegisterFormForVerification({
        phone: "+420731484878",
        email: "a@b.com",
        phoneAvailable: true,
        emailAvailable: true,
        checkingPhone: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(true);
  });

  it("allows leaving for email verification when phone is blank", () => {
    expect(
      canLeaveRegisterFormForVerification({
        phone: "",
        email: "a@b.com",
        phoneAvailable: null,
        emailAvailable: true,
        checkingPhone: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(true);
  });
});
