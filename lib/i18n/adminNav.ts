import type { AppLocale } from "./locales";

export type AdminNavItem = { href: string; label: string; group: string };

const cs: AdminNavItem[] = [
  { group: "Přehled", href: "/admin/calendar", label: "Kalendář" },
  { group: "Přehled", href: "/admin/statistics", label: "Statistiky" },
  { group: "O studiu", href: "/admin/settings/site", label: "Profil studia" },
  { group: "O studiu", href: "/admin/services", label: "Služby" },
  { group: "O studiu", href: "/admin/opening-hours", label: "Otevírací doba" },
  { group: "Nastavení", href: "/admin/account", label: "Účet" },
  { group: "Nastavení", href: "/admin/billing", label: "Fakturace" },
  { group: "Nastavení", href: "/admin/integrations", label: "Integrace" },
  { group: "CRM", href: "/admin/clients", label: "Klienti" },
];

const en: AdminNavItem[] = [
  { group: "Overview", href: "/admin/calendar", label: "Calendar" },
  { group: "Overview", href: "/admin/statistics", label: "Statistics" },
  { group: "About studio", href: "/admin/settings/site", label: "Studio profile" },
  { group: "About studio", href: "/admin/services", label: "Services" },
  { group: "About studio", href: "/admin/opening-hours", label: "Opening hours" },
  { group: "Settings", href: "/admin/account", label: "Account" },
  { group: "Settings", href: "/admin/billing", label: "Billing" },
  { group: "Settings", href: "/admin/integrations", label: "Integrations" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
];

const uk: AdminNavItem[] = [
  { group: "Огляд", href: "/admin/calendar", label: "Календар" },
  { group: "Огляд", href: "/admin/statistics", label: "Статистика" },
  { group: "Про студію", href: "/admin/settings/site", label: "Профіль студії" },
  { group: "Про студію", href: "/admin/services", label: "Послуги" },
  { group: "Про студію", href: "/admin/opening-hours", label: "Години роботи" },
  { group: "Налаштування", href: "/admin/account", label: "Акаунт" },
  { group: "Налаштування", href: "/admin/billing", label: "Оплата" },
  { group: "Налаштування", href: "/admin/integrations", label: "Інтеграції" },
  { group: "CRM", href: "/admin/clients", label: "Клієнти" },
];

const ru: AdminNavItem[] = [
  { group: "Обзор", href: "/admin/calendar", label: "Календарь" },
  { group: "Обзор", href: "/admin/statistics", label: "Статистика" },
  { group: "О студии", href: "/admin/settings/site", label: "Профиль студии" },
  { group: "О студии", href: "/admin/services", label: "Услуги" },
  { group: "О студии", href: "/admin/opening-hours", label: "Часы работы" },
  { group: "Настройки", href: "/admin/account", label: "Аккаунт" },
  { group: "Настройки", href: "/admin/billing", label: "Оплата" },
  { group: "Настройки", href: "/admin/integrations", label: "Интеграции" },
  { group: "CRM", href: "/admin/clients", label: "Клиенты" },
];

const de: AdminNavItem[] = [
  { group: "Überblick", href: "/admin/calendar", label: "Kalender" },
  { group: "Überblick", href: "/admin/statistics", label: "Statistik" },
  { group: "Übers Studio", href: "/admin/settings/site", label: "Studio-Profil" },
  { group: "Übers Studio", href: "/admin/services", label: "Leistungen" },
  { group: "Übers Studio", href: "/admin/opening-hours", label: "Öffnungszeiten" },
  { group: "Einstellungen", href: "/admin/account", label: "Konto" },
  { group: "Einstellungen", href: "/admin/billing", label: "Abrechnung" },
  { group: "Einstellungen", href: "/admin/integrations", label: "Integrationen" },
  { group: "CRM", href: "/admin/clients", label: "Kunden" },
];

const fr: AdminNavItem[] = [
  { group: "Aperçu", href: "/admin/calendar", label: "Calendrier" },
  { group: "Aperçu", href: "/admin/statistics", label: "Statistiques" },
  { group: "Le studio", href: "/admin/settings/site", label: "Profil du studio" },
  { group: "Le studio", href: "/admin/services", label: "Prestations" },
  { group: "Le studio", href: "/admin/opening-hours", label: "Horaires" },
  { group: "Paramètres", href: "/admin/account", label: "Compte" },
  { group: "Paramètres", href: "/admin/billing", label: "Facturation" },
  { group: "Paramètres", href: "/admin/integrations", label: "Intégrations" },
  { group: "CRM", href: "/admin/clients", label: "Clients" },
];

const es: AdminNavItem[] = [
  { group: "Resumen", href: "/admin/calendar", label: "Calendario" },
  { group: "Resumen", href: "/admin/statistics", label: "Estadísticas" },
  { group: "Tu estudio", href: "/admin/settings/site", label: "Perfil del estudio" },
  { group: "Tu estudio", href: "/admin/services", label: "Servicios" },
  { group: "Tu estudio", href: "/admin/opening-hours", label: "Horario" },
  { group: "Ajustes", href: "/admin/account", label: "Cuenta" },
  { group: "Ajustes", href: "/admin/billing", label: "Facturación" },
  { group: "Ajustes", href: "/admin/integrations", label: "Integraciones" },
  { group: "CRM", href: "/admin/clients", label: "Clientes" },
];

const ptBR: AdminNavItem[] = [
  { group: "Visão geral", href: "/admin/calendar", label: "Calendário" },
  { group: "Visão geral", href: "/admin/statistics", label: "Estatísticas" },
  { group: "Seu estúdio", href: "/admin/settings/site", label: "Perfil do estúdio" },
  { group: "Seu estúdio", href: "/admin/services", label: "Serviços" },
  { group: "Seu estúdio", href: "/admin/opening-hours", label: "Horário" },
  { group: "Configurações", href: "/admin/account", label: "Conta" },
  { group: "Configurações", href: "/admin/billing", label: "Cobrança" },
  { group: "Configurações", href: "/admin/integrations", label: "Integrações" },
  { group: "CRM", href: "/admin/clients", label: "Clientes" },
];

const pl: AdminNavItem[] = [
  { group: "Przegląd", href: "/admin/calendar", label: "Kalendarz" },
  { group: "Przegląd", href: "/admin/statistics", label: "Statystyki" },
  { group: "O studiu", href: "/admin/settings/site", label: "Profil studia" },
  { group: "O studiu", href: "/admin/services", label: "Usługi" },
  { group: "O studiu", href: "/admin/opening-hours", label: "Godziny otwarcia" },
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
