import type { AppLocale } from "./locales";

export type AdminNavItem = { href: string; label: string; group: string };

const cs: AdminNavItem[] = [
  { group: "Rezervace", href: "/admin/calendar", label: "Kalendář" },
  { group: "Provoz", href: "/admin/services", label: "Služby" },
  { group: "Provoz", href: "/admin/gallery", label: "Galerie" },
  { group: "Provoz", href: "/admin/opening-hours", label: "Otevírací doba" },
  { group: "Nastavení", href: "/admin/settings/site", label: "Profil salonu" },
  { group: "CRM", href: "/admin/clients", label: "Klienti" },
  { group: "Nastavení", href: "/admin/settings/security", label: "Zabezpečení (MFA)" },
];

const en: AdminNavItem[] = [
  { group: "Bookings", href: "/admin/calendar", label: "Calendar" },
  { group: "Operations", href: "/admin/services", label: "Services" },
  { group: "Operations", href: "/admin/gallery", label: "Gallery" },
  { group: "Operations", href: "/admin/opening-hours", label: "Opening hours" },
  { group: "Settings", href: "/admin/settings/site", label: "Salon profile" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
  { group: "Settings", href: "/admin/settings/security", label: "Security (MFA)" },
];

const uk: AdminNavItem[] = [
  { group: "Бронювання", href: "/admin/calendar", label: "Календар" },
  { group: "Операції", href: "/admin/services", label: "Послуги" },
  { group: "Операції", href: "/admin/gallery", label: "Галерея" },
  { group: "Операції", href: "/admin/opening-hours", label: "Години роботи" },
  { group: "Налаштування", href: "/admin/settings/site", label: "Профіль салону" },
  { group: "CRM", href: "/admin/clients", label: "Клієнти" },
  { group: "Налаштування", href: "/admin/settings/security", label: "Безпека (MFA)" },
];

const de: AdminNavItem[] = [
  { group: "Buchungen", href: "/admin/calendar", label: "Kalender" },
  { group: "Betrieb", href: "/admin/services", label: "Leistungen" },
  { group: "Betrieb", href: "/admin/gallery", label: "Galerie" },
  { group: "Betrieb", href: "/admin/opening-hours", label: "Öffnungszeiten" },
  { group: "Einstellungen", href: "/admin/settings/site", label: "Salonprofil" },
  { group: "CRM", href: "/admin/clients", label: "Kunden" },
  { group: "Einstellungen", href: "/admin/settings/security", label: "Sicherheit (MFA)" },
];

const fr: AdminNavItem[] = [
  { group: "Réservations", href: "/admin/calendar", label: "Calendrier" },
  { group: "Exploitation", href: "/admin/services", label: "Prestations" },
  { group: "Exploitation", href: "/admin/gallery", label: "Galerie" },
  { group: "Exploitation", href: "/admin/opening-hours", label: "Horaires" },
  { group: "Paramètres", href: "/admin/settings/site", label: "Profil du salon" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
  { group: "Paramètres", href: "/admin/settings/security", label: "Sécurité (MFA)" },
];

const byLocale: Record<AppLocale, AdminNavItem[]> = {
  cs,
  en,
  uk,
  ru: uk,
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
