import { normalizeAppLocale, type AppLocale } from "./locales";

export type PlatformStep = {
  title: string;
  body: string;
};

export type PlatformCopy = {
  brandLabel: string;
  navCta: string;
  navLogin: string;
  title: string;
  subtitle: string;
  heroCta: string;
  heroSecondary: string;
  howTitle: string;
  howSteps: readonly [PlatformStep, PlatformStep, PlatformStep];
  nichesTitle: string;
  niches: readonly string[];
  priceTitle: string;
  priceBody: string;
  qaNote?: string;
};

const en: PlatformCopy = {
  brandLabel: "bookslot",
  navCta: "Create a site",
  navLogin: "Log in",
  title: "A booking website you publish yourself",
  subtitle:
    "Services, photos, and a link your clients can open. It lives on your own subdomain of bookslot.online.",
  heroCta: "Create a site",
  heroSecondary: "View the demo",
  howTitle: "Three steps to a page",
  howSteps: [
    {
      title: "Choose an address",
      body: "A short name becomes your site: your-name.bookslot.online.",
    },
    {
      title: "Add services and photos",
      body: "A title, a price, and a few images are enough for the first page.",
    },
    {
      title: "Share the link",
      body: "Send the address to clients. They open the site and request a time.",
    },
  ],
  nichesTitle: "For different practices",
  niches: ["Manicure", "Brows", "Massage", "Photo", "Tutor"],
  priceTitle: "What it costs",
  priceBody: "This MVP is free: create a site and use it with no payment while we finish the product.",
  qaNote: "No invented numbers. The demo is a sample salon, not your site.",
};

const uk: PlatformCopy = {
  brandLabel: "bookslot",
  navCta: "Створити сайт",
  navLogin: "Увійти",
  title: "Сайт запису, який ви публікуєте самі",
  subtitle:
    "Послуги, фото і посилання, яке відкривають клієнти. Сторінка живе на вашому субдомені bookslot.online.",
  heroCta: "Створити сайт",
  heroSecondary: "Подивитись демо",
  howTitle: "Три кроки до сторінки",
  howSteps: [
    {
      title: "Оберіть адресу",
      body: "Коротке ім’я стає адресою сайту: vashe-imya.bookslot.online.",
    },
    {
      title: "Додайте послуги й фото",
      body: "Назва, ціна і кілька знімків — достатньо для першої сторінки.",
    },
    {
      title: "Поділіться посиланням",
      body: "Надішліть адресу клієнтам. Вони відкривають сайт і залишають заявку.",
    },
  ],
  nichesTitle: "Для різних практик",
  niches: ["Манікюр", "Брови", "Масаж", "Фото", "Репетитор"],
  priceTitle: "Скільки це коштує",
  priceBody: "Зараз це MVP без оплати: створіть сайт і користуйтесь безкоштовно.",
  qaNote: "Без вигаданих цифр. Демо — приклад салону, не ваш сайт.",
};

const byLocale: Partial<Record<AppLocale, PlatformCopy>> = {
  en,
  uk,
  ru: uk,
  de: en,
  fr: en,
  es: en,
  "pt-BR": en,
  pl: uk,
};

/** Apex landing only: uk or en. Cookie `cs`/`pl`/unknown → uk. Salon i18n is unchanged. */
export function clampLandingLocale(raw: string | undefined): "uk" | "en" {
  if (!raw) return "uk";
  return normalizeAppLocale(raw) === "en" ? "en" : "uk";
}

export function platformStrings(locale: AppLocale): PlatformCopy {
  return byLocale[locale] ?? byLocale.uk ?? byLocale.en ?? en;
}
