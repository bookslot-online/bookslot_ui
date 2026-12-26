import type { AppLocale } from "./locales";

export type AdminNavItem = { href: string; label: string; group: string };

const cs: AdminNavItem[] = [
  { group: "Rezervace", href: "/admin/calendar", label: "Kalendář" },
  { group: "Rezervace", href: "/admin/statistics", label: "Statistiky" },
  { group: "Provoz", href: "/admin/services", label: "Služby" },
  { group: "Provoz", href: "/admin/opening-hours", label: "Otevírací doba" },
  { group: "Nastavení", href: "/admin/settings/site", label: "Profil studia" },
  { group: "Nastavení", href: "/admin/account", label: "Účet" },
  { group: "Nastavení", href: "/admin/billing", label: "Fakturace" },
  { group: "Nastavení", href: "/admin/integrations", label: "Integrace" },
  { group: "CRM", href: "/admin/clients", label: "Klienti" },
];

const en: AdminNavItem[] = [
  { group: "Bookings", href: "/admin/calendar", label: "Calendar" },
  { group: "Bookings", href: "/admin/statistics", label: "Statistics" },
  { group: "Operations", href: "/admin/services", label: "Services" },
  { group: "Operations", href: "/admin/opening-hours", label: "Opening hours" },
  { group: "Settings", href: "/admin/settings/site", label: "Studio profile" },
  { group: "Settings", href: "/admin/account", label: "Account" },
  { group: "Settings", href: "/admin/billing", label: "Billing" },
  { group: "Settings", href: "/admin/integrations", label: "Integrations" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
];

const uk: AdminNavItem[] = [
  { group: "Бронювання", href: "/admin/calendar", label: "Календар" },
  { group: "Бронювання", href: "/admin/statistics", label: "Статистика" },
  { group: "Операції", href: "/admin/services", label: "Послуги" },
  { group: "Операції", href: "/admin/opening-hours", label: "Години роботи" },
  { group: "Налаштування", href: "/admin/settings/site", label: "Профіль студії" },
  { group: "Налаштування", href: "/admin/account", label: "Акаунт" },
  { group: "Налаштування", href: "/admin/billing", label: "Оплата" },
  { group: "Налаштування", href: "/admin/integrations", label: "Інтеграції" },
  { group: "CRM", href: "/admin/clients", label: "Клієнти" },
];

const ru: AdminNavItem[] = [
  { group: "Бронирования", href: "/admin/calendar", label: "Календарь" },
  { group: "Бронирования", href: "/admin/statistics", label: "Статистика" },
  { group: "Операции", href: "/admin/services", label: "Услуги" },
  { group: "Операции", href: "/admin/opening-hours", label: "Часы работы" },
  { group: "Настройки", href: "/admin/settings/site", label: "Профиль студии" },
  { group: "Настройки", href: "/admin/account", label: "Аккаунт" },
  { group: "Настройки", href: "/admin/billing", label: "Оплата" },
  { group: "Настройки", href: "/admin/integrations", label: "Интеграции" },
  { group: "CRM", href: "/admin/clients", label: "Клиенты" },
];

const de: AdminNavItem[] = [
  { group: "Buchungen", href: "/admin/calendar", label: "Kalender" },
  { group: "Buchungen", href: "/admin/statistics", label: "Statistik" },
  { group: "Betrieb", href: "/admin/services", label: "Leistungen" },
  { group: "Betrieb", href: "/admin/opening-hours", label: "Öffnungszeiten" },
  { group: "Einstellungen", href: "/admin/settings/site", label: "Studio-Profil" },
  { group: "Einstellungen", href: "/admin/account", label: "Konto" },
  { group: "Einstellungen", href: "/admin/billing", label: "Abrechnung" },
  { group: "Einstellungen", href: "/admin/integrations", label: "Integrationen" },
  { group: "CRM", href: "/admin/clients", label: "Kunden" },
];

const fr: AdminNavItem[] = [
  { group: "Réservations", href: "/admin/calendar", label: "Calendrier" },
  { group: "Réservations", href: "/admin/statistics", label: "Statistiques" },
  { group: "Exploitation", href: "/admin/services", label: "Prestations" },
  { group: "Exploitation", href: "/admin/opening-hours", label: "Horaires" },
  { group: "Paramètres", href: "/admin/settings/site", label: "Profil du studio" },
  { group: "Paramètres", href: "/admin/account", label: "Compte" },
  { group: "Paramètres", href: "/admin/billing", label: "Facturation" },
  { group: "Paramètres", href: "/admin/integrations", label: "Intégrations" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
];

const es: AdminNavItem[] = [
  { group: "Reservas", href: "/admin/calendar", label: "Calendario" },
  { group: "Reservas", href: "/admin/statistics", label: "Estadísticas" },
  { group: "Operación", href: "/admin/services", label: "Servicios" },
  { group: "Operación", href: "/admin/opening-hours", label: "Horario" },
  { group: "Ajustes", href: "/admin/settings/site", label: "Perfil del estudio" },
  { group: "Ajustes", href: "/admin/account", label: "Cuenta" },
  { group: "Ajustes", href: "/admin/billing", label: "Facturación" },
  { group: "Ajustes", href: "/admin/integrations", label: "Integraciones" },
  { group: "CRM", href: "/admin/clients", label: "Clientes" },
];

const ptBR: AdminNavItem[] = [
  { group: "Reservas", href: "/admin/calendar", label: "Calendário" },
  { group: "Reservas", href: "/admin/statistics", label: "Estatísticas" },
  { group: "Operação", href: "/admin/services", label: "Serviços" },
  { group: "Operação", href: "/admin/opening-hours", label: "Horário" },
  { group: "Configurações", href: "/admin/settings/site", label: "Perfil do estúdio" },
  { group: "Configurações", href: "/admin/account", label: "Conta" },
  { group: "Configurações", href: "/admin/billing", label: "Cobrança" },
  { group: "Configurações", href: "/admin/integrations", label: "Integrações" },
  { group: "CRM", href: "/admin/clients", label: "Clientes" },
];

const pl: AdminNavItem[] = [
  { group: "Rezerwacje", href: "/admin/calendar", label: "Kalendarz" },
  { group: "Rezerwacje", href: "/admin/statistics", label: "Statystyki" },
  { group: "Operacje", href: "/admin/services", label: "Usługi" },
  { group: "Operacje", href: "/admin/opening-hours", label: "Godziny otwarcia" },
  { group: "Ustawienia", href: "/admin/settings/site", label: "Profil studia" },
  { group: "Ustawienia", href: "/admin/account", label: "Konto" },
  { group: "Ustawienia", href: "/admin/billing", label: "Płatności" },
  { group: "Ustawienia", href: "/admin/integrations", label: "Integracje" },
  { group: "CRM", href: "/admin/clients", label: "Klienci" },
];

const byLocale: Record<AppLocale, AdminNavItem[]> = {
  cs,
  en,
  uk,
  ru,
  de,
  fr,
  es,
  "pt-BR": ptBR,
  pl,
};

export function adminNav(locale: AppLocale): AdminNavItem[] {
  return byLocale[locale] ?? en;
}

/** @deprecated Use adminNav(locale) */
export const ADMIN_NAV = uk;
