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

export type BookslotAccountTranslations = {
  userInformation: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phoneNumber: string;
  addEmail: string;
  changeEmail: string;
  addPhone: string;
  changePhone: string;
  newEmail: string;
  newPhone: string;
  sendCode: string;
  loading: string;
  saving: string;
  saved: string;
  loadFailed: string;
  saveFailed: string;
};

export type BookslotSecurityTranslations = {
  title: string;
  subtitle: string;
  loading: string;
  statusLabel: string;
  enabled: string;
  disabled: string;
  recoveryRemaining: string;
  enableTotp: string;
  startSetup: string;
  addToAuthenticator: string;
  otpauthLink: string;
  appCode: string;
  verifyEnable: string;
  recoveryCodes: string;
  disableTitle: string;
  currentCode: string;
  disable: string;
  setupFailed: string;
  verifyFailed: string;
  disableFailed: string;
  statusFailed: string;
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
  account: BookslotAccountTranslations;
  security: BookslotSecurityTranslations;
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

const accountEn: BookslotAccountTranslations = {
  userInformation: "User information",
  firstName: "First name",
  lastName: "Last name",
  emailAddress: "Email",
  phoneNumber: "Phone",
  addEmail: "Add email",
  changeEmail: "Change email",
  addPhone: "Add phone",
  changePhone: "Change phone",
  newEmail: "New email",
  newPhone: "New phone",
  sendCode: "Send code",
  loading: "Loading…",
  saving: "Saving…",
  saved: "Saved.",
  loadFailed: "Could not load your account.",
  saveFailed: "Could not save.",
};

const accountUk: BookslotAccountTranslations = {
  userInformation: "Інформація користувача",
  firstName: "Ім’я",
  lastName: "Прізвище",
  emailAddress: "Email",
  phoneNumber: "Телефон",
  addEmail: "Додати email",
  changeEmail: "Змінити email",
  addPhone: "Додати телефон",
  changePhone: "Змінити телефон",
  newEmail: "Новий email",
  newPhone: "Новий телефон",
  sendCode: "Надіслати код",
  loading: "Завантаження…",
  saving: "Збереження…",
  saved: "Збережено.",
  loadFailed: "Не вдалося завантажити акаунт.",
  saveFailed: "Не вдалося зберегти.",
};

const accountCs: BookslotAccountTranslations = {
  userInformation: "Informace o uživateli",
  firstName: "Jméno",
  lastName: "Příjmení",
  emailAddress: "E-mail",
  phoneNumber: "Telefon",
  addEmail: "Přidat e-mail",
  changeEmail: "Změnit e-mail",
  addPhone: "Přidat telefon",
  changePhone: "Změnit telefon",
  newEmail: "Nový e-mail",
  newPhone: "Nový telefon",
  sendCode: "Odeslat kód",
  loading: "Načítání…",
  saving: "Ukládání…",
  saved: "Uloženo.",
  loadFailed: "Účet se nepodařilo načíst.",
  saveFailed: "Uložení se nezdařilo.",
};

const accountDe: BookslotAccountTranslations = {
  userInformation: "Benutzerdaten",
  firstName: "Vorname",
  lastName: "Nachname",
  emailAddress: "E-Mail",
  phoneNumber: "Telefon",
  addEmail: "E-Mail hinzufügen",
  changeEmail: "E-Mail ändern",
  addPhone: "Telefon hinzufügen",
  changePhone: "Telefon ändern",
  newEmail: "Neue E-Mail",
  newPhone: "Neues Telefon",
  sendCode: "Code senden",
  loading: "Laden…",
  saving: "Speichern…",
  saved: "Gespeichert.",
  loadFailed: "Konto konnte nicht geladen werden.",
  saveFailed: "Speichern fehlgeschlagen.",
};

const accountFr: BookslotAccountTranslations = {
  userInformation: "Informations utilisateur",
  firstName: "Prénom",
  lastName: "Nom",
  emailAddress: "E-mail",
  phoneNumber: "Téléphone",
  addEmail: "Ajouter un e-mail",
  changeEmail: "Changer l’e-mail",
  addPhone: "Ajouter un téléphone",
  changePhone: "Changer le téléphone",
  newEmail: "Nouvel e-mail",
  newPhone: "Nouveau téléphone",
  sendCode: "Envoyer le code",
  loading: "Chargement…",
  saving: "Enregistrement…",
  saved: "Enregistré.",
  loadFailed: "Impossible de charger le compte.",
  saveFailed: "Enregistrement impossible.",
};

const securityEn: BookslotSecurityTranslations = {
  title: "Security",
  subtitle: "Protect your account with an authenticator app (TOTP).",
  loading: "Loading…",
  statusLabel: "Status",
  enabled: "on",
  disabled: "off",
  recoveryRemaining: "Recovery codes remaining: {count}",
  enableTotp: "Turn on authenticator (TOTP)",
  startSetup: "Start setup",
  addToAuthenticator: "Add this account in your authenticator app:",
  otpauthLink: "otpauth link",
  appCode: "Code from the app",
  verifyEnable: "Verify and enable",
  recoveryCodes: "Recovery codes (save these)",
  disableTitle: "Turn off MFA",
  currentCode: "Current TOTP code",
  disable: "Turn off MFA",
  setupFailed: "Could not start setup.",
  verifyFailed: "Could not verify the code.",
  disableFailed: "Could not turn off MFA.",
  statusFailed: "Could not load MFA status.",
};

const securityUk: BookslotSecurityTranslations = {
  title: "Безпека",
  subtitle: "Захистіть акаунт додатком-аутентифікатором (TOTP).",
  loading: "Завантаження…",
  statusLabel: "Стан",
  enabled: "увімкнено",
  disabled: "вимкнено",
  recoveryRemaining: "Залишилось recovery-кодів: {count}",
  enableTotp: "Увімкнути аутентифікатор (TOTP)",
  startSetup: "Почати налаштування",
  addToAuthenticator: "Додайте цей акаунт у додаток-аутентифікатор:",
  otpauthLink: "посилання otpauth",
  appCode: "Код з додатка",
  verifyEnable: "Підтвердити й увімкнути",
  recoveryCodes: "Recovery-коди (збережіть їх)",
  disableTitle: "Вимкнути MFA",
  currentCode: "Поточний код TOTP",
  disable: "Вимкнути MFA",
  setupFailed: "Не вдалося почати налаштування.",
  verifyFailed: "Не вдалося підтвердити код.",
  disableFailed: "Не вдалося вимкнути MFA.",
  statusFailed: "Не вдалося завантажити стан MFA.",
};

const securityCs: BookslotSecurityTranslations = {
  title: "Zabezpečení",
  subtitle: "Chraňte účet autentizační aplikací (TOTP).",
  loading: "Načítání…",
  statusLabel: "Stav",
  enabled: "zapnuto",
  disabled: "vypnuto",
  recoveryRemaining: "Zbývající recovery kódy: {count}",
  enableTotp: "Zapnout autentizátor (TOTP)",
  startSetup: "Spustit nastavení",
  addToAuthenticator: "Přidejte účet do Authenticatoru:",
  otpauthLink: "odkaz otpauth",
  appCode: "Kód z aplikace",
  verifyEnable: "Ověřit a zapnout",
  recoveryCodes: "Recovery kódy (uložte si je)",
  disableTitle: "Vypnout MFA",
  currentCode: "Aktuální TOTP kód",
  disable: "Vypnout MFA",
  setupFailed: "Nastavení se nepodařilo spustit.",
  verifyFailed: "Kód se nepodařilo ověřit.",
  disableFailed: "MFA se nepodařilo vypnout.",
  statusFailed: "Stav MFA se nepodařilo načíst.",
};

const securityDe: BookslotSecurityTranslations = {
  title: "Sicherheit",
  subtitle: "Schützen Sie Ihr Konto mit einer Authenticator-App (TOTP).",
  loading: "Laden…",
  statusLabel: "Status",
  enabled: "an",
  disabled: "aus",
  recoveryRemaining: "Verbleibende Wiederherstellungscodes: {count}",
  enableTotp: "Authenticator (TOTP) einschalten",
  startSetup: "Einrichtung starten",
  addToAuthenticator: "Fügen Sie dieses Konto in Ihrer Authenticator-App hinzu:",
  otpauthLink: "otpauth-Link",
  appCode: "Code aus der App",
  verifyEnable: "Prüfen und aktivieren",
  recoveryCodes: "Wiederherstellungscodes (bitte speichern)",
  disableTitle: "MFA ausschalten",
  currentCode: "Aktueller TOTP-Code",
  disable: "MFA ausschalten",
  setupFailed: "Einrichtung konnte nicht gestartet werden.",
  verifyFailed: "Code konnte nicht geprüft werden.",
  disableFailed: "MFA konnte nicht ausgeschaltet werden.",
  statusFailed: "MFA-Status konnte nicht geladen werden.",
};

const securityFr: BookslotSecurityTranslations = {
  title: "Sécurité",
  subtitle: "Protégez votre compte avec une application d’authentification (TOTP).",
  loading: "Chargement…",
  statusLabel: "Statut",
  enabled: "activé",
  disabled: "désactivé",
  recoveryRemaining: "Codes de récupération restants : {count}",
  enableTotp: "Activer l’authentificateur (TOTP)",
  startSetup: "Démarrer la configuration",
  addToAuthenticator: "Ajoutez ce compte dans votre application d’authentification :",
  otpauthLink: "lien otpauth",
  appCode: "Code de l’application",
  verifyEnable: "Vérifier et activer",
  recoveryCodes: "Codes de récupération (conservez-les)",
  disableTitle: "Désactiver MFA",
  currentCode: "Code TOTP actuel",
  disable: "Désactiver MFA",
  setupFailed: "Impossible de démarrer la configuration.",
  verifyFailed: "Impossible de vérifier le code.",
  disableFailed: "Impossible de désactiver MFA.",
  statusFailed: "Impossible de charger le statut MFA.",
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
  account: accountCs,
  security: securityCs,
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
  account: accountEn,
  security: securityEn,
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
  account: accountUk,
  security: securityUk,
};

const de: BookslotTranslations = {
  ...en,
  admin: adminDe,
  account: accountDe,
  security: securityDe,
};

const fr: BookslotTranslations = {
  ...en,
  admin: adminFr,
  account: accountFr,
  security: securityFr,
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
