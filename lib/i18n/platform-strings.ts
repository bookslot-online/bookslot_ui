import type { AppLocale } from "./locales";
import { professionLabels } from "./platform-professions";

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
  heroServices: readonly [string, string, string];
  priceTitle: string;
  priceLabel: string;
  priceAmount: string;
  pricePeriod: string;
  priceBody: string;
  priceIncluded: string;
  priceNote: string;
  priceNoCard: string;
  priceTrial: string;
  footerTagline: string;
  footerColProduct: string;
  footerColAudience: string;
  footerAudienceBlurb: string;
  footerColAccount: string;
  footerRights: string;
  heroBook: string;
  heroToday: string;
  heroDays: readonly string[];
  menuGuest: string;
  menuAccount: string;
  menuStudioProfile: string;
  menuCalendar: string;
  menuServices: string;
  menuOpeningHours: string;
  menuClients: string;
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

const en: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Create a site",
  navLogin: "Log in",
  title: "A professional website with your name on it",
  subtitle:
    "Services, photos, and a link your clients can open. It lives on your own subdomain of bookslot.online",
  heroCta: "Create a site",
  heroSecondary: "View the demo",
  nichesTitle: "Who it’s for",
  niches: professionLabels("en"),
  heroServices: ["Haircut", "Color", "Blow-dry"],
  priceTitle: "What it costs",
  priceLabel: "One plan",
  priceAmount: "$10",
  pricePeriod: "/ month",
  priceBody: "Keeps your business live",
  priceIncluded: "Every feature on Bookslot is included",
  priceNote: "10 € · 250 Kč · 500 ₴",
  priceNoCard: "A card is not required to publish",
  priceTrial: "14 days after you publish, then billed monthly",
  footerTagline: "Your site, under your name",
  footerColProduct: "Product",
  footerColAudience: "Who it’s for",
  footerAudienceBlurb: "Anyone who offers services",
  footerColAccount: "Account",
  footerRights: "All rights reserved.",
  heroBook: "Book",
  heroToday: "Today",
  heroDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  menuGuest: "Guest",
  menuAccount: "Account",
  menuStudioProfile: "Studio profile",
  menuCalendar: "Calendar",
  menuServices: "Services",
  menuOpeningHours: "Opening hours",
  menuClients: "Clients",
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

const ru: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Создать сайт",
  navLogin: "Войти",
  title: "Профессиональный сайт с вашим именем",
  subtitle:
    "Услуги, фото и ссылка, которую открывают клиенты. Страница живёт на вашем субдомене bookslot.online",
  heroCta: "Создать сайт",
  heroSecondary: "Посмотреть демо",
  nichesTitle: "Кому подойдёт",
  niches: professionLabels("ru"),
  heroServices: ["Стрижка", "Окрашивание", "Укладка"],
  priceTitle: "Сколько это стоит",
  priceLabel: "Один тариф",
  priceAmount: "500 ₴",
  pricePeriod: "/ месяц",
  priceBody: "Держит ваш бизнес онлайн",
  priceIncluded: "Все функции Bookslot уже в тарифе",
  priceNote: "10 $ · 10 € · 250 Kč",
  priceNoCard: "Карта не нужна, чтобы опубликовать сайт",
  priceTrial: "14 дней после публикации, далее ежемесячная оплата",
  footerTagline: "Ваш сайт под вашим именем",
  footerColProduct: "Продукт",
  footerColAudience: "Кому подойдёт",
  footerAudienceBlurb: "Всем, кто оказывает услуги",
  footerColAccount: "Аккаунт",
  footerRights: "Все права защищены.",
  heroBook: "Запись",
  heroToday: "Сегодня",
  heroDays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  menuGuest: "Гость",
  menuAccount: "Аккаунт",
  menuStudioProfile: "Профиль студии",
  menuCalendar: "Календарь",
  menuServices: "Услуги",
  menuOpeningHours: "Часы работы",
  menuClients: "Клиенты",
  menuSecurity: "Безопасность",
  menuBilling: "Оплата",
  menuStatistics: "Статистика",
  menuViewSite: "Мой сайт",
  menuOnboarding: "Онбординг",
  menuLogin: "Войти",
  menuRegister: "Создать аккаунт",
  menuLogout: "Выйти",
  language: "Язык",
  themeSystem: "Система",
  themeLight: "Светлая",
  themeDark: "Тёмная",
};

