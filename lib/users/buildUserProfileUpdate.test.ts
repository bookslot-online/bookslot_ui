import { describe, expect, it } from "vitest";
import { buildUserProfileUpdate, phoneChangePurpose } from "./buildUserProfileUpdate";

describe("buildUserProfileUpdate", () => {
  it("sends first and last name without contact fields when they are unchanged", () => {
    expect(
      buildUserProfileUpdate({
        firstName: "Maria",
        lastName: "Nails",
        savedEmail: "maria@studio.com",
        email: "maria@studio.com",
        savedPhone: "+380501112233",
        phone: "+380501112233",
      }),
    ).toEqual({
      firstName: "Maria",
      lastName: "Nails",
    });
  });

  it("includes email and verification token only when email changed", () => {
    expect(
      buildUserProfileUpdate({
        firstName: "Maria",
        lastName: "Nails",
        savedEmail: "old@studio.com",
        email: "new@studio.com",
        emailVerificationToken: "email-tok",
        savedPhone: "+380501112233",
        phone: "+380501112233",
      }),
    ).toEqual({
      firstName: "Maria",
      lastName: "Nails",
      email: "new@studio.com",
      emailVerificationToken: "email-tok",
    });
  });

  it("includes phone and verification token only when phone changed", () => {
    expect(
      buildUserProfileUpdate({
        firstName: "Maria",
        lastName: "Nails",
        savedEmail: "maria@studio.com",
        email: "maria@studio.com",
        savedPhone: "+380501112233",
        phone: "+380509998877",
        phoneVerificationToken: "phone-tok",
      }),
    ).toEqual({
      firstName: "Maria",
      lastName: "Nails",
      phone: "+380509998877",
      phoneVerificationToken: "phone-tok",
    });
  });

  it("trims names", () => {
    const payload = buildUserProfileUpdate({
      firstName: " Maria ",
      lastName: " Nails ",
      savedEmail: "",
      email: "",
      savedPhone: "",
      phone: "",
    });
    expect(payload.firstName).toBe("Maria");
    expect(payload.lastName).toBe("Nails");
  });
});

describe("phoneChangePurpose", () => {
  it("uses CHANGE_PHONE when a verified number is already saved", () => {
    expect(phoneChangePurpose("+380501112233")).toBe("CHANGE_PHONE");
  });

  it("uses OAUTH_ONBOARDING when no phone is saved", () => {
    expect(phoneChangePurpose("")).toBe("OAUTH_ONBOARDING");
    expect(phoneChangePurpose("   ")).toBe("OAUTH_ONBOARDING");
  });
});
