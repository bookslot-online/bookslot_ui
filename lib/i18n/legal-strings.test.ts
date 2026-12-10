import { describe, expect, it } from "vitest";
import { legalStrings, salonFooterCopy } from "./legal-strings";
import { APP_LOCALES } from "./locales";

describe("legalStrings", () => {
  it("includes {time} in rate-limit copy for en, uk, and ru", () => {
    for (const locale of ["en", "uk", "ru"] as const) {
      expect(legalStrings(locale).formErrorRateLimited).toContain("{time}");
    }
  });

  it("names the optional cookie in plain language and offers a settings link label", () => {
    expect(legalStrings("en").cookieMapsLabel).toBe("Address suggestions");
    expect(legalStrings("uk").cookieMapsLabel).toBe("Підказки адреси");
    expect(legalStrings("en").cookieChangeChoices).toBe("Change cookie settings");
    expect(legalStrings("uk").cookieChangeChoices).toBe("Змінити налаштування cookie");
  });

  it("has an upload responsibility note", () => {
    expect(legalStrings("en").uploadResponsibilityNote).toBe(
      "Only upload photos you own or have a license to use. You are responsible for this site.",
    );
  });

  it("exposes required English legal headings and imprint", () => {
    const t = legalStrings("en");
    expect(t.privacyTitle).toMatch(/privacy/i);
    expect(t.termsTitle).toMatch(/terms/i);
    expect(t.refundTitle).toMatch(/refund/i);
    expect(t.cookiesTitle).toMatch(/cookie/i);
    expect(t.licensesTitle).toMatch(/license/i);
    expect(t.deleteRequestTitle).toMatch(/delet/i);
    expect(t.reportTitle).toMatch(/report/i);
    expect(t.imprintName).toBe("Denys Panasiuk · Bookslot · support@bookslot.online");
    expect(t.imprintAddress).toBe("Contact address: available on request at support@bookslot.online");
    expect(t.privacyBody.join(" ")).toMatch(/processor/i);
    expect(t.termsBody.join(" ")).toMatch(/publisher/i);
    expect(t.refundBody.join(" ")).toMatch(/14-day/i);
    expect(t.cookiesBody.join(" ")).toMatch(/not used/i);
  });

  it("has a complete catalog for every app locale", () => {
    for (const locale of APP_LOCALES) {
      const t = legalStrings(locale);
      expect(t.privacyTitle.trim().length).toBeGreaterThan(3);
      expect(t.termsBody.length).toBeGreaterThan(3);
      expect(t.imprintName).toContain("Denys Panasiuk");
      expect(t.cookieNecessaryOnly.trim().length).toBeGreaterThan(2);
      expect(t.cookieAcceptOptional.trim().length).toBeGreaterThan(2);
      expect(t.cookieCustomize.trim().length).toBeGreaterThan(2);
      expect(t.cookieNotUsed.trim().length).toBeGreaterThan(2);
      expect(t.mapsDisabledHint.trim().length).toBeGreaterThan(8);
      expect(t.mapsDisabledHint, `${locale}.mapsDisabledHint`).not.toMatch(/\bMaps\b/);
      expect(t.cookieMapsLabel, `${locale}.cookieMapsLabel`).not.toMatch(/Places/i);
      expect(t.cookieChangeChoices.trim().length).toBeGreaterThan(4);
      expect(t.deleteRequestTitle.trim().length).toBeGreaterThan(3);
      expect(t.deleteRequestSubmit.trim().length).toBeGreaterThan(3);
      expect(t.reportTitle.trim().length).toBeGreaterThan(3);
      expect(t.reportKindCopyright.trim().length).toBeGreaterThan(2);
      expect(t.reportKindPersonalData.trim().length).toBeGreaterThan(2);
      expect(t.reportKindIllegal.trim().length).toBeGreaterThan(2);
      expect(t.reportKindOther.trim().length).toBeGreaterThan(2);
      expect(t.salonOperatorLine).toContain("{name}");
    }
  });

  it("covers product-truth English source for each policy", () => {
    const t = legalStrings("en");
    const privacy = t.privacyBody.join(" ");
    expect(privacy).toMatch(/Denys Panasiuk/);
    expect(privacy).toMatch(/name, email, phone, and password/i);
    expect(privacy).toMatch(/processor/i);
    expect(privacy).toMatch(/controller/i);
    expect(privacy).toMatch(/analytics pixels/i);
    expect(privacy).toMatch(/Maps/);
    expect(privacy).toMatch(/web push/i);
    expect(privacy).toMatch(/Stripe/);
    expect(privacy).toMatch(/\/privacy\/delete-request/);
    expect(privacy).toMatch(/support@bookslot\.online/);
    expect(privacy).toMatch(/every country/i);
    expect(privacy).toMatch(/do not sell/i);
    expect(privacy).toMatch(/Recipients are hosting, email and SMS/);
    expect(privacy).toMatch(/Maps only if consented/);
    expect(privacy).toMatch(/Stripe when billing is live/);
    expect(privacy).toMatch(/salon deletes the client/);
    expect(privacy).toMatch(/owner account is purged/);

    const terms = t.termsBody.join(" ");
    expect(terms).toMatch(/publisher/i);
    expect(terms).toMatch(/photos, text, prices, claims/i);
    expect(terms).toMatch(/indemnif/i);
    expect(terms).toMatch(/pre-approve/i);
    expect(terms).toMatch(/unpublish/i);
    expect(terms).toMatch(/12 months/i);
    expect(terms).toMatch(/zero while unpaid/i);
    expect(terms).toMatch(/personal.?injury/i);
    expect(terms).toMatch(/fraud/i);

    const refund = t.refundBody.join(" ");
    expect(refund).toMatch(/no subscription charges today/i);
    expect(refund).toMatch(/email/i);
    expect(refund).toMatch(/14-day/i);
    expect(refund).toMatch(/first paid charge/i);
    expect(refund).toMatch(/cancel at period end/i);
    expect(refund).toMatch(/salon/i);

    const cookies = t.cookiesBody.join(" ");
    expect(cookies).toMatch(/\bat\b/);
    expect(cookies).toMatch(/app_locale/);
    expect(cookies).toMatch(/\btheme\b/);
    expect(cookies).toMatch(/bookslot_cookie_consent/);
    expect(cookies).toMatch(/`bookslot_cookie_consent` in localStorage is necessary/);
    expect(cookies).toMatch(/OAuth/);
    expect(cookies).toMatch(/Google Maps Places/);
    expect(cookies).toMatch(/not used/i);
    expect(cookies).toMatch(/web push/i);
    expect(cookies).toMatch(/not a cookie/i);

    const licenses = t.licensesBody.join(" ");
    expect(licenses).toMatch(/Plus Jakarta Sans/);
    expect(licenses).toMatch(/SIL Open Font License/);
    expect(licenses).toMatch(/next\/font/);
    expect(licenses).toMatch(/Lucide/);
    expect(licenses).toMatch(/\bISC\b/);
    expect(licenses).toMatch(/public\/brand\//);
    expect(licenses).toMatch(/original Bookslot/);
    expect(licenses).toMatch(/salon/i);

    expect(t.effectiveDate).toBe("2026-12-09");
    expect(t.privacyTitle).toBe("Privacy policy");
    expect(t.termsTitle).toBe("Terms of use");
    expect(t.refundTitle).toBe("Refund policy");
    expect(t.cookiesTitle).toBe("Cookie policy");
    expect(t.licensesTitle).toBe("Licenses");
  });

  it("translates every locale instead of leaving English leftovers", () => {
    const en = legalStrings("en");
    for (const locale of APP_LOCALES) {
      if (locale === "en") continue;
      const t = legalStrings(locale);
      expect(t.privacyTitle, `${locale}.privacyTitle`).not.toBe(en.privacyTitle);
      expect(t.termsTitle, `${locale}.termsTitle`).not.toBe(en.termsTitle);
      expect(t.refundTitle, `${locale}.refundTitle`).not.toBe(en.refundTitle);
      expect(t.cookiesTitle, `${locale}.cookiesTitle`).not.toBe(en.cookiesTitle);
      expect(t.licensesTitle, `${locale}.licensesTitle`).not.toBe(en.licensesTitle);
      expect(t.deleteRequestTitle, `${locale}.deleteRequestTitle`).not.toBe(en.deleteRequestTitle);
      expect(t.deleteRequestSubmit, `${locale}.deleteRequestSubmit`).not.toBe(en.deleteRequestSubmit);
      expect(t.reportTitle, `${locale}.reportTitle`).not.toBe(en.reportTitle);
      expect(t.reportSubmit, `${locale}.reportSubmit`).not.toBe(en.reportSubmit);
      expect(t.salonOperatorLine, `${locale}.salonOperatorLine`).not.toBe(en.salonOperatorLine);
      expect(t.uploadResponsibilityNote, `${locale}.uploadResponsibilityNote`).not.toBe(
        en.uploadResponsibilityNote,
      );
      expect(t.reportKindCopyright, `${locale}.reportKindCopyright`).not.toBe(en.reportKindCopyright);
      expect(t.backHome, `${locale}.backHome`).not.toBe(en.backHome);
      expect(t.effectiveDateLabel, `${locale}.effectiveDateLabel`).not.toBe(en.effectiveDateLabel);
      expect(t.privacyBody.join("\n"), `${locale}.privacyBody`).not.toBe(en.privacyBody.join("\n"));
      expect(t.termsBody.join("\n"), `${locale}.termsBody`).not.toBe(en.termsBody.join("\n"));
      expect(t.refundBody.join("\n"), `${locale}.refundBody`).not.toBe(en.refundBody.join("\n"));
      expect(t.cookiesBody.join("\n"), `${locale}.cookiesBody`).not.toBe(en.cookiesBody.join("\n"));
      expect(t.licensesBody.join("\n"), `${locale}.licensesBody`).not.toBe(en.licensesBody.join("\n"));
      expect(t.cookieNecessaryOnly, `${locale}.cookieNecessaryOnly`).not.toBe(en.cookieNecessaryOnly);
      expect(t.cookieAcceptOptional, `${locale}.cookieAcceptOptional`).not.toBe(en.cookieAcceptOptional);
      expect(t.mapsDisabledHint, `${locale}.mapsDisabledHint`).not.toBe(en.mapsDisabledHint);
      expect(t.cookieMapsLabel, `${locale}.cookieMapsLabel`).not.toBe(en.cookieMapsLabel);
      expect(t.cookieChangeChoices, `${locale}.cookieChangeChoices`).not.toBe(en.cookieChangeChoices);
      expect(t.privacyBody.length, `${locale}.privacyBody.length`).toBe(en.privacyBody.length);
      expect(t.termsBody.length, `${locale}.termsBody.length`).toBe(en.termsBody.length);
      expect(t.refundBody.length, `${locale}.refundBody.length`).toBe(en.refundBody.length);
      expect(t.cookiesBody.length, `${locale}.cookiesBody.length`).toBe(en.cookiesBody.length);
      expect(t.licensesBody.length, `${locale}.licensesBody.length`).toBe(en.licensesBody.length);
      expect(t.imprintName).toBe(en.imprintName);
      expect(t.imprintAddress).toBe(en.imprintAddress);
      expect(t.effectiveDate).toBe("2026-12-09");
    }
  });
});

describe("salonFooterCopy", () => {
  it("names the salon as publisher and does not use © 2026 Bookslot as copyright", () => {
    const copy = salonFooterCopy("Velvet Studio", "en");
    expect(copy.copyright).toBe("© 2026 Velvet Studio");
    expect(copy.copyright).not.toContain("© 2026 Bookslot");
    expect(copy.operatorLine).toContain("Velvet Studio");
    expect(copy.operatorLine).toMatch(/Bookslot provides the booking software/);
  });
});

describe("legal pages", () => {
  it("can be imported as page modules", async () => {
    const pages = await Promise.all([
      import("../../app/privacy/page"),
      import("../../app/terms/page"),
      import("../../app/cookies/page"),
      import("../../app/refund/page"),
      import("../../app/licenses/page"),
      import("../../app/privacy/delete-request/page"),
      import("../../app/report/page"),
    ]);
    for (const mod of pages) {
      expect(mod.default).toEqual(expect.any(Function));
    }
  });
});
