import { describe, expect, it } from "vitest";
import { PLATFORM_PROFESSIONS } from "./platform-professions";
import { platformStrings } from "./platform-strings";

const CZECH_HERO = /Vytvořit/;
const CZECH_TITLE = /Profesionální web s vaším/;
const FREE_CLAIM = /mvp|безкоштовно|free to use|no payment|early access|ранній доступ|raný přístup|früher zugang|accès anticipé/i;

describe("platformStrings", () => {
  it("uk hero is SaaS not a single salon", () => {
    const c = platformStrings("uk");
    expect(c.heroCta.toLowerCase()).toMatch(/сайт|створ/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
  });
  it("en CTA creates a site", () => {
    const c = platformStrings("en");
    expect(c.heroCta.toLowerCase()).toMatch(/create|site|website/);
    expect(c.title.toLowerCase()).toMatch(/professional website/);
    expect(c.title.toLowerCase()).toMatch(/your name/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
  });
  it("falls back unknown locales to English, never Czech", () => {
    const missing = platformStrings("missing" as never);
    expect(missing).toEqual(platformStrings("en"));
    expect(missing.heroCta).not.toMatch(CZECH_HERO);
    expect(missing.title).not.toMatch(CZECH_TITLE);
  });
  it("pl catalog is Polish SaaS copy, not Ukrainian or Czech", () => {
    const c = platformStrings("pl");
    expect(c).not.toEqual(platformStrings("uk"));
    expect(c).not.toEqual(platformStrings("cs"));
    expect(c.heroCta).toMatch(/Utwórz/);
    expect(c.title).not.toMatch(CZECH_TITLE);
    expect(c.menuClientSites).toMatch(/Strony/);
  });
  it("does not claim the product is free", () => {
    for (const locale of ["uk", "ru", "en", "cs", "de", "fr"] as const) {
      const copy = platformStrings(locale);
      expect(copy.priceBody).not.toMatch(FREE_CLAIM);
      expect(copy.priceIncluded).not.toMatch(FREE_CLAIM);
      expect(copy.priceLabel).not.toMatch(FREE_CLAIM);
    }
  });
  it("does not claim every feature is included", () => {
    expect(platformStrings("en").priceIncluded.toLowerCase()).not.toMatch(/every feature/);
  });

  it("states one monthly plan with local currency", () => {
    expect(platformStrings("uk").priceAmount).toBe("299,99 ₴");
    expect(platformStrings("uk").priceNote).toBe("6,49 $ · 5,99 € · 149,99 Kč");
    expect(platformStrings("en").priceAmount).toBe("$6.49");
    expect(platformStrings("cs").priceAmount).toBe("149,99 Kč");
    expect(platformStrings("de").priceAmount).toBe("5,99 €");
    expect(platformStrings("fr").priceAmount).toBe("5,99 €");
    expect(platformStrings("en").pricePeriod).toMatch(/month/i);
    expect(platformStrings("en").priceBody).toMatch(/find you and book/i);
    expect(platformStrings("en").priceIncluded).toMatch(/site, services, calendar, and bookings/i);
    expect(platformStrings("uk").priceBody).toMatch(/знаходили/);
    expect(platformStrings("uk").priceIncluded).toMatch(/сайт/i);
    expect(platformStrings("uk").priceIncluded).toMatch(/календар/i);
    for (const locale of ["uk", "ru", "en", "cs", "de", "fr"] as const) {
      const copy = platformStrings(locale);
      expect(copy.priceBody).not.toMatch(/[.。]$/);
      expect(copy.subtitle).not.toMatch(/[.。]$/);
      expect(copy.footerTagline).not.toMatch(/[.。]$/);
      expect(copy.footerAudienceBlurb).not.toMatch(/[.。]$/);
      expect(copy.footerTagline).not.toMatch(/сайт запису|booking site|rezervační web|buchungsseite|site de réservation/i);
    }
    expect(platformStrings("uk").footerTagline).toBe("Ваш сайт за хвилини");
    expect(platformStrings("en").footerTagline).toBe("Your site in minutes");
  });
  it("hero subtitle is a sub-slogan, not a feature list or subdomain", () => {
    const locales = ["uk", "ru", "en", "cs", "de", "fr", "es", "pt-BR", "pl"] as const;
    const jargon = /живе|живёт|žije|lebt| vit |Vive |żyje|lives on|субдомен|субдоме|subdomén|Subdomain|sous-domaine|subdominio|subdomínio|subdomen/i;
    for (const locale of locales) {
      const { subtitle } = platformStrings(locale);
      expect(subtitle).not.toMatch(jargon);
      expect(subtitle).not.toMatch(/[.。]$/);
    }
    expect(platformStrings("en").subtitle).toBe("Your entire business organization in one place");
    expect(platformStrings("uk").subtitle).toBe("Уся організація бізнесу в одному місці");
    expect(platformStrings("uk").subtitle).not.toMatch(/Послуги, фото|скрін|субдомен/i);
    expect(platformStrings("en").subtitle).not.toMatch(/screenshot|next step/i);
  });

  it("uses audience niches titles", () => {
    expect(platformStrings("uk").nichesTitle).toBe("Кому підійде");
    expect(platformStrings("en").nichesTitle).toBe("Who it’s for");
    expect(platformStrings("cs").nichesTitle).toBe("Pro koho to je");
    expect(platformStrings("de").nichesTitle).toBe("Für wen");
    expect(platformStrings("fr").nichesTitle).toBe("Pour qui");
  });
  it("lists at least 16 niches", () => {
    for (const locale of ["uk", "ru", "en", "cs", "de", "fr"] as const) {
      expect(platformStrings(locale).niches.length).toBeGreaterThanOrEqual(16);
      expect(platformStrings(locale).niches).toHaveLength(PLATFORM_PROFESSIONS.length);
    }
  });
  it("names people in the audience marquee, not service categories", () => {
    expect(platformStrings("uk").niches).toContain("Перукар");
    expect(platformStrings("uk").niches).toContain("Фотограф");
    expect(platformStrings("uk").niches).toContain("Юрист");
    expect(platformStrings("uk").niches).not.toContain("Волосся");
    expect(platformStrings("uk").niches).not.toContain("Фото");
    expect(platformStrings("uk").niches).not.toContain("Юридична консультація");
    expect(platformStrings("en").niches).toContain("Hairdresser");
    expect(platformStrings("en").niches).toContain("Photographer");
    expect(platformStrings("en").niches).not.toContain("Hair");
    expect(platformStrings("en").niches).not.toContain("Photo");
  });
  it("keeps three booking services in the hero mock", () => {
    expect(platformStrings("uk").heroServices).toEqual(["Стрижка", "Фарбування", "Укладка"]);
    expect(platformStrings("en").heroServices).toHaveLength(3);
  });
  it("capitalizes the Bookslot wordmark", () => {
    for (const locale of ["uk", "ru", "en", "cs", "de", "fr"] as const) {
      expect(platformStrings(locale).brandLabel).toBe("Bookslot");
    }
  });
  it("has multi-column footer labels", () => {
    const en = platformStrings("en");
    expect(en.footerColProduct).toBe("Product");
    expect(en.footerColAudience).toBeTruthy();
    expect(en.footerAudienceBlurb.toLowerCase()).toBe("anyone who offers services");
    expect(platformStrings("uk").footerAudienceBlurb).toMatch(/надає послуги/);
    expect(en.footerRights).toMatch(/rights/i);
  });
  it("has seven static weekday labels", () => {
    expect(platformStrings("uk").heroDays).toHaveLength(7);
    expect(platformStrings("en").heroDays[0]).toBe("Mon");
  });
  it("says a card is not required to publish (uk and en)", () => {
    const note = (locale: "uk" | "en") => {
      const copy = platformStrings(locale);
      return `${copy.priceNoCard ?? ""} ${copy.priceNote}`;
    };
    expect(note("en")).toMatch(/card is not required to publish/i);
    expect(note("uk")).toMatch(/картк/i);
    expect(note("uk")).toMatch(/не потрібн/i);
    expect(note("uk")).toMatch(/опублік/i);
  });

  it("states early access without a paid trial countdown (uk and en)", () => {
    expect(platformStrings("en").priceNoticeTitle.toLowerCase()).toMatch(/free/);
    expect(platformStrings("en").priceTrial.toLowerCase()).toMatch(/billing|charged/);
    expect(platformStrings("uk").priceNoticeTitle).toMatch(/безкоштовний/);
    expect(platformStrings("uk").priceNoticeTitle).toMatch(/Bookslot/);
    expect(platformStrings("uk").priceTrial).toMatch(/оплат/);
    expect(platformStrings("en").priceTrial).not.toMatch(/\b14\b/);
    expect(platformStrings("uk").priceTrial).not.toMatch(/\b14\b/);
  });

  it("labels workspace admin entries in the account menu", () => {
    const en = platformStrings("en");
    expect(en.menuCalendar).toBe("Calendar");
    expect(en.menuServices).toBe("Services");
    expect(en.menuOpeningHours).toBe("Opening hours");
    expect(en.menuStudioProfile).toBe("Studio profile");
    expect(en.menuAccount).toBe("Account");
    expect(en.menuClients).toBe("Clients");
    expect(en.menuSecurity).toBe("Security");
    expect(en.menuBilling).toBe("Billing");
    expect(en.menuStatistics).toBe("Statistics");
    expect(en.menuViewSite).toBe("View my site");
    expect(en.menuOnboarding).toBe("Onboarding");
    expect(en.menuSuperAdminOnly).toBe("Super Admin only");
    expect(en.menuClientSites).toBe("Client sites");
    expect(platformStrings("uk").menuSuperAdminOnly).toMatch(/Super Admin/);
    expect(platformStrings("uk").menuClientSites).toMatch(/клієнт/i);
  });
});

describe("platformStrings catalogs", () => {
  it("keeps Czech copy for cs instead of clamping to uk", () => {
    expect(platformStrings("cs").title).toMatch(CZECH_TITLE);
    expect(platformStrings("cs")).not.toEqual(platformStrings("uk"));
  });
});
