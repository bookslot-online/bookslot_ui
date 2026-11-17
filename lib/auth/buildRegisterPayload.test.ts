import { describe, expect, it } from "vitest";
import { buildRegisterPayload } from "./buildRegisterPayload";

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
    });
    expect(payload).toHaveProperty("emailVerificationToken", "email-tok");
    expect(payload).toHaveProperty("phoneVerificationToken", "phone-tok");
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
});
