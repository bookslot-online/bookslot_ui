import { describe, expect, it } from "vitest";
import {
  canLeaveRegisterFormForVerification,
  canSubmitRegisterWithoutVerification,
  registerEmailFieldError,
} from "./registerFieldErrors";

const copy = {
  emailTaken: "email-taken",
  invalidEmail: "bad-email",
};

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
  it("allows a valid email without waiting on availability", () => {
    expect(
      canSubmitRegisterWithoutVerification({
        email: "oksana@studio.com",
        emailAvailable: null,
        checkingEmail: false,
        copy,
      }),
    ).toBe(true);
  });

  it("waits while email availability is in flight", () => {
    expect(
      canSubmitRegisterWithoutVerification({
        email: "oksana@studio.com",
        emailAvailable: null,
        checkingEmail: true,
        copy,
      }),
    ).toBe(false);
  });

  it("blocks a taken email", () => {
    expect(
      canSubmitRegisterWithoutVerification({
        email: "oksana@studio.com",
        emailAvailable: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(false);
  });
});

describe("canLeaveRegisterFormForVerification", () => {
  it("stays on create-account until email uniqueness is known and free", () => {
    expect(
      canLeaveRegisterFormForVerification({
        email: "a@b.com",
        emailAvailable: false,
        checkingEmail: false,
        copy,
      }),
    ).toBe(false);
    expect(
      canLeaveRegisterFormForVerification({
        email: "a@b.com",
        emailAvailable: true,
        checkingEmail: true,
        copy,
      }),
    ).toBe(false);
    expect(
      canLeaveRegisterFormForVerification({
        email: "a@b.com",
        emailAvailable: true,
        checkingEmail: false,
        copy,
      }),
    ).toBe(true);
  });
});
