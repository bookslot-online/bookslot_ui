import type { AppLocale } from "./locales";

export type PlatformCopy = {
  brandLabel: string;
  navCta: string;
  navLogin: string;
  title: string;
  subtitle: string;
  heroCta: string;
  heroSecondary: string;
  nichesTitle: string;
  niches: readonly string[];
  priceTitle: string;
  priceLabel: string;
  priceAmount: string;
  pricePeriod: string;
  priceBody: string;
  priceNote: string;
  footerTagline: string;
  footerColProduct: string;
  footerColAudience: string;
  footerColAccount: string;
  footerRights: string;
  heroBook: string;
  heroToday: string;
  heroDays: readonly string[];
  menuGuest: string;
  menuAccount: string;
  menuCalendar: string;
  menuSecurity: string;
  menuBilling: string;
  menuStatistics: string;
  menuViewSite: string;
  menuOnboarding: string;
  menuLogin: string;
  menuRegister: string;
  menuLogout: string;
  language: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
};

const EN_NICHES = [
  "Manicure",
  "Pedicure",
  "Brows",
  "Lashes",
  "Makeup",
  "Hair",
  "Barber",
  "Massage",
  "Physio",
  "Tattoo",
  "Photo",
  "Video",
  "Tutor",
  "Coach",
  "Yoga",
  "Psychologist",
  "Nutritionist",
  "Music teacher",
  "Lawyer consult",
] as const;

const en: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Create a site",
  navLogin: "Log in",
  title: "A booking website you publish yourself",
  subtitle:
    "Services, photos, and a link your clients can open. It lives on your own subdomain of bookslot.online.",
  heroCta: "Create a site",
  heroSecondary: "View the demo",
  nichesTitle: "Who it’s for",
  niches: EN_NICHES,
  priceTitle: "What it costs",
  priceLabel: "One plan",
  priceAmount: "$10",
  pricePeriod: "/ month",
  priceBody: "Keeps your site live. Every feature on Bookslot is included.",
  priceNote: "10 € · 250 Kč · 500 ₴",
  footerTagline: "A booking site on your own subdomain.",
  footerColProduct: "Product",
  footerColAudience: "Who it’s for",
  footerColAccount: "Account",
  footerRights: "All rights reserved.",
  heroBook: "Book",
  heroToday: "Today",
  heroDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  menuGuest: "Guest",
  menuAccount: "Account",
  menuCalendar: "Calendar",
  menuSecurity: "Security",
  menuBilling: "Billing",
  menuStatistics: "Statistics",
  menuViewSite: "View my site",
  menuOnboarding: "Onboarding",
  menuLogin: "Log in",
  menuRegister: "Create account",
  menuLogout: "Log out",
  language: "Language",
  themeSystem: "System",
  themeLight: "Light",
  themeDark: "Dark",
};

const uk: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Створити сайт",
  navLogin: "Увійти",
  title: "Сайт запису, який ви публікуєте самі",
  subtitle:
    "Послуги, фото і посилання, яке відкривають клієнти. Сторінка живе на вашому субдомені bookslot.online.",
  heroCta: "Створити сайт",
  heroSecondary: "Подивитись демо",
  nichesTitle: "Кому підійде",
  niches: [
    "Манікюр",
    "Педикюр",
    "Брови",
    "Вії",
    "Макіяж",
    "Волосся",
    "Барбер",
    "Масаж",
    "Фізіотерапія",
    "Тату",
    "Фото",
    "Відео",
    "Репетитор",
    "Коуч",
    "Йога",
    "Психолог",
    "Нутриціолог",
    "Викладач музики",
    "Юридична консультація",
  ],
  priceTitle: "Скільки це коштує",
  priceLabel: "Один тариф",
  priceAmount: "500 ₴",
  pricePeriod: "/ місяць",
  priceBody: "Сайт працює, і є доступ до всіх функцій на платформі.",
  priceNote: "10 $ · 10 € · 250 Kč",
  footerTagline: "Сайт запису на вашому субдомені.",
  footerColProduct: "Продукт",
  footerColAudience: "Кому підійде",
  footerColAccount: "Акаунт",
  footerRights: "Усі права захищено.",
  heroBook: "Запис",
  heroToday: "Сьогодні",
  heroDays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
  menuGuest: "Гість",
  menuAccount: "Акаунт",
  menuCalendar: "Календар",
  menuSecurity: "Безпека",
  menuBilling: "Оплата",
  menuStatistics: "Статистика",
  menuViewSite: "Мій сайт",
  menuOnboarding: "Онбординг",
  menuLogin: "Увійти",
  menuRegister: "Створити акаунт",
  menuLogout: "Вийти",
  language: "Мова",
  themeSystem: "Система",
  themeLight: "Світла",
  themeDark: "Темна",
};

