import { describe, expect, it } from "vitest";
import { bookslotTranslations } from "./bookslotTranslations";

describe("bookslotTranslations account and security", () => {
  it("exposes English account and MFA copy", () => {
    const t = bookslotTranslations("en");
    expect(t.account.userInformation).toBe("User information");
    expect(t.account.firstName).toBe("First name");
    expect(t.account.lastName).toBe("Last name");
    expect(t.account.emailAddress).toBe("Email");
    expect(t.account.phoneNumber).toBe("Phone");
    expect(t.security.title).toBe("Security");
    expect(t.security.enableTotp).toMatch(/TOTP|authenticator/i);
    expect(t.security.enabled).toBe("on");
    expect(t.security.disabled).toBe("off");
  });

  it("does not leave MFA copy in Czech for English", () => {
    const t = bookslotTranslations("en");
    expect(t.security.title).not.toMatch(/Zabezpečení/);
    expect(t.security.loading).not.toMatch(/Načítání/);
    expect(t.security.startSetup).not.toMatch(/Spustit/);
  });

  it("keeps Ukrainian account labels", () => {
    const t = bookslotTranslations("uk");
    expect(t.account.userInformation).toMatch(/інформ/i);
    expect(t.security.title).toMatch(/безпек/i);
  });
});
