import { resolveOptionalLocalizedHeroLine, resolveVisitorHeroCity, resolveVisitorHeroTitle } from "./heroTextStyle";

export function storefrontHeroCopy(
  workspace: {
    titlesByLocale?: Record<string, string>;
    cityByLocale?: Record<string, string>;
    city?: string;
    taglineByLocale?: Record<string, string>;
    heroKickerByLocale?: Record<string, string>;
    heroHintByLocale?: Record<string, string>;
    heroKickerEnabled?: boolean;
    heroTaglineEnabled?: boolean;
    heroHintEnabled?: boolean;
  },
  locale: string,
  baseCopy: { flowHint: string; heroKicker: string },
) {
  return {
    title: resolveVisitorHeroTitle(workspace.titlesByLocale, locale),
    city: resolveVisitorHeroCity(workspace.cityByLocale, workspace.city, locale),
    tagline: resolveOptionalLocalizedHeroLine(workspace.heroTaglineEnabled !== false, workspace.taglineByLocale, locale, ""),
    heroKicker: resolveOptionalLocalizedHeroLine(workspace.heroKickerEnabled === true, workspace.heroKickerByLocale, locale, ""),
    flowHint: resolveOptionalLocalizedHeroLine(workspace.heroHintEnabled !== false, workspace.heroHintByLocale, locale, baseCopy.flowHint),
  };
}
