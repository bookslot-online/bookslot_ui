import { describe, expect, it } from "vitest";
import { mapPatronAdminError } from "./mapPatronAdminError";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";

describe("mapPatronAdminError", () => {
  it("maps duplicate phone to a client-facing message", () => {
    const en = bookslotTranslations("en").admin;
    const uk = bookslotTranslations("uk").admin;
    expect(mapPatronAdminError("patron_exists", en)).toBe(en.patronExists);
    expect(mapPatronAdminError('{"message":"patron_exists"}', en)).toBe(en.patronExists);
    expect(mapPatronAdminError("patron_exists", uk)).toBe(uk.patronExists);
  });

  it("maps staff_consent_required to client consent copy", () => {
    const en = bookslotTranslations("en").admin;
    expect(mapPatronAdminError("staff_consent_required", en)).toBe(
      "I have this person’s permission to save their details.",
    );
    expect(mapPatronAdminError('{"message":"staff_consent_required"}', en)).toBe(
      "I have this person’s permission to save their details.",
    );
  });

  it("keeps unrelated errors", () => {
    const en = bookslotTranslations("en").admin;
    expect(mapPatronAdminError("phone_required", en)).toBe("phone_required");
  });
});
