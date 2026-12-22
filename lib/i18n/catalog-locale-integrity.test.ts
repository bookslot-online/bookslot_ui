import { describe, expect, it } from "vitest";
import { adminNav } from "./adminNav";
import { billingStrings } from "./billing-strings";
import { bookslotTranslations } from "./bookslotTranslations";
import { legalStrings } from "./legal-strings";
import { APP_LOCALES, type AppLocale } from "./locales";
import { onboardingStrings } from "./onboarding-strings";
import { iosSafariArtCopy } from "./phone-setup-ios-art";
import { phoneSetupStrings } from "./phone-setup-strings";
import { platformClaimStrings } from "./platform-claim-strings";
import { professionLabels } from "./platform-professions";
import { platformStrings } from "./platform-strings";
import { uiStrings } from "./ui-strings";

const LATIN_LOCALES = ["en", "de", "fr", "es", "pt-BR", "cs", "pl"] as const;
const CYRILLIC = /[\u0400-\u04FF]/;

const catalogs: Record<string, (locale: AppLocale) => unknown> = {
  platformClaimStrings,
  onboardingStrings,
  phoneSetupStrings,
  iosSafariArtCopy,
  platformStrings,
  billingStrings,
  uiStrings,
  legalStrings,
  bookslotTranslations,
  adminNav,
  professionLabels,
};

function collectStrings(value: unknown, path = ""): { path: string; text: string }[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectStrings(item, `${path}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, nested]) =>
      collectStrings(nested, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

describe("i18n catalog locale integrity", () => {
  it("never serves Ukrainian (or other Cyrillic) copy for a Latin UI locale", () => {
    const leaks: string[] = [];
    for (const [name, catalog] of Object.entries(catalogs)) {
      for (const locale of LATIN_LOCALES) {
        for (const { path, text } of collectStrings(catalog(locale))) {
          if (CYRILLIC.test(text)) {
            leaks.push(`${name}(${locale}).${path}: ${text.slice(0, 80)}`);
          }
        }
      }
    }
    expect(leaks, leaks.join("\n")).toEqual([]);
  });

  it("does not fall Czech (or other non-UK locales) back to the Ukrainian catalog", () => {
    const aliases: string[] = [];
    for (const [name, catalog] of Object.entries(catalogs)) {
      const ukJson = JSON.stringify(catalog("uk"));
      for (const locale of APP_LOCALES) {
        if (locale === "uk") continue;
        if (JSON.stringify(catalog(locale)) === ukJson) {
          aliases.push(`${name}(${locale})`);
        }
      }
    }
    expect(aliases, aliases.join(", ")).toEqual([]);
  });

  it("keeps Czech platform client-sites copy in Czech", () => {
    const cs = platformClaimStrings("cs");
    expect(cs.listTitle).toMatch(/web/i);
    expect(cs.listTitle).not.toMatch(/Сайт/);
    expect(cs.newCta).toMatch(/nový/i);
    expect(cs.tabQueue).toMatch(/front/i);
    expect(cs.actionCopy).toMatch(/kopír/i);
    expect(cs.editSite).toMatch(/nastav/i);
  });
});