const uk: PlatformCopy = {
  brandLabel: "Bookslot",
  navCta: "Створити сайт",
  navLogin: "Увійти",
  title: "Професійний сайт з вашим ім’ям",
  subtitle:
    "Послуги, фото і посилання, яке відкривають клієнти. Сторінка живе на вашому субдомені bookslot.online",
  heroCta: "Створити сайт",
  heroSecondary: "Подивитись демо",
  nichesTitle: "Кому підійде",
  niches: professionLabels("uk"),
  heroServices: ["Стрижка", "Фарбування", "Укладка"],
  priceTitle: "Скільки це коштує",
  priceLabel: "Один тариф",
  priceAmount: "500 ₴",
  pricePeriod: "/ місяць",
  priceBody: "Тримає ваш бізнес онлайн",
  priceIncluded: "Усі функції Bookslot уже в тарифі",
  priceNote: "10 $ · 10 € · 250 Kč",
  priceNoCard: "Картка не потрібна, щоб опублікувати сайт",
  priceTrial: "14 днів після публікації, далі щомісячна оплата",
  footerTagline: "Ваш сайт під вашим ім’ям",
  footerColProduct: "Продукт",
  footerColAudience: "Кому підійде",
  footerAudienceBlurb: "Усім, хто надає послуги",
  footerColAccount: "Акаунт",
  footerRights: "Усі права захищено.",
  heroBook: "Запис",
  heroToday: "Сьогодні",
  heroDays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
  menuGuest: "Гість",
  menuAccount: "Акаунт",
  menuStudioProfile: "Профіль студії",
  menuCalendar: "Календар",
  menuServices: "Послуги",
  menuOpeningHours: "Години роботи",
  menuClients: "Клієнти",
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
  title: "Profesionální web s vaším jménem",
  subtitle:
    "Služby, fotky a odkaz, který klienti otevřou. Stránka žije na vaší subdoméně bookslot.online",
  heroCta: "Vytvořit web",
  heroSecondary: "Zobrazit demo",
  nichesTitle: "Pro koho to je",
  niches: professionLabels("cs"),
  heroServices: ["Střih", "Barvení", "Foukaná"],
  priceTitle: "Kolik to stojí",
  priceLabel: "Jeden tarif",
  priceAmount: "250 Kč",
  pricePeriod: "/ měsíc",
  priceBody: "Váš byznys zůstává online",
  priceIncluded: "Každá funkce Bookslot je v tarifu",
  priceNote: "10 $ · 10 € · 500 ₴",
  priceNoCard: "Karta není potřeba k publikování",
  priceTrial: "14 dní po zveřejnění, pak měsíční platba",
  footerTagline: "Váš web pod vaším jménem",
  footerColProduct: "Produkt",
  footerColAudience: "Pro koho",
  footerAudienceBlurb: "Pro všechny, kdo poskytují služby",
  footerColAccount: "Účet",
  footerRights: "Všechna práva vyhrazena.",
  heroBook: "Rezervovat",
  heroToday: "Dnes",
  heroDays: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
  menuGuest: "Host",
  menuAccount: "Účet",
  menuStudioProfile: "Profil studia",
  menuCalendar: "Kalendář",
  menuServices: "Služby",
  menuOpeningHours: "Otevírací doba",
  menuClients: "Klienti",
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
  title: "Eine professionelle Website mit Ihrem Namen",
  subtitle:
    "Leistungen, Fotos und ein Link, den Ihre Kunden öffnen. Die Seite lebt auf Ihrer Subdomain von bookslot.online",
  heroCta: "Website erstellen",
  heroSecondary: "Demo ansehen",
  nichesTitle: "Für wen",
  niches: professionLabels("de"),
  heroServices: ["Schnitt", "Farbe", "Föhnen"],
  priceTitle: "Was es kostet",
  priceLabel: "Ein Tarif",
  priceAmount: "10 €",
  pricePeriod: "/ Monat",
  priceBody: "Ihr Business bleibt live",
  priceIncluded: "Alle Funktionen von Bookslot sind enthalten",
  priceNote: "10 $ · 250 Kč · 500 ₴",
  priceNoCard: "Eine Karte ist zum Veröffentlichen nicht nötig",
  priceTrial: "14 Tage nach der Veröffentlichung, danach monatliche Abrechnung",
  footerTagline: "Ihre Website unter Ihrem Namen",
  footerColProduct: "Produkt",
  footerColAudience: "Für wen",
  footerAudienceBlurb: "Für alle, die Dienstleistungen anbieten",
  footerColAccount: "Konto",
  footerRights: "Alle Rechte vorbehalten.",
  heroBook: "Buchen",
  heroToday: "Heute",
  heroDays: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  menuGuest: "Gast",
  menuAccount: "Konto",
  menuStudioProfile: "Studio-Profil",
  menuCalendar: "Kalender",
  menuServices: "Leistungen",
  menuOpeningHours: "Öffnungszeiten",
  menuClients: "Kunden",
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
  title: "Un site professionnel à votre nom",
  subtitle:
    "Prestations, photos et un lien que vos clients ouvrent. La page vit sur votre sous-domaine bookslot.online",
  heroCta: "Créer un site",
  heroSecondary: "Voir la démo",
  nichesTitle: "Pour qui",
  niches: professionLabels("fr"),
  heroServices: ["Coupe", "Couleur", "Brushing"],
  priceTitle: "Ce que ça coûte",
  priceLabel: "Un tarif",
  priceAmount: "10 €",
  pricePeriod: "/ mois",
  priceBody: "Votre activité reste en ligne",
  priceIncluded: "Toutes les fonctionnalités Bookslot sont incluses",
  priceNote: "10 $ · 250 Kč · 500 ₴",
  priceNoCard: "Une carte n’est pas requise pour publier",
  priceTrial: "14 jours après la publication, puis facturation mensuelle",
  footerTagline: "Votre site, à votre nom",
  footerColProduct: "Produit",
  footerColAudience: "Pour qui",
  footerAudienceBlurb: "Pour tous ceux qui proposent des services",
  footerColAccount: "Compte",
  footerRights: "Tous droits réservés.",
  heroBook: "Réserver",
  heroToday: "Aujourd’hui",
  heroDays: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
  menuGuest: "Invité",
  menuAccount: "Compte",
  menuStudioProfile: "Profil du studio",
  menuCalendar: "Calendrier",
  menuServices: "Prestations",
  menuOpeningHours: "Horaires",
  menuClients: "Clients",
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
  ru,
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
