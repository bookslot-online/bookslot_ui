import type { AppLocale } from "./locales";

export type AdminNavItem = { href: string; label: string; group: string };

const cs: AdminNavItem[] = [
  { group: "Rezervace", href: "/admin/calendar", label: "Kalendář" },
  { group: "Provoz", href: "/admin/services", label: "Služby" },
  { group: "Provoz", href: "/admin/opening-hours", label: "Otevírací doba" },
  { group: "Nastavení", href: "/admin/settings/site", label: "Profil studia" },
  { group: "Nastavení", href: "/admin/account", label: "Účet" },
  { group: "Nastavení", href: "/admin/billing", label: "Fakturace" },
  { group: "CRM", href: "/admin/clients", label: "Klienti" },
];

const en: AdminNavItem[] = [
  { group: "Bookings", href: "/admin/calendar", label: "Calendar" },
  { group: "Operations", href: "/admin/services", label: "Services" },
  { group: "Operations", href: "/admin/opening-hours", label: "Opening hours" },
  { group: "Settings", href: "/admin/settings/site", label: "Studio profile" },
  { group: "Settings", href: "/admin/account", label: "Account" },
  { group: "Settings", href: "/admin/billing", label: "Billing" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
];

const uk: AdminNavItem[] = [
  { group: "Бронювання", href: "/admin/calendar", label: "Календар" },
  { group: "Операції", href: "/admin/services", label: "Послуги" },
  { group: "Операції", href: "/admin/opening-hours", label: "Години роботи" },
  { group: "Налаштування", href: "/admin/settings/site", label: "Профіль студії" },
  { group: "Налаштування", href: "/admin/account", label: "Акаунт" },
  { group: "Налаштування", href: "/admin/billing", label: "Оплата" },
  { group: "CRM", href: "/admin/clients", label: "Клієнти" },
];

const ru: AdminNavItem[] = [
  { group: "Бронирования", href: "/admin/calendar", label: "Календарь" },
  { group: "Операции", href: "/admin/services", label: "Услуги" },
  { group: "Операции", href: "/admin/opening-hours", label: "Часы работы" },
  { group: "Настройки", href: "/admin/settings/site", label: "Профиль студии" },
  { group: "Настройки", href: "/admin/account", label: "Аккаунт" },
  { group: "Настройки", href: "/admin/billing", label: "Оплата" },
  { group: "CRM", href: "/admin/clients", label: "Клиенты" },
];

const de: AdminNavItem[] = [
  { group: "Buchungen", href: "/admin/calendar", label: "Kalender" },
  { group: "Betrieb", href: "/admin/services", label: "Leistungen" },
  { group: "Betrieb", href: "/admin/opening-hours", label: "Öffnungszeiten" },
  { group: "Einstellungen", href: "/admin/settings/site", label: "Studio-Profil" },
  { group: "Einstellungen", href: "/admin/account", label: "Konto" },
  { group: "Einstellungen", href: "/admin/billing", label: "Abrechnung" },
  { group: "CRM", href: "/admin/clients", label: "Kunden" },
];

const fr: AdminNavItem[] = [
  { group: "Réservations", href: "/admin/calendar", label: "Calendrier" },
  { group: "Exploitation", href: "/admin/services", label: "Prestations" },
  { group: "Exploitation", href: "/admin/opening-hours", label: "Horaires" },
  { group: "Paramètres", href: "/admin/settings/site", label: "Profil du studio" },
  { group: "Paramètres", href: "/admin/account", label: "Compte" },
  { group: "Paramètres", href: "/admin/billing", label: "Facturation" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
];

const byLocale: Record<AppLocale, AdminNavItem[]> = {
  cs,
  en,
  uk,
  ru,
  de,
  fr,
  es: en,
  "pt-BR": en,
  pl: uk,
};

export function adminNav(locale: AppLocale): AdminNavItem[] {
  return byLocale[locale] ?? uk;
}

/** @deprecated Use adminNav(locale) */
export const ADMIN_NAV = uk;