const cs: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Vytvořit web",
  navLogin: "Přihlásit se",
  title: "Rezervační web, který si publikujete sami",
  subtitle:
    "Služby, fotky a odkaz, který klienti otevřou. Stránka žije na vaší subdoméně bookslot.online.",
  heroCta: "Vytvořit web",
  heroSecondary: "Zobrazit demo",
  nichesTitle: "Pro koho to je",
  niches: [
    "Manikúra",
    "Pedikúra",
    "Obočí",
    "Řasy",
    "Make-up",
    "Vlasy",
    "Barber",
    "Masáž",
    "Fyzioterapie",
    "Tetování",
    "Foto",
    "Video",
    "Doučování",
    "Kouč",
    "Jóga",
    "Psycholog",
    "Výživový poradce",
    "Učitel hudby",
    "Právní konzultace",
  ],
  priceTitle: "Kolik to stojí",
  priceLabel: "Jeden tarif",
  priceAmount: "250 Kč",
  pricePeriod: "/ měsíc",
  priceBody: "Web běží a máte přístup ke všem funkcím na platformě.",
  priceNote: "10 $ · 10 € · 500 ₴",
  footerTagline: "Rezervační web na vaší subdoméně.",
  footerColProduct: "Produkt",
  footerColAudience: "Pro koho",
  footerColAccount: "Účet",
  footerRights: "Všechna práva vyhrazena.",
  heroBook: "Rezervovat",
  heroToday: "Dnes",
  heroDays: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
  menuGuest: "Host",
  menuAccount: "Účet",
  menuCalendar: "Kalendář",
  menuSecurity: "Zabezpečení",
  menuBilling: "Fakturace",
  menuStatistics: "Statistika",
  menuViewSite: "Zobrazit můj web",
  menuOnboarding: "Onboarding",
  menuLogin: "Přihlásit se",
  menuRegister: "Vytvořit účet",
  menuLogout: "Odhlásit se",
  language: "Jazyk",
  themeSystem: "Systém",
  themeLight: "Světlý",
  themeDark: "Tmavý",
};

const de: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Website erstellen",
  navLogin: "Anmelden",
  title: "Eine Buchungswebsite, die Sie selbst veröffentlichen",
  subtitle:
    "Leistungen, Fotos und ein Link, den Ihre Kunden öffnen. Die Seite lebt auf Ihrer Subdomain von bookslot.online.",
  heroCta: "Website erstellen",
  heroSecondary: "Demo ansehen",
  nichesTitle: "Für wen",
  niches: [
    "Maniküre",
    "Pediküre",
    "Augenbrauen",
    "Wimpern",
    "Make-up",
    "Haare",
    "Barber",
    "Massage",
    "Physiotherapie",
    "Tattoo",
    "Foto",
    "Video",
    "Nachhilfe",
    "Coach",
    "Yoga",
    "Psychologe",
    "Ernährungsberatung",
    "Musikunterricht",
    "Rechtsberatung",
  ],
  priceTitle: "Was es kostet",
  priceLabel: "Ein Tarif",
  priceAmount: "10 €",
  pricePeriod: "/ Monat",
  priceBody: "Die Website bleibt online — alle Funktionen der Plattform sind enthalten.",
  priceNote: "10 $ · 250 Kč · 500 ₴",
  footerTagline: "Eine Buchungsseite auf Ihrer Subdomain.",
  footerColProduct: "Produkt",
  footerColAudience: "Für wen",
  footerColAccount: "Konto",
  footerRights: "Alle Rechte vorbehalten.",
  heroBook: "Buchen",
  heroToday: "Heute",
  heroDays: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  menuGuest: "Gast",
  menuAccount: "Konto",
  menuCalendar: "Kalender",
  menuSecurity: "Sicherheit",
  menuBilling: "Abrechnung",
  menuStatistics: "Statistik",
  menuViewSite: "Meine Website",
  menuOnboarding: "Onboarding",
  menuLogin: "Anmelden",
  menuRegister: "Konto erstellen",
  menuLogout: "Abmelden",
  language: "Sprache",
  themeSystem: "System",
  themeLight: "Hell",
  themeDark: "Dunkel",
};

const fr: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Créer un site",
  navLogin: "Connexion",
  title: "Un site de réservation que vous publiez vous-même",
  subtitle:
    "Prestations, photos et un lien que vos clients ouvrent. La page vit sur votre sous-domaine bookslot.online.",
  heroCta: "Créer un site",
  heroSecondary: "Voir la démo",
  nichesTitle: "Pour qui",
  niches: [
    "Manucure",
    "Pédicure",
    "Sourcils",
    "Cils",
    "Maquillage",
    "Cheveux",
    "Barbier",
    "Massage",
    "Kinésithérapie",
    "Tatouage",
    "Photo",
    "Vidéo",
    "Cours particuliers",
    "Coach",
    "Yoga",
    "Psychologue",
    "Nutritionniste",
    "Professeur de musique",
    "Consultation juridique",
  ],
  priceTitle: "Ce que ça coûte",
  priceLabel: "Un tarif",
  priceAmount: "10 €",
  pricePeriod: "/ mois",
  priceBody: "Le site reste en ligne, avec toutes les fonctionnalités de la plateforme.",
  priceNote: "10 $ · 250 Kč · 500 ₴",
  footerTagline: "Un site de réservation sur votre sous-domaine.",
  footerColProduct: "Produit",
  footerColAudience: "Pour qui",
  footerColAccount: "Compte",
  footerRights: "Tous droits réservés.",
  heroBook: "Réserver",
  heroToday: "Aujourd’hui",
  heroDays: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
  menuGuest: "Invité",
  menuAccount: "Compte",
  menuCalendar: "Calendrier",
  menuSecurity: "Sécurité",
  menuBilling: "Facturation",
  menuStatistics: "Statistiques",
  menuViewSite: "Voir mon site",
  menuOnboarding: "Onboarding",
  menuLogin: "Connexion",
  menuRegister: "Créer un compte",
  menuLogout: "Déconnexion",
  language: "Langue",
  themeSystem: "Système",
  themeLight: "Clair",
  themeDark: "Sombre",
};

const byLocale: Partial<Record<AppLocale, PlatformCopy>> = {
  en,
  uk,
  ru: uk,
  de,
  fr,
  es: en,
  "pt-BR": en,
  cs,
  pl: uk,
};

export function platformStrings(locale: AppLocale): PlatformCopy {
  return byLocale[locale] ?? byLocale.uk ?? byLocale.en ?? en;
}
