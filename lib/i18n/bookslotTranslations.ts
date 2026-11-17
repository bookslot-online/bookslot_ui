import type { AppLocale } from "./locales";

export type BookslotTranslations = {
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    identifier: string;
    password: string;
    submit: string;
    mfaTitle: string;
    mfaSubmit: string;
    registerLink: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    adminTitle: string;
  };
};

const cs: BookslotTranslations = {
  auth: {
    loginTitle: "Přihlášení staff",
    loginSubtitle: "API: beauty_server",
    identifier: "E-mail nebo login",
    password: "Heslo",
    submit: "Přihlásit",
    mfaTitle: "MFA — zadejte kód",
    mfaSubmit: "Ověřit MFA",
    registerLink: "Registrace staff",
  },
  common: { loading: "Načítání…", save: "Uložit", cancel: "Zrušit", adminTitle: "bookslot admin" },
};

const en: BookslotTranslations = {
  auth: {
    loginTitle: "Staff login",
    loginSubtitle: "API: beauty_server",
    identifier: "Email or username",
    password: "Password",
    submit: "Sign in",
    mfaTitle: "MFA — enter code",
    mfaSubmit: "Verify MFA",
    registerLink: "Staff registration",
  },
  common: { loading: "Loading…", save: "Save", cancel: "Cancel", adminTitle: "bookslot admin" },
};

const uk: BookslotTranslations = {
  auth: {
    loginTitle: "Вхід staff",
    loginSubtitle: "API: beauty_server",
    identifier: "Email або логін",
    password: "Пароль",
    submit: "Увійти",
    mfaTitle: "MFA — код",
    mfaSubmit: "Підтвердити MFA",
    registerLink: "Реєстрація staff",
  },
  common: { loading: "Завантаження…", save: "Зберегти", cancel: "Скасувати", adminTitle: "bookslot admin" },
};

const byLocale: Record<AppLocale, BookslotTranslations> = {
  cs,
  en,
  uk,
  ru: uk,
  de: en,
  fr: en,
  es: en,
  "pt-BR": en,
  pl: cs,
};

export function bookslotTranslations(locale: AppLocale): BookslotTranslations {
  return byLocale[locale] ?? cs;
}