import type { AppLocale } from "./locales";

export type PlatformCopy = {
  brandLabel: string;
  title: string;
  subtitle: string;
  features: readonly string[];
  demoSalon: string;
  staffLogin: string;
  qaNote: string;
};

const en: PlatformCopy = {
  brandLabel: "bookslot.online",
  title: "Booking websites for beauty professionals",
  subtitle:
    "One Next.js deployment, data in MongoDB, API on Spring Boot. Each salon gets its own subdomain on bookslot.online.",
  features: [
    "Booking site on your subdomain",
    "Calendar, services, gallery, client CRM",
    "Staff login + MFA (bookslot API auth)",
    "Marketing modules (hot slots, win-back) in admin",
  ],
  demoSalon: "Salon demo",
  staffLogin: "Staff login",
  qaNote: "QA: npm run verify · checklist docs/qa-salon.md",
};

const cs: PlatformCopy = {
  brandLabel: "bookslot.online",
  title: "Rezervační weby pro beauty profesionály",
  subtitle:
    "Jeden Next.js deployment, data v MongoDB, API na Spring Boot. Každý salon má vlastní subdoménu na bookslot.online.",
  features: [
    "Rezervační web na vlastní subdoméně",
    "Kalendář, služby, galerie, CRM klientů",
    "Staff login + MFA (bookslot API auth)",
    "Marketing moduly (hot slots, win-back) v admin",
  ],
  demoSalon: "Ukázka salonu",
  staffLogin: "Přihlášení staff",
  qaNote: "QA: npm run verify · checklist docs/qa-salon.md",
};

const uk: PlatformCopy = {
  brandLabel: "bookslot.online",
  title: "Сайти запису для beauty-професіоналів",
  subtitle:
    "Один Next.js deployment, дані в MongoDB, API на Spring Boot. Кожен салон має власний субдомен на bookslot.online.",
  features: [
    "Сайт запису на власному субдомені",
    "Календар, послуги, галерея, CRM клієнтів",
    "Staff login + MFA (bookslot API auth)",
    "Маркетингові модулі (hot slots, win-back) в admin",
  ],
  demoSalon: "Демо салону",
  staffLogin: "Вхід staff",
  qaNote: "QA: npm run verify · checklist docs/qa-salon.md",
};

const byLocale: Record<AppLocale, PlatformCopy> = {
  en,
  cs,
  uk,
  ru: uk,
  de: en,
  fr: en,
  es: en,
  "pt-BR": en,
  pl: cs,
};

export function platformStrings(locale: AppLocale): PlatformCopy {
  return byLocale[locale] ?? cs;
}