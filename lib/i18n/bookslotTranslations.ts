import type { AppLocale } from "./locales";

export type BookslotAdminTranslations = {
  calendar: string;
  week: string;
  list: string;
  workspace: string;
  status: string;
  statusAll: string;
  statusPending: string;
  statusConfirmed: string;
  statusCancelled: string;
  statusNoShow: string;
  noReservations: string;
  confirm: string;
  cancel: string;
  weekdays: readonly [string, string, string, string, string, string, string];
  weekdaysShort: readonly [string, string, string, string, string, string, string];
  gallery: string;
  imagePath: string;
  caption: string;
  addToGallery: string;
  deleteGalleryConfirm: string;
  delete: string;
  openingHours: string;
  saved: string;
  closed: string;
  from: string;
  to: string;
  saveHours: string;
  hourLineClosed: string;
  salonProfile: string;
  subdomain: string;
  salonName: string;
  about: string;
  phone: string;
  instagram: string;
  instagramPlaceholder: string;
  accentColor: string;
  customHex: string;
  buttonPreview: string;
  book: string;
  heroImage: string;
  saveProfile: string;
  services: string;
  servicesHint: string;
  serviceName: string;
  price: string;
  minutes: string;
  addService: string;
  deleteServiceConfirm: string;
  hidden: string;
};

export type BookslotTranslations = {
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    identifier: string;
    password: string;
    submit: string;
    mfaTitle: string;
    mfaSubmit: string;
    registerLink: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    adminTitle: string;
  };
  admin: BookslotAdminTranslations;
};

const adminCs: BookslotAdminTranslations = {
  calendar: "Kalendář",
  week: "Týden",
  list: "Seznam",
  workspace: "Workspace",
  status: "Stav",
  statusAll: "Vše",
  statusPending: "Čeká",
  statusConfirmed: "Potvrzeno",
  statusCancelled: "Zrušeno",
  statusNoShow: "No-show",
  noReservations: "Žádné rezervace v tomto období.",
  confirm: "Potvrdit",
  cancel: "Zrušit",
  weekdays: ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"],
  weekdaysShort: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
  gallery: "Galerie",
  imagePath: "Cesta k obrázku (URL)",
  caption: "Popisek",
  addToGallery: "Přidat do galerie",
  deleteGalleryConfirm: "Smazat položku galerie?",
  delete: "Smazat",
  openingHours: "Otevírací doba",
  saved: "Uloženo.",
  closed: "Zavřeno",
  from: "Od",
  to: "Do",
  saveHours: "Uložit hodiny",
  hourLineClosed: "zavřeno",
  salonProfile: "Profil salonu",
  subdomain: "Subdoména",
  salonName: "Název",
  about: "O mně",
  phone: "Telefon (E.164)",
  instagram: "Instagram",
  instagramPlaceholder: "handle bez @",
  accentColor: "Accent barva (brand na storefrontu)",
  customHex: "Vlastní hex",
  buttonPreview: "Náhled tlačítka",
  book: "Rezervovat",
  heroImage: "Hero obrázek (URL/path)",
  saveProfile: "Uložit profil",
  services: "Služby",
  servicesHint: "CRUD přes",
  serviceName: "Název",
  price: "Cena",
  minutes: "Minuty",
  addService: "Přidat službu",
  deleteServiceConfirm: "Smazat službu?",
  hidden: "skryto",
};

const adminEn: BookslotAdminTranslations = {
  calendar: "Calendar",
  week: "Week",
  list: "List",
  workspace: "Workspace",
  status: "Status",
  statusAll: "All",
  statusPending: "Pending",
  statusConfirmed: "Confirmed",
  statusCancelled: "Cancelled",
  statusNoShow: "No-show",
  noReservations: "No reservations in this period.",
  confirm: "Confirm",
  cancel: "Cancel",
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  weekdaysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  gallery: "Gallery",
  imagePath: "Image path (URL)",
  caption: "Caption",
  addToGallery: "Add to gallery",
  deleteGalleryConfirm: "Delete this gallery item?",
  delete: "Delete",
  openingHours: "Opening hours",
  saved: "Saved.",
  closed: "Closed",
  from: "From",
  to: "To",
  saveHours: "Save hours",
  hourLineClosed: "closed",
  salonProfile: "Salon profile",
  subdomain: "Subdomain",
  salonName: "Name",
  about: "About",
  phone: "Phone (E.164)",
  instagram: "Instagram",
  instagramPlaceholder: "handle without @",
  accentColor: "Accent color (brand on the storefront)",
  customHex: "Custom hex",
  buttonPreview: "Button preview",
  book: "Book",
  heroImage: "Hero image (URL/path)",
  saveProfile: "Save profile",
  services: "Services",
  servicesHint: "CRUD via",
  serviceName: "Name",
  price: "Price",
  minutes: "Minutes",
  addService: "Add service",
  deleteServiceConfirm: "Delete this service?",
  hidden: "hidden",
};

const adminUk: BookslotAdminTranslations = {
  calendar: "Календар",
  week: "Тиждень",
  list: "Список",
  workspace: "Workspace",
  status: "Статус",
  statusAll: "Усі",
  statusPending: "Очікує",
  statusConfirmed: "Підтверджено",
  statusCancelled: "Скасовано",
  statusNoShow: "No-show",
  noReservations: "Немає бронювань за цей період.",
  confirm: "Підтвердити",
  cancel: "Скасувати",
  weekdays: ["Понеділок", "Вівторок", "Середа", "Четвер", "П’ятниця", "Субота", "Неділя"],
  weekdaysShort: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
  gallery: "Галерея",
  imagePath: "Шлях до зображення (URL)",
  caption: "Підпис",
  addToGallery: "Додати в галерею",
  deleteGalleryConfirm: "Видалити елемент галереї?",
  delete: "Видалити",
  openingHours: "Години роботи",
  saved: "Збережено.",
  closed: "Вихідний",
  from: "З",
  to: "До",
  saveHours: "Зберегти години",
  hourLineClosed: "зачинено",
  salonProfile: "Профіль салону",
  subdomain: "Піддомен",
  salonName: "Назва",
  about: "Про мене",
  phone: "Телефон (E.164)",
  instagram: "Instagram",
  instagramPlaceholder: "нік без @",
  accentColor: "Колір акценту (бренд на вітрині)",
  customHex: "Власний hex",
  buttonPreview: "Перегляд кнопки",
  book: "Забронювати",
  heroImage: "Hero зображення (URL/path)",
  saveProfile: "Зберегти профіль",
  services: "Послуги",
  servicesHint: "CRUD через",
  serviceName: "Назва",
  price: "Ціна",
  minutes: "Хвилини",
  addService: "Додати послугу",
  deleteServiceConfirm: "Видалити послугу?",
  hidden: "приховано",
};

const adminDe: BookslotAdminTranslations = {
  calendar: "Kalender",
  week: "Woche",
  list: "Liste",
  workspace: "Workspace",
  status: "Status",
  statusAll: "Alle",
  statusPending: "Ausstehend",
  statusConfirmed: "Bestätigt",
  statusCancelled: "Storniert",
  statusNoShow: "No-show",
  noReservations: "Keine Reservierungen in diesem Zeitraum.",
  confirm: "Bestätigen",
  cancel: "Stornieren",
  weekdays: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
  weekdaysShort: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  gallery: "Galerie",
  imagePath: "Bildpfad (URL)",
  caption: "Beschriftung",
  addToGallery: "Zur Galerie hinzufügen",
  deleteGalleryConfirm: "Galerieeintrag löschen?",
  delete: "Löschen",
  openingHours: "Öffnungszeiten",
  saved: "Gespeichert.",
  closed: "Geschlossen",
  from: "Von",
  to: "Bis",
  saveHours: "Zeiten speichern",
  hourLineClosed: "geschlossen",
  salonProfile: "Salonprofil",
  subdomain: "Subdomain",
  salonName: "Name",
  about: "Über mich",
  phone: "Telefon (E.164)",
  instagram: "Instagram",
  instagramPlaceholder: "Handle ohne @",
  accentColor: "Akzentfarbe (Marke im Storefront)",
  customHex: "Eigenes Hex",
  buttonPreview: "Button-Vorschau",
  book: "Buchen",
  heroImage: "Hero-Bild (URL/Pfad)",
  saveProfile: "Profil speichern",
  services: "Leistungen",
  servicesHint: "CRUD über",
  serviceName: "Name",
  price: "Preis",
  minutes: "Minuten",
  addService: "Leistung hinzufügen",
  deleteServiceConfirm: "Diese Leistung löschen?",
  hidden: "ausgeblendet",
};

