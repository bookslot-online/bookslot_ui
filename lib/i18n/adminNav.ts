import type { AppLocale } from "./locales";

export type AdminNavItem = { href: string; label: string; group: string };

const cs: AdminNavItem[] = [
  { group: "Rezervace", href: "/admin/calendar", label: "Kalendář" },
  { group: "Rezervace", href: "/admin/booking-settings", label: "Nastavení rezervací" },
  { group: "Rezervace", href: "/admin/channels", label: "Kanály" },
  { group: "Rezervace", href: "/admin/group-events", label: "Skupinové akce" },
  { group: "Rezervace", href: "/admin/qr", label: "QR" },
  { group: "Připomínky", href: "/admin/notifications", label: "Notifikace" },
  { group: "Připomínky", href: "/admin/reminders", label: "Připomínky" },
  { group: "Platby", href: "/admin/cashier", label: "Pokladna" },
  { group: "Platby", href: "/admin/deposits", label: "Zálohy" },
  { group: "Platby", href: "/admin/vouchers", label: "Vouchery" },
  { group: "CRM", href: "/admin/clients", label: "Klienti" },
  { group: "Věrnost", href: "/admin/loyalty", label: "Věrnost" },
  { group: "Statistiky", href: "/admin/analytics", label: "Analytika" },
  { group: "Provoz", href: "/admin/no-show", label: "No-show" },
  { group: "Provoz", href: "/admin/staff", label: "Tým" },
  { group: "Provoz", href: "/admin/services", label: "Služby" },
  { group: "Provoz", href: "/admin/gallery", label: "Galerie" },
  { group: "Provoz", href: "/admin/opening-hours", label: "Otevírací doba" },
  { group: "Marketing", href: "/admin/hot-slots", label: "Hot slots" },
  { group: "Marketing", href: "/admin/campaigns/win-back", label: "Win-back" },
  { group: "Marketing", href: "/admin/marketing", label: "Kampaně" },
  { group: "Nastavení", href: "/admin/integrations", label: "Integrace" },
  { group: "Nastavení", href: "/admin/settings/site", label: "Profil salonu" },
  { group: "Nastavení", href: "/admin/settings/security", label: "Zabezpečení (MFA)" },
];

const en: AdminNavItem[] = [
  { group: "Bookings", href: "/admin/calendar", label: "Calendar" },
  { group: "Bookings", href: "/admin/booking-settings", label: "Booking settings" },
  { group: "Bookings", href: "/admin/channels", label: "Channels" },
  { group: "Bookings", href: "/admin/group-events", label: "Group events" },
  { group: "Bookings", href: "/admin/qr", label: "QR" },
  { group: "Reminders", href: "/admin/notifications", label: "Notifications" },
  { group: "Reminders", href: "/admin/reminders", label: "Reminders" },
  { group: "Payments", href: "/admin/cashier", label: "Cashier" },
  { group: "Payments", href: "/admin/deposits", label: "Deposits" },
  { group: "Payments", href: "/admin/vouchers", label: "Vouchers" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
  { group: "Loyalty", href: "/admin/loyalty", label: "Loyalty" },
  { group: "Analytics", href: "/admin/analytics", label: "Analytics" },
  { group: "Operations", href: "/admin/no-show", label: "No-show" },
  { group: "Operations", href: "/admin/staff", label: "Team" },
  { group: "Operations", href: "/admin/services", label: "Services" },
  { group: "Operations", href: "/admin/gallery", label: "Gallery" },
  { group: "Operations", href: "/admin/opening-hours", label: "Opening hours" },
  { group: "Marketing", href: "/admin/hot-slots", label: "Hot slots" },
  { group: "Marketing", href: "/admin/campaigns/win-back", label: "Win-back" },
  { group: "Marketing", href: "/admin/marketing", label: "Campaigns" },
  { group: "Settings", href: "/admin/integrations", label: "Integrations" },
  { group: "Settings", href: "/admin/settings/site", label: "Salon profile" },
  { group: "Settings", href: "/admin/settings/security", label: "Security (MFA)" },
];

const uk: AdminNavItem[] = [
  { group: "Бронювання", href: "/admin/calendar", label: "Календар" },
  { group: "Бронювання", href: "/admin/booking-settings", label: "Налаштування запису" },
  { group: "Бронювання", href: "/admin/channels", label: "Канали" },
  { group: "Бронювання", href: "/admin/group-events", label: "Групові події" },
  { group: "Бронювання", href: "/admin/qr", label: "QR" },
  { group: "Нагадування", href: "/admin/notifications", label: "Сповіщення" },
  { group: "Нагадування", href: "/admin/reminders", label: "Нагадування" },
  { group: "Платежі", href: "/admin/cashier", label: "Каса" },
  { group: "Платежі", href: "/admin/deposits", label: "Депозити" },
  { group: "Платежі", href: "/admin/vouchers", label: "Ваучери" },
  { group: "CRM", href: "/admin/clients", label: "Клієнти" },
  { group: "Лояльність", href: "/admin/loyalty", label: "Лояльність" },
  { group: "Статистика", href: "/admin/analytics", label: "Аналітика" },
  { group: "Операції", href: "/admin/no-show", label: "No-show" },
  { group: "Операції", href: "/admin/staff", label: "Команда" },
  { group: "Операції", href: "/admin/services", label: "Послуги" },
  { group: "Операції", href: "/admin/gallery", label: "Галерея" },
  { group: "Операції", href: "/admin/opening-hours", label: "Години роботи" },
  { group: "Маркетинг", href: "/admin/hot-slots", label: "Hot slots" },
  { group: "Маркетинг", href: "/admin/campaigns/win-back", label: "Win-back" },
  { group: "Маркетинг", href: "/admin/marketing", label: "Кампанії" },
  { group: "Налаштування", href: "/admin/integrations", label: "Інтеграції" },
  { group: "Налаштування", href: "/admin/settings/site", label: "Профіль салону" },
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