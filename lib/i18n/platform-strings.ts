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
  priceBody: string;
  footerTagline: string;
  menuGuest: string;
  menuAccount: string;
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
  brandLabel: "bookslot",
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
  priceLabel: "Early access",
  priceBody:
    "Tariffs are coming. Early access lets you build and publish a site now. Payment will be introduced later.",
  footerTagline: "A booking site on your own subdomain.",
  menuGuest: "Guest",
  menuAccount: "Account",
  menuLogin: "Log in",
  menuRegister: "Create account",
  menuLogout: "Log out",
  language: "Language",
  themeSystem: "System",
  themeLight: "Light",
  themeDark: "Dark",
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
  priceLabel: "Ранній доступ",
  priceBody:
    "Тарифи з’являться пізніше. Зараз — ранній доступ: можна зібрати й опублікувати сайт. Оплату запровадимо згодом.",
  footerTagline: "Сайт запису на вашому субдомені.",
  menuGuest: "Гість",
  menuAccount: "Акаунт",
  menuLogin: "Увійти",
  menuRegister: "Створити акаунт",
  menuLogout: "Вийти",
  language: "Мова",
  themeSystem: "Система",
  themeLight: "Світла",
  themeDark: "Темна",
};

const cs: PlatformCopy = {
  brandLabel: "bookslot",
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
  priceLabel: "Raný přístup",
  priceBody:
    "Tarify přijdou. Teď je raný přístup: můžete si postavit a publikovat web. Platbu zavedeme později.",
  footerTagline: "Rezervační web na vaší subdoméně.",
  menuGuest: "Host",
  menuAccount: "Účet",
  menuLogin: "Přihlásit se",
  menuRegister: "Vytvořit účet",
  menuLogout: "Odhlásit se",
  language: "Jazyk",
  themeSystem: "Systém",
  themeLight: "Světlý",
  themeDark: "Tmavý",
};

const de: PlatformCopy = {
  brandLabel: "bookslot",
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
  priceLabel: "Früher Zugang",
  priceBody:
    "Tarife folgen. Im Early Access können Sie jetzt eine Website aufbauen und veröffentlichen. Zahlung wird später eingeführt.",
  footerTagline: "Eine Buchungsseite auf Ihrer Subdomain.",
  menuGuest: "Gast",
  menuAccount: "Konto",
  menuLogin: "Anmelden",
  menuRegister: "Konto erstellen",
  menuLogout: "Abmelden",
  language: "Sprache",
  themeSystem: "System",
  themeLight: "Hell",
  themeDark: "Dunkel",
};

const fr: PlatformCopy = {
  brandLabel: "bookslot",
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
  priceLabel: "Accès anticipé",
  priceBody:
    "Les tarifs arriveront. L’accès anticipé permet de créer et publier un site dès maintenant. Le paiement sera introduit plus tard.",
  footerTagline: "Un site de réservation sur votre sous-domaine.",
  menuGuest: "Invité",
  menuAccount: "Compte",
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
