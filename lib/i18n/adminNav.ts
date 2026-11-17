import type { AppLocale } from "./locales";

export type AdminNavItem = { href: string; label: string; group: string };

const cs: AdminNavItem[] = [
  { group: "Rezervace", href: "/admin/calendar", label: "Kalendář" },
  { group: "Provoz", href: "/admin/services", label: "Služby" },
  { group: "Provoz", href: "/admin/gallery", label: "Galerie" },
  { group: "Provoz", href: "/admin/opening-hours", label: "Otevírací doba" },
  { group: "Nastavení", href: "/admin/settings/site", label: "Profil salonu" },
  { group: "CRM", href: "/admin/clients", label: "Klienti" },
  { group: "Provoz", href: "/admin/staff", label: "Tým" },
  { group: "Nastavení", href: "/admin/settings/security", label: "Zabezpečení (MFA)" },
];

const en: AdminNavItem[] = [
  { group: "Bookings", href: "/admin/calendar", label: "Calendar" },
  { group: "Operations", href: "/admin/services", label: "Services" },
  { group: "Operations", href: "/admin/gallery", label: "Gallery" },
  { group: "Operations", href: "/admin/opening-hours", label: "Opening hours" },
  { group: "Settings", href: "/admin/settings/site", label: "Salon profile" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
  { group: "Operations", href: "/admin/staff", label: "Team" },
  { group: "Settings", href: "/admin/settings/security", label: "Security (MFA)" },
];

const uk: AdminNavItem[] = [
  { group: "Бронювання", href: "/admin/calendar", label: "Календар" },
  { group: "Операції", href: "/admin/services", label: "Послуги" },
  { group: "Операції", href: "/admin/gallery", label: "Галерея" },
  { group: "Операції", href: "/admin/opening-hours", label: "Години роботи" },
  { group: "Налаштування", href: "/admin/settings/site", label: "Профіль салону" },
  { group: "CRM", href: "/admin/clients", label: "Клієнти" },
  { group: "Операції", href: "/admin/staff", label: "Команда" },
  { group: "Налаштування", href: "/admin/settings/security", label: "Безпека (MFA)" },
];

const byLocale: Record<AppLocale, AdminNavItem[]> = {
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

export function adminNav(locale: AppLocale): AdminNavItem[] {
  return byLocale[locale] ?? cs;
}

/** @deprecated Use adminNav(locale) */
export const ADMIN_NAV = cs;