const adminFr: BookslotAdminTranslations = {
  calendar: "Calendrier",
  week: "Semaine",
  list: "Liste",
  workspace: "Workspace",
  status: "Statut",
  statusAll: "Tous",
  statusPending: "En attente",
  statusConfirmed: "Confirmé",
  statusCancelled: "Annulé",
  statusNoShow: "No-show",
  noReservations: "Aucune réservation sur cette période.",
  confirm: "Confirmer",
  cancel: "Annuler",
  weekdays: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  weekdaysShort: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
  gallery: "Galerie",
  imagePath: "Chemin de l’image (URL)",
  caption: "Légende",
  addToGallery: "Ajouter à la galerie",
  deleteGalleryConfirm: "Supprimer cet élément de la galerie ?",
  delete: "Supprimer",
  openingHours: "Horaires",
  saved: "Enregistré.",
  closed: "Fermé",
  from: "De",
  to: "À",
  saveHours: "Enregistrer les horaires",
  hourLineClosed: "fermé",
  salonProfile: "Profil du salon",
  subdomain: "Sous-domaine",
  salonName: "Nom",
  about: "À propos",
  phone: "Téléphone (E.164)",
  instagram: "Instagram",
  instagramPlaceholder: "identifiant sans @",
  accentColor: "Couleur d’accent (marque sur la vitrine)",
  customHex: "Hex personnalisé",
  buttonPreview: "Aperçu du bouton",
  book: "Réserver",
  heroImage: "Image hero (URL/chemin)",
  saveProfile: "Enregistrer le profil",
  services: "Prestations",
  servicesHint: "CRUD via",
  serviceName: "Nom",
  price: "Prix",
  minutes: "Minutes",
  addService: "Ajouter une prestation",
  deleteServiceConfirm: "Supprimer cette prestation ?",
  hidden: "masqué",
};

const cs: BookslotTranslations = {
  auth: {
    loginTitle: "Přihlášení staff",
    loginSubtitle: "API: beauty_server",
    identifier: "E-mail nebo login",
    password: "Heslo",
    submit: "Přihlásit",
    mfaTitle: "MFA — zadejte kód",
    mfaSubmit: "Ověřit MFA",
    registerLink: "Registrace staff",
  },
  common: { loading: "Načítání…", save: "Uložit", cancel: "Zrušit", adminTitle: "bookslot admin" },
  admin: adminCs,
};

const en: BookslotTranslations = {
  auth: {
    loginTitle: "Staff login",
    loginSubtitle: "API: beauty_server",
    identifier: "Email or username",
    password: "Password",
    submit: "Sign in",
    mfaTitle: "MFA — enter code",
    mfaSubmit: "Verify MFA",
    registerLink: "Staff registration",
  },
  common: { loading: "Loading…", save: "Save", cancel: "Cancel", adminTitle: "bookslot admin" },
  admin: adminEn,
};

const uk: BookslotTranslations = {
  auth: {
    loginTitle: "Вхід staff",
    loginSubtitle: "API: beauty_server",
    identifier: "Email або логін",
    password: "Пароль",
    submit: "Увійти",
    mfaTitle: "MFA — код",
    mfaSubmit: "Підтвердити MFA",
    registerLink: "Реєстрація staff",
  },
  common: { loading: "Завантаження…", save: "Зберегти", cancel: "Скасувати", adminTitle: "bookslot admin" },
  admin: adminUk,
};

const de: BookslotTranslations = {
  ...en,
  admin: adminDe,
};

const fr: BookslotTranslations = {
  ...en,
  admin: adminFr,
};

const byLocale: Record<AppLocale, BookslotTranslations> = {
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

export function bookslotTranslations(locale: AppLocale): BookslotTranslations {
  return byLocale[locale] ?? uk;
}

export function intlLocale(locale: AppLocale): string {
  if (locale === "uk") return "uk-UA";
  if (locale === "ru") return "ru-RU";
  if (locale === "cs") return "cs-CZ";
  if (locale === "pt-BR") return "pt-BR";
  return locale;
}
