import { describe, expect, it } from "vitest";
import { accountEmailFieldError, accountPhoneFieldError } from "./accountContactFieldErrors";

const copy = {
  phoneInvalidFormat: "bad-phone",
  phoneUnchanged: "same-phone",
  invalidEmail: "bad-email",
  emailUnchanged: "same-email",
};

describe("accountPhoneFieldError", () => {
  it("returns null for empty input", () => {
    expect(accountPhoneFieldError("", "+420731484878", copy)).toBeNull();
  });

  it("returns format error for invalid characters while typing", () => {
    expect(accountPhoneFieldError("фцфцвфцвфцвф", "+420731484878", copy)).toBe(copy.phoneInvalidFormat);
  });

  it("allows incomplete international prefixes while typing", () => {
    expect(accountPhoneFieldError("+380", "+420731484878", copy)).toBeNull();
    expect(accountPhoneFieldError("380", "+420731484878", copy)).toBeNull();
  });

  it("flags incomplete numbers after commit", () => {
    expect(accountPhoneFieldError("+380", "+420731484878", copy, { commit: true })).toBe(copy.phoneInvalidFormat);
  });

  it("returns unchanged when normalized numbers match", () => {
    expect(accountPhoneFieldError("+420731484878", "+420731484878", copy)).toBe(copy.phoneUnchanged);
    expect(accountPhoneFieldError("420731484878", "+420731484878", copy)).toBe(copy.phoneUnchanged);
  });

  it("returns null when number differs from current", () => {
    expect(accountPhoneFieldError("+420111222333", "+420731484878", copy)).toBeNull();
  });

  it("skips unchanged check when there is no current phone", () => {
    expect(accountPhoneFieldError("+420731484878", "", copy)).toBeNull();
  });
});

describe("accountEmailFieldError", () => {
  it("returns unchanged when email matches current", () => {
    expect(accountEmailFieldError("a@b.com", "A@B.com", copy)).toBe(copy.emailUnchanged);
  });

  it("returns null when email differs", () => {
    expect(accountEmailFieldError("other@b.com", "a@b.com", copy)).toBeNull();
  });
});