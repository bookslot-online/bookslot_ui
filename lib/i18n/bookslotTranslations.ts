import type { AppLocale } from "./locales";

export type BookslotAdminTranslations = {
  calendar: string;
  week: string;
  day: string;
  month: string;
  list: string;
  today: string;
  previous: string;
  next: string;
  copyWeekdays: string;
  choosePhoto: string;
  photoTooLarge: string;
  analyticsTitle: string;
  thisMonth: string;
  reservations: string;
  confirmedCount: string;
  revenueConfirmed: string;
  noShowPct: string;
  servicesInCatalog: string;
  reservationStatuses: string;
  workspace: string;
  status: string;
  statusAll: string;
  statusPending: string;
  statusConfirmed: string;
  statusCancelled: string;
  statusNoShow: string;
  statusBlocked: string;
  noReservations: string;
  busyBlockAdd: string;
  busyBlockHint: string;
  busyBlockDate: string;
  busyBlockFrom: string;
  busyBlockTo: string;
  busyBlockNote: string;
  busyBlockNotePlaceholder: string;
  busyBlockRepeat: string;
  busyBlockWeeks: string;
  busyBlockTimeInvalid: string;
  busyBlockTimeOrder: string;
  eventDetails: string;
  confirm: string;
  cancel: string;
  deleteEventConfirm: string;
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
  save: string;
  closed: string;
  from: string;
  to: string;
  saveHours: string;
  hourLineClosed: string;
  salonProfile: string;
  subdomain: string;
  salonName: string;
  salonTagline: string;
  salonTaglineHint: string;
  heroKicker: string;
  heroKickerHint: string;
  heroHint: string;
  heroHintHint: string;
  clients: string;
  clientsLead: string;
  addClient: string;
  editClient: string;
  saveClient: string;
  deleteClientConfirm: string;
  patronExists: string;
  givenName: string;
  familyName: string;
  noClients: string;
  clientNote: string;
  email: string;
  noVisits: string;
  visits: string;
  lastVisit: string;
  nextVisit: string;
  visitsHistory: string;
  backToClients: string;
  noteSaved: string;
  about: string;
  aboutHint: string;
  formatBold: string;
  formatItalic: string;
  formatUnderline: string;
  formatBullets: string;
  formatNumbers: string;
  phone: string;
  phonePlaceholder: string;
  addressLine: string;
  addressLinePlaceholder: string;
  city: string;
  cityPlaceholder: string;
  addressHint: string;
  addressMapsError: string;
  addressNoResults: string;
  addressClear: string;
  addressPinned: string;
  addressChange: string;
  addressOpenMaps: string;
  instagram: string;
  instagramPlaceholder: string;
  facebook: string;
  facebookPlaceholder: string;
  tiktok: string;
  tiktokPlaceholder: string;
  youtube: string;
  youtubePlaceholder: string;
  pinterest: string;
  pinterestPlaceholder: string;
  telegram: string;
  telegramPlaceholder: string;
  x: string;
  xPlaceholder: string;
  socialsHint: string;
  siteSectionProfile: string;
  siteSectionProfileHint: string;
  siteSectionContact: string;
  siteSectionContactHint: string;
  siteSectionSocials: string;
  siteSectionLook: string;
  siteSectionLookHint: string;
  siteSectionHero: string;
  siteSectionHeroHint: string;
  heroReadability: string;
  heroReadabilityHint: string;
  heroModeNothing: string;
  heroModeAuto: string;
  heroModeLight: string;
  heroModeDark: string;
  heroModeGlass: string;
  heroModePlaque: string;
  heroTextSize: string;
  heroTextColor: string;
  heroLivePreview: string;
  siteSectionBooking: string;
  accentColor: string;
  customHex: string;
  buttonPreview: string;
  book: string;
  heroImage: string;
  logoImage: string;
  logoTooLarge: string;
  logoWrongSize: string;
  saveProfile: string;
  translating: string;
  translationPolicyTitle: string;
  translationPolicyBody: string;
  translationPolicyReplaceAuto: string;
  translationPolicyKeepManual: string;
  translationPolicyRemember: string;
  translations: string;
  translationsHint: string;
  saveTranslations: string;
  translateAll: string;
  translationInProgress: string;
  translationFailed: string;
  services: string;
  servicesHint: string;
  serviceName: string;
  price: string;
  currency: string;
  currencyHint: string;
  minutes: string;
  hours: string;
  serviceDescription: string;
  serviceCategory: string;
  serviceCategoryHint: string;
  serviceCategoryNone: string;
  serviceCategoryAdd: string;
  serviceCategoryNewPlaceholder: string;
  serviceCategoryEdit: string;
  serviceCategoryDelete: string;
  serviceCategoryDeleteConfirm: string;
  resultPhotos: string;
  editService: string;
  saveService: string;
  addService: string;
  deleteServiceConfirm: string;
  hidden: string;
  noServices: string;
  noGallery: string;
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
    loginFailed: string;
    mfaFailed: string;
    identifierInvalid: string;
    invalidEmail: string;
    forgotPassword: string;
    forgotTitle: string;
    forgotSubtitle: string;
    sendResetLink: string;
    sending: string;
    emailSent: string;
    checkEmail: string;
    backToLogin: string;
    useDifferentEmail: string;
    resetTitle: string;
    resetSubtitle: string;
    newPassword: string;
    confirmPassword: string;
    changePassword: string;
    passwordChanged: string;
    passwordChangedHint: string;
    invalidResetToken: string;
    resetFailed: string;
    passwordTooShort: string;
    passwordsDontMatch: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    close: string;
    adminTitle: string;
  };
  admin: BookslotAdminTranslations;
  account: BookslotAccountTranslations;
  security: BookslotSecurityTranslations;
};

const adminCs: BookslotAdminTranslations = {
  calendar: "Kalendář",
  week: "Týden",
  day: "Den",
  month: "Měsíc",
  list: "Seznam",
  today: "Dnes",
  previous: "Zpět",
  next: "Další",
  copyWeekdays: "Zkopírovat Po–Pá",
  choosePhoto: "Vybrat fotku",
  photoTooLarge: "Fotka je větší než 20 MB. Zmenšete ji nebo vyberte jiný soubor.",
  analyticsTitle: "Statistiky",
  thisMonth: "Aktuální měsíc",
  reservations: "Rezervace",
  confirmedCount: "Potvrzeno",
  revenueConfirmed: "Tržby (potvrzeno)",
  noShowPct: "No-show %",
  servicesInCatalog: "Služby v katalogu",
  reservationStatuses: "Stavy rezervací",
  workspace: "Workspace",
  status: "Stav",
  statusAll: "Vše",
  statusPending: "Čeká",
  statusConfirmed: "Potvrzeno",
  statusCancelled: "Zrušeno",
  statusNoShow: "No-show",
  statusBlocked: "Obsazeno",
  noReservations: "Žádné rezervace v tomto období.",
  busyBlockAdd: "Přidat event",
  busyBlockHint: "Zavřete hodiny, kdy nemůžete brát klienty — třeba vlastní záznamy z Instagramu.",
  busyBlockDate: "Datum",
  busyBlockFrom: "Od",
  busyBlockTo: "Do",
  busyBlockNote: "Poznámka",
  busyBlockNotePlaceholder: "Instagram, lékař, dovolená…",
  busyBlockRepeat: "Opakovat každý týden",
  busyBlockWeeks: "Týdnů",
  busyBlockTimeInvalid: "Zadejte čas ve formátu 10:00",
  busyBlockTimeOrder: "Čas Do musí být později než Od",
  eventDetails: "Detail eventu",
  confirm: "Potvrdit",
  cancel: "Zrušit",
  deleteEventConfirm: "Smazat tuto událost? Zmizí z kalendáře natrvalo.",
  weekdays: ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"],
  weekdaysShort: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
  gallery: "Galerie",
  imagePath: "Cesta k obrázku (URL)",
  caption: "Popisek",
  addToGallery: "Přidat do galerie",
  deleteGalleryConfirm: "Smazat položku galerie?",
  delete: "Smazat",
  openingHours: "Otevírací doba",
  saved: "Uloženo",
  save: "Uložit",
  closed: "Zavřeno",
  from: "Od",
  to: "Do",
  saveHours: "Uložit hodiny",
  hourLineClosed: "zavřeno",
  salonProfile: "Profil studia",
  subdomain: "Subdoména",
  salonName: "Název",
  salonTagline: "Slogan pod názvem",
  salonTaglineHint: "Krátká věta pod názvem studia. Prázdné = nic se nezobrazí.",
  heroKicker: "Nápis nad názvem",
  heroKickerHint: "Např. Prémiové studio. Prázdné = výchozí text.",
  heroHint: "Text pod tlačítky",
  heroHintHint: "Např. Vyberte službu, termín a potvrďte. Prázdné = výchozí text.",
  clients: "Klienti",
  clientsLead: "Kontakty, které se objeví po rezervaci, nebo je přidáte ručně.",
  addClient: "Přidat klienta",
  editClient: "Upravit",
  saveClient: "Uložit klienta",
  deleteClientConfirm: "Smazat klienta?",
  patronExists: "Klient s tímto telefonem už existuje.",
  givenName: "Jméno",
  familyName: "Příjmení",
  noClients: "Zatím žádní klienti.",
  clientNote: "Poznámka",
  email: "E-mail",
  noVisits: "Zatím žádné návštěvy.",
  visits: "návštěv",
  lastVisit: "Poslední",
  nextVisit: "Další",
  visitsHistory: "Historie návštěv",
  backToClients: "Zpět ke klientům",
  noteSaved: "Poznámka uložena.",
  about: "O mně",
  aboutHint: "Tučné, seznamy a odstavce. Můžete vložit text z Docs nebo Wordu.",
  formatBold: "Tučné",
  formatItalic: "Kurzíva",
  formatUnderline: "Podtržení",
  formatBullets: "Seznam",
  formatNumbers: "Číslovaný seznam",
  phone: "Telefon",
  phonePlaceholder: "+420 555 010 404",
  addressLine: "Adresa",
  addressLinePlaceholder: "Začněte psát adresu",
  city: "Město",
  cityPlaceholder: "Praha",
  addressHint: "Vyberte adresu z nápovědy Google, aby se na webu otevřela přesně v Mapách.",
  addressMapsError: "Vyhledávání adresy teď není k dispozici. Zadejte ji ručně.",
  addressNoResults: "Žádné odpovídající adresy",
  addressClear: "Vymazat adresu",
  addressPinned: "Připnuto v Google Maps",
  addressChange: "Změnit",
  addressOpenMaps: "Otevřít v Google Maps",
  instagram: "Instagram",
  instagramPlaceholder: "handle bez @",
  facebook: "Facebook",
  facebookPlaceholder: "název stránky nebo odkaz",
  tiktok: "TikTok",
  tiktokPlaceholder: "handle bez @",
  youtube: "YouTube",
  youtubePlaceholder: "handle bez @",
  pinterest: "Pinterest",
  pinterestPlaceholder: "handle bez @",
  telegram: "Telegram",
  telegramPlaceholder: "handle bez @",
  x: "X",
  xPlaceholder: "handle bez @",
  socialsHint: "Vyplněné sítě se ukážou na webu. WhatsApp použije telefon.",
  siteSectionProfile: "Profil",
  siteSectionProfileHint: "Název, popis a ikona, které uvidí klienti.",
  siteSectionContact: "Kontakt",
  siteSectionContactHint: "Telefon a adresa na webu.",
  siteSectionSocials: "Sociální sítě",
  siteSectionLook: "Vzhled webu",
  siteSectionLookHint: "Barva značky na tlačítkách a odkazech.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Text, foto a čitelnost na úvodní obrazovce.",
  heroReadability: "Čitelnost",
  heroReadabilityHint: "Auto ladí gradient a barvu textu ke světlému nebo tmavému vzhledu webu. Nic = jen fotka.",
  heroModeNothing: "Nic",
  heroModeAuto: "Auto",
  heroModeLight: "Světlý text",
  heroModeDark: "Tmavý text",
  heroModeGlass: "Sklo",
  heroModePlaque: "Tmavá plaketa",
  heroTextSize: "Velikost bloku",
  heroTextColor: "Barva textu",
  heroLivePreview: "Živý náhled",
  siteSectionBooking: "Rezervace",
  accentColor: "Accent barva (značka na webu)",
  customHex: "Vlastní hex",
  buttonPreview: "Náhled tlačítka",
  book: "Rezervovat",
  heroImage: "Foto a video v záhlaví",
  logoImage: "Ikona v záhlaví",
  logoTooLarge: "Ikona smí mít nejvýše 2 MB.",
  logoWrongSize: "Použijte čtvercovou ikonu 128×128 až 1024×1024 pixelů.",
  saveProfile: "Uložit profil",
  translating: "Překládáme do dalších jazyků…",
  translationPolicyTitle: "Aktualizovat překlady?",
  translationPolicyBody: "Změnili jste výchozí text a některé jazyky jste upravili ručně.",
  translationPolicyReplaceAuto: "Přepsat automatické překlady",
  translationPolicyKeepManual: "Ponechat ruční úpravy",
  translationPolicyRemember: "Zapamatovat volbu",
  translations: "Překlady",
  translationsHint: "Upravte texty v ostatních jazycích. Uložené hodnoty zůstanou ruční.",
  saveTranslations: "Uložit překlady",
  translateAll: "Přeložit vše",
  translationInProgress: "Překládáme…",
  translationFailed: "Překlad se nezdařil.",
  services: "Služby",
  servicesHint: "Služby, které klienti vidí při rezervaci.",
  serviceName: "Název",
  price: "Cena",
  currency: "Měna",
  currencyHint: "Výchozí měna služeb. U konkrétní služby ji můžete změnit.",
  minutes: "Minuty",
  hours: "Hodiny",
  serviceDescription: "Popis",
  serviceCategory: "Skupina",
  serviceCategoryHint: "Vyberte skupinu — podle ní se seskupí menu na webu.",
  serviceCategoryNone: "Bez skupiny",
  serviceCategoryAdd: "Nová skupina",
  serviceCategoryNewPlaceholder: "Název skupiny",
  serviceCategoryEdit: "Upravit skupinu",
  serviceCategoryDelete: "Smazat skupinu",
  serviceCategoryDeleteConfirm: "Smazat skupinu «{name}»? Služby zůstanou, jen bez skupiny.",
  resultPhotos: "Fotky výsledků",
  editService: "Upravit",
  saveService: "Uložit službu",
  addService: "Přidat službu",
  deleteServiceConfirm: "Smazat službu?",
  hidden: "skryto",
  noServices: "Zatím žádné služby.",
  noGallery: "Galerie je prázdná. Přidejte fotky z vaší práce.",
};

const adminEn: BookslotAdminTranslations = {
  calendar: "Calendar",
  week: "Week",
  day: "Day",
  month: "Month",
  list: "List",
  today: "Today",
  previous: "Back",
  next: "Next",
  copyWeekdays: "Copy Mon–Fri",
  choosePhoto: "Choose photo",
  photoTooLarge: "File is too large (photos 20 MB, video 80 MB).",
  analyticsTitle: "Statistics",
  thisMonth: "This month",
  reservations: "Reservations",
  confirmedCount: "Confirmed",
  revenueConfirmed: "Revenue (confirmed)",
  noShowPct: "No-show %",
  servicesInCatalog: "Services in catalog",
  reservationStatuses: "Reservation statuses",
  workspace: "Workspace",
  status: "Status",
  statusAll: "All",
  statusPending: "Pending",
  statusConfirmed: "Confirmed",
  statusCancelled: "Cancelled",
  statusNoShow: "No-show",
  statusBlocked: "Busy",
  noReservations: "No reservations in this period.",
  busyBlockAdd: "Add event",
  busyBlockHint: "Block hours when you cannot take clients — including bookings you already have on Instagram.",
  busyBlockDate: "Date",
  busyBlockFrom: "From",
  busyBlockTo: "To",
  busyBlockNote: "Note",
  busyBlockNotePlaceholder: "Instagram, doctor, vacation…",
  busyBlockRepeat: "Repeat weekly",
  busyBlockWeeks: "Weeks",
  busyBlockTimeInvalid: "Enter a time like 10:00",
  busyBlockTimeOrder: "To must be later than From",
  eventDetails: "Event details",
  confirm: "Confirm",
  cancel: "Cancel",
  deleteEventConfirm: "Delete this event? It will be removed from the calendar permanently.",
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  weekdaysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  gallery: "Gallery",
  imagePath: "Image path (URL)",
  caption: "Caption",
  addToGallery: "Add to gallery",
  deleteGalleryConfirm: "Delete this gallery item?",
  delete: "Delete",
  openingHours: "Opening hours",
  saved: "Saved",
  save: "Save",
  closed: "Closed",
  from: "From",
  to: "To",
  saveHours: "Save hours",
  hourLineClosed: "closed",
  salonProfile: "Studio profile",
  subdomain: "Subdomain",
  salonName: "Name",
  salonTagline: "Tagline under the name",
  salonTaglineHint: "A short line under the studio name. Leave empty to hide it.",
  heroKicker: "Label above the name",
  heroKickerHint: "e.g. Premium studio. Leave empty for the default.",
  heroHint: "Text under the buttons",
  heroHintHint: "e.g. Pick a service, choose a time, confirm. Leave empty for the default.",
  clients: "Clients",
  clientsLead: "People who book, or contacts you add yourself.",
  addClient: "Add client",
  editClient: "Edit",
  saveClient: "Save client",
  deleteClientConfirm: "Delete this client?",
  patronExists: "A client with this phone number already exists.",
  givenName: "First name",
  familyName: "Last name",
  noClients: "No clients yet.",
  clientNote: "Note",
  email: "Email",
  noVisits: "No visits yet.",
  visits: "visits",
  lastVisit: "Last",
  nextVisit: "Next",
  visitsHistory: "Visit history",
  backToClients: "Back to clients",
  noteSaved: "Note saved.",
  about: "About",
  aboutHint: "Bold, lists, and paragraphs. You can paste from Docs or Word.",
  formatBold: "Bold",
  formatItalic: "Italic",
  formatUnderline: "Underline",
  formatBullets: "List",
  formatNumbers: "Numbered list",
  phone: "Phone",
  phonePlaceholder: "+420 555 010 404",
  addressLine: "Address",
  addressLinePlaceholder: "Start typing an address",
  city: "City",
  cityPlaceholder: "Praha",
  addressHint: "Pick the address from Google suggestions so it opens the exact pin in Maps.",
  addressMapsError: "Address search is unavailable. Enter the address by hand.",
  addressNoResults: "No matching addresses",
  addressClear: "Clear address",
  addressPinned: "Pinned in Google Maps",
  addressChange: "Change",
  addressOpenMaps: "Open in Google Maps",
  instagram: "Instagram",
  instagramPlaceholder: "handle without @",
  facebook: "Facebook",
  facebookPlaceholder: "page name or full link",
  tiktok: "TikTok",
  tiktokPlaceholder: "handle without @",
  youtube: "YouTube",
  youtubePlaceholder: "handle without @",
  pinterest: "Pinterest",
  pinterestPlaceholder: "handle without @",
  telegram: "Telegram",
  telegramPlaceholder: "handle without @",
  x: "X",
  xPlaceholder: "handle without @",
  socialsHint: "Filled networks appear on the site. WhatsApp uses the phone number.",
  siteSectionProfile: "Profile",
  siteSectionProfileHint: "Name, description, and icon clients see.",
  siteSectionContact: "Contact",
  siteSectionContactHint: "Phone and address on the site.",
  siteSectionSocials: "Social networks",
  siteSectionLook: "Site look",
  siteSectionLookHint: "Brand color on buttons and links.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Copy, photos, and readability on the opening screen.",
  heroReadability: "Readability",
  heroReadabilityHint: "Auto matches the gradient and text to the site’s light or dark theme. Nothing is the photo only.",
  heroModeNothing: "Nothing",
  heroModeAuto: "Auto",
  heroModeLight: "Light text",
  heroModeDark: "Dark text",
  heroModeGlass: "Glass",
  heroModePlaque: "Dark plaque",
  heroTextSize: "Block size",
  heroTextColor: "Text color",
  heroLivePreview: "Live preview",
  siteSectionBooking: "Booking",
  accentColor: "Accent color (brand on the site)",
  customHex: "Custom hex",
  buttonPreview: "Button preview",
  book: "Book",
  heroImage: "Hero photos and video",
  logoImage: "Header icon",
  logoTooLarge: "The icon must be 2 MB or smaller.",
  logoWrongSize: "Use a square icon between 128×128 and 1024×1024 pixels.",
  saveProfile: "Save profile",
  translating: "Translating into other languages…",
  translationPolicyTitle: "Update translations?",
  translationPolicyBody: "You changed the source text and some languages have manual edits.",
  translationPolicyReplaceAuto: "Replace automatic translations",
  translationPolicyKeepManual: "Keep my edits",
  translationPolicyRemember: "Remember my choice",
  translations: "Translations",
  translationsHint: "Edit copy in other languages. Saved values stay marked as manual.",
  saveTranslations: "Save translations",
  translateAll: "Translate all",
  translationInProgress: "Translating…",
  translationFailed: "Translation failed.",
  services: "Services",
  servicesHint: "Services clients see when they book.",
  serviceName: "Name",
  price: "Price",
  currency: "Currency",
  currencyHint: "Default for new services. You can override it on a single service.",
  minutes: "Minutes",
  hours: "Hours",
  serviceDescription: "Description",
  serviceCategory: "Group",
  serviceCategoryHint: "Pick a group — that’s how the public menu is clustered.",
  serviceCategoryNone: "No group",
  serviceCategoryAdd: "New group",
  serviceCategoryNewPlaceholder: "Group name",
  serviceCategoryEdit: "Edit group",
  serviceCategoryDelete: "Delete group",
  serviceCategoryDeleteConfirm: "Delete group “{name}”? Services stay, they just won’t be grouped.",
  resultPhotos: "Result photos",
  editService: "Edit",
  saveService: "Save service",
  addService: "Add service",
  deleteServiceConfirm: "Delete this service?",
  hidden: "hidden",
  noServices: "No services yet.",
  noGallery: "The gallery is empty. Add photos of your work.",
};

const adminUk: BookslotAdminTranslations = {
  calendar: "Календар",
  week: "Тиждень",
  day: "День",
  month: "Місяць",
  list: "Список",
  today: "Сьогодні",
  previous: "Назад",
  next: "Далі",
  copyWeekdays: "Скопіювати Пн–Пт",
  choosePhoto: "Обрати фото",
  photoTooLarge: "Файл завеликий (фото 20 МБ, відео 80 МБ).",
  analyticsTitle: "Статистика",
  thisMonth: "Цей місяць",
  reservations: "Бронювання",
  confirmedCount: "Підтверджено",
  revenueConfirmed: "Виручка (підтверджено)",
  noShowPct: "No-show %",
  servicesInCatalog: "Послуги в каталозі",
  reservationStatuses: "Статуси бронювань",
  workspace: "Workspace",
  status: "Статус",
  statusAll: "Усі",
  statusPending: "Очікує",
  statusConfirmed: "Підтверджено",
  statusCancelled: "Скасовано",
  statusNoShow: "No-show",
  statusBlocked: "Зайнято",
  noReservations: "Немає бронювань за цей період.",
  busyBlockAdd: "Додати івент",
  busyBlockHint: "Закрийте години, коли не можете приймати клієнтів — наприклад, записи, які вже є в Instagram.",
  busyBlockDate: "Дата",
  busyBlockFrom: "Від",
  busyBlockTo: "До",
  busyBlockNote: "Примітка",
  busyBlockNotePlaceholder: "Instagram, лікар, відпустка…",
  busyBlockRepeat: "Повторювати щотижня",
  busyBlockWeeks: "Тижнів",
  busyBlockTimeInvalid: "Вкажіть час у форматі 10:00",
  busyBlockTimeOrder: "Час «до» має бути пізніше за «від»",
  eventDetails: "Деталі івенту",
  confirm: "Підтвердити",
  cancel: "Скасувати",
  deleteEventConfirm: "Видалити цей івент? Він зникне з календаря назавжди.",
  weekdays: ["Понеділок", "Вівторок", "Середа", "Четвер", "П’ятниця", "Субота", "Неділя"],
  weekdaysShort: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
  gallery: "Галерея",
  imagePath: "Шлях до зображення (URL)",
  caption: "Підпис",
  addToGallery: "Додати в галерею",
  deleteGalleryConfirm: "Видалити елемент галереї?",
  delete: "Видалити",
  openingHours: "Години роботи",
  saved: "Збережено",
  save: "Зберегти",
  closed: "Вихідний",
  from: "З",
  to: "До",
  saveHours: "Зберегти години",
  hourLineClosed: "зачинено",
  salonProfile: "Профіль студії",
  subdomain: "Піддомен",
  salonName: "Назва",
  salonTagline: "Слоган під назвою",
  salonTaglineHint: "Короткий рядок під назвою студії. Порожнє — не показується.",
  heroKicker: "Напис над назвою",
  heroKickerHint: "Наприклад: Преміум-студія. Порожнє — стандартний текст.",
  heroHint: "Текст під кнопками",
  heroHintHint: "Наприклад: Оберіть послугу, час і підтвердіть. Порожнє — стандартний текст.",
  clients: "Клієнти",
  clientsLead: "Люди, які бронюють, або контакти, які ви додаєте самі.",
  addClient: "Додати клієнта",
  editClient: "Редагувати",
  saveClient: "Зберегти клієнта",
  deleteClientConfirm: "Видалити клієнта?",
  patronExists: "Клієнт із цим телефоном уже є.",
  givenName: "Ім’я",
  familyName: "Прізвище",
  noClients: "Поки немає клієнтів.",
  clientNote: "Нотатка",
  email: "Email",
  noVisits: "Поки немає візитів.",
  visits: "візитів",
  lastVisit: "Останній",
  nextVisit: "Наступний",
  visitsHistory: "Історія візитів",
  backToClients: "Назад до клієнтів",
  noteSaved: "Нотатку збережено.",
  about: "Про мене",
  aboutHint: "Жирний, списки й абзаци. Можна вставити текст з Docs або Word.",
  formatBold: "Жирний",
  formatItalic: "Курсив",
  formatUnderline: "Підкреслення",
  formatBullets: "Список",
  formatNumbers: "Нумерований список",
  phone: "Телефон",
  phonePlaceholder: "+420 555 010 404",
  addressLine: "Адреса",
  addressLinePlaceholder: "Почніть вводити адресу",
  city: "Місто",
  cityPlaceholder: "Praha",
  addressHint: "Оберіть адресу з підказок Google, щоб на сайті вона відкрилась точно в картах.",
  addressMapsError: "Пошук адреси зараз недоступний. Введіть її вручну.",
  addressNoResults: "Немає адрес за цим запитом",
  addressClear: "Очистити адресу",
  addressPinned: "Точка збережена в Google Maps",
  addressChange: "Змінити",
  addressOpenMaps: "Відкрити в Google Maps",
  instagram: "Instagram",
  instagramPlaceholder: "нік без @",
  facebook: "Facebook",
  facebookPlaceholder: "назва сторінки або повне посилання",
  tiktok: "TikTok",
  tiktokPlaceholder: "нік без @",
  youtube: "YouTube",
  youtubePlaceholder: "нік без @",
  pinterest: "Pinterest",
  pinterestPlaceholder: "нік без @",
  telegram: "Telegram",
  telegramPlaceholder: "нік без @",
  x: "X",
  xPlaceholder: "нік без @",
  socialsHint: "Заповнені мережі з’являться на сайті. WhatsApp бере номер телефону.",
  siteSectionProfile: "Профіль",
  siteSectionProfileHint: "Назва, опис і іконка, які бачать клієнти.",
  siteSectionContact: "Контакти",
  siteSectionContactHint: "Телефон і адреса на сайті.",
  siteSectionSocials: "Соцмережі",
  siteSectionLook: "Вигляд сайту",
  siteSectionLookHint: "Колір бренду на кнопках і посиланнях.",
  siteSectionHero: "Хіро",
  siteSectionHeroHint: "Текст, фото і читабельність на головному екрані.",
  heroReadability: "Читабельність",
  heroReadabilityHint: "Авто підлаштовує градієнт і колір тексту під світлу або темну тему сайту. Нічого — лише фото.",
  heroModeNothing: "Нічого",
  heroModeAuto: "Авто",
  heroModeLight: "Світлий текст",
  heroModeDark: "Темний текст",
  heroModeGlass: "Скло",
  heroModePlaque: "Темна плашка",
  heroTextSize: "Розмір блоку",
  heroTextColor: "Колір тексту",
  heroLivePreview: "Живе прев’ю",
  siteSectionBooking: "Бронювання",
  accentColor: "Колір акценту (бренд на сайті)",
  customHex: "Власний hex",
  buttonPreview: "Перегляд кнопки",
  book: "Забронювати",
  heroImage: "Фото й відео на головному екрані",
  logoImage: "Іконка в хедері",
  logoTooLarge: "Іконка має бути не більше 2 МБ.",
  logoWrongSize: "Потрібна квадратна іконка від 128×128 до 1024×1024 пікселів.",
  saveProfile: "Зберегти профіль",
  translating: "Перекладаємо іншими мовами…",
  translationPolicyTitle: "Оновити переклади?",
  translationPolicyBody: "Ви змінили вихідний текст, а в деяких мовах є ручні правки.",
  translationPolicyReplaceAuto: "Замінити автоматичні переклади",
  translationPolicyKeepManual: "Залишити мої правки",
  translationPolicyRemember: "Запам’ятати вибір",
  translations: "Переклади",
  translationsHint: "Редагуйте тексти іншими мовами. Збережені значення залишаться ручними.",
  saveTranslations: "Зберегти переклади",
  translateAll: "Перекласти все",
  translationInProgress: "Перекладаємо…",
  translationFailed: "Не вдалося перекласти.",
  services: "Послуги",
  servicesHint: "Послуги, які клієнти бачать при бронюванні.",
  serviceName: "Назва",
  price: "Ціна",
  currency: "Валюта",
  currencyHint: "За замовчуванням для нових послуг. На окремій послузі можна змінити.",
  minutes: "Хвилини",
  hours: "Години",
  serviceDescription: "Опис",
  serviceCategory: "Група",
  serviceCategoryHint: "Оберіть групу — так послуги зберуться в меню на сайті.",
  serviceCategoryNone: "Без групи",
  serviceCategoryAdd: "Нова група",
  serviceCategoryNewPlaceholder: "Назва групи",
  serviceCategoryEdit: "Редагувати групу",
  serviceCategoryDelete: "Видалити групу",
  serviceCategoryDeleteConfirm: "Видалити групу «{name}»? Послуги залишаться, просто без групи.",
  resultPhotos: "Фото результатів",
  editService: "Редагувати",
  saveService: "Зберегти послугу",
  addService: "Додати послугу",
  deleteServiceConfirm: "Видалити послугу?",
  hidden: "приховано",
  noServices: "Поки немає послуг.",
  noGallery: "Галерея порожня. Додайте фото робіт.",
};

const adminDe: BookslotAdminTranslations = {
  calendar: "Kalender",
  week: "Woche",
  day: "Tag",
  month: "Monat",
  list: "Liste",
  today: "Heute",
  previous: "Zurück",
  next: "Weiter",
  copyWeekdays: "Mo–Fr kopieren",
  choosePhoto: "Foto wählen",
  photoTooLarge: "Das Foto ist größer als 20 MB. Komprimieren Sie es oder wählen Sie eine kleinere Datei.",
  analyticsTitle: "Statistik",
  thisMonth: "Dieser Monat",
  reservations: "Reservierungen",
  confirmedCount: "Bestätigt",
  revenueConfirmed: "Umsatz (bestätigt)",
  noShowPct: "No-show %",
  servicesInCatalog: "Leistungen im Katalog",
  reservationStatuses: "Reservierungsstatus",
  workspace: "Workspace",
  status: "Status",
  statusAll: "Alle",
  statusPending: "Ausstehend",
  statusConfirmed: "Bestätigt",
  statusCancelled: "Storniert",
  statusNoShow: "No-show",
  statusBlocked: "Belegt",
  noReservations: "Keine Reservierungen in diesem Zeitraum.",
  busyBlockAdd: "Event hinzufügen",
  busyBlockHint: "Sperren Sie Stunden, in denen Sie keine Kunden annehmen — etwa Termine aus Instagram.",
  busyBlockDate: "Datum",
  busyBlockFrom: "Von",
  busyBlockTo: "Bis",
  busyBlockNote: "Notiz",
  busyBlockNotePlaceholder: "Instagram, Arzt, Urlaub…",
  busyBlockRepeat: "Wöchentlich wiederholen",
  busyBlockWeeks: "Wochen",
  busyBlockTimeInvalid: "Uhrzeit im Format 10:00 eingeben",
  busyBlockTimeOrder: "Bis muss nach Von liegen",
  eventDetails: "Eventdetails",
  confirm: "Bestätigen",
  cancel: "Stornieren",
  deleteEventConfirm: "Dieses Event löschen? Es verschwindet dauerhaft aus dem Kalender.",
  weekdays: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
  weekdaysShort: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  gallery: "Galerie",
  imagePath: "Bildpfad (URL)",
  caption: "Beschriftung",
  addToGallery: "Zur Galerie hinzufügen",
  deleteGalleryConfirm: "Galerieeintrag löschen?",
  delete: "Löschen",
  openingHours: "Öffnungszeiten",
  saved: "Gespeichert",
  save: "Speichern",
  closed: "Geschlossen",
  from: "Von",
  to: "Bis",
  saveHours: "Zeiten speichern",
  hourLineClosed: "geschlossen",
  salonProfile: "Studio-Profil",
  subdomain: "Subdomain",
  salonName: "Name",
  salonTagline: "Slogan unter dem Namen",
  salonTaglineHint: "Kurze Zeile unter dem Studionamen. Leer = wird nicht angezeigt.",
  heroKicker: "Text über dem Namen",
  heroKickerHint: "z. B. Premium-Studio. Leer = Standardtext.",
  heroHint: "Text unter den Buttons",
  heroHintHint: "z. B. Leistung wählen, Zeit, bestätigen. Leer = Standardtext.",
  clients: "Kunden",
  clientsLead: "Personen, die buchen, oder Kontakte, die Sie selbst anlegen.",
  addClient: "Kunde hinzufügen",
  editClient: "Bearbeiten",
  saveClient: "Kunden speichern",
  deleteClientConfirm: "Diesen Kunden löschen?",
  patronExists: "Ein Kunde mit dieser Telefonnummer existiert bereits.",
  givenName: "Vorname",
  familyName: "Nachname",
  noClients: "Noch keine Kunden.",
  clientNote: "Notiz",
  email: "E-Mail",
  noVisits: "Noch keine Besuche.",
  visits: "Besuche",
  lastVisit: "Letzter",
  nextVisit: "Nächster",
  visitsHistory: "Besuchshistorie",
  backToClients: "Zurück zu Kunden",
  noteSaved: "Notiz gespeichert.",
  about: "Über mich",
  aboutHint: "Fett, Listen und Absätze. Sie können Text aus Docs oder Word einfügen.",
  formatBold: "Fett",
  formatItalic: "Kursiv",
  formatUnderline: "Unterstreichen",
  formatBullets: "Liste",
  formatNumbers: "Nummerierte Liste",
  phone: "Telefon",
  phonePlaceholder: "+420 555 010 404",
  addressLine: "Adresse",
  addressLinePlaceholder: "Adresse eingeben",
  city: "Stadt",
  cityPlaceholder: "Praha",
  addressHint: "Wählen Sie die Adresse aus den Google-Vorschlägen, damit Maps den genauen Pin öffnet.",
  addressMapsError: "Adresssuche ist nicht verfügbar. Bitte Adresse manuell eingeben.",
  addressNoResults: "Keine passenden Adressen",
  addressClear: "Adresse löschen",
  addressPinned: "In Google Maps gespeichert",
  addressChange: "Ändern",
  addressOpenMaps: "In Google Maps öffnen",
  instagram: "Instagram",
  instagramPlaceholder: "Handle ohne @",
  facebook: "Facebook",
  facebookPlaceholder: "Seitenname oder Link",
  tiktok: "TikTok",
  tiktokPlaceholder: "Handle ohne @",
  youtube: "YouTube",
  youtubePlaceholder: "Handle ohne @",
  pinterest: "Pinterest",
  pinterestPlaceholder: "Handle ohne @",
  telegram: "Telegram",
  telegramPlaceholder: "Handle ohne @",
  x: "X",
  xPlaceholder: "Handle ohne @",
  socialsHint: "Ausgefüllte Netzwerke erscheinen auf der Website. WhatsApp nutzt die Telefonnummer.",
  siteSectionProfile: "Profil",
  siteSectionProfileHint: "Name, Beschreibung und Icon, die Kundinnen sehen.",
  siteSectionContact: "Kontakt",
  siteSectionContactHint: "Telefon und Adresse auf der Website.",
  siteSectionSocials: "Soziale Netzwerke",
  siteSectionLook: "Erscheinungsbild",
  siteSectionLookHint: "Markenfarbe auf Buttons und Links.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Text, Fotos und Lesbarkeit auf dem Startbildschirm.",
  heroReadability: "Lesbarkeit",
  heroReadabilityHint: "Auto passt Verlauf und Textfarbe an das helle oder dunkle Erscheinungsbild an. Nichts ist nur das Foto.",
  heroModeNothing: "Nichts",
  heroModeAuto: "Auto",
  heroModeLight: "Heller Text",
  heroModeDark: "Dunkler Text",
  heroModeGlass: "Glas",
  heroModePlaque: "Dunkle Tafel",
  heroTextSize: "Blockgröße",
  heroTextColor: "Textfarbe",
  heroLivePreview: "Live-Vorschau",
  siteSectionBooking: "Buchung",
  accentColor: "Akzentfarbe (Marke auf der Website)",
  customHex: "Eigenes Hex",
  buttonPreview: "Button-Vorschau",
  book: "Buchen",
  heroImage: "Hero-Fotos und Video",
  logoImage: "Icon in der Kopfzeile",
  logoTooLarge: "Das Icon darf höchstens 2 MB groß sein.",
  logoWrongSize: "Bitte ein quadratisches Icon zwischen 128×128 und 1024×1024 Pixeln.",
  saveProfile: "Profil speichern",
  translating: "Wird in andere Sprachen übersetzt…",
  translationPolicyTitle: "Übersetzungen aktualisieren?",
  translationPolicyBody: "Sie haben den Ausgangstext geändert und manche Sprachen manuell bearbeitet.",
  translationPolicyReplaceAuto: "Automatische Übersetzungen ersetzen",
  translationPolicyKeepManual: "Meine Änderungen behalten",
  translationPolicyRemember: "Auswahl merken",
  translations: "Übersetzungen",
  translationsHint: "Texte in anderen Sprachen bearbeiten. Gespeicherte Werte bleiben manuell.",
  saveTranslations: "Übersetzungen speichern",
  translateAll: "Alles übersetzen",
  translationInProgress: "Übersetzung läuft…",
  translationFailed: "Übersetzung fehlgeschlagen.",
  services: "Leistungen",
  servicesHint: "Leistungen, die Kunden bei der Buchung sehen.",
  serviceName: "Name",
  price: "Preis",
  currency: "Währung",
  currencyHint: "Standard für neue Leistungen. Bei einer einzelnen Leistung können Sie sie ändern.",
  minutes: "Minuten",
  hours: "Stunden",
  serviceDescription: "Beschreibung",
  serviceCategory: "Gruppe",
  serviceCategoryHint: "Gruppe wählen — so wird das Menü auf der Website gebündelt.",
  serviceCategoryNone: "Ohne Gruppe",
  serviceCategoryAdd: "Neue Gruppe",
  serviceCategoryNewPlaceholder: "Gruppenname",
  serviceCategoryEdit: "Gruppe bearbeiten",
  serviceCategoryDelete: "Gruppe löschen",
  serviceCategoryDeleteConfirm: "Gruppe «{name}» löschen? Leistungen bleiben, nur ohne Gruppe.",
  resultPhotos: "Ergebnisbilder",
  editService: "Bearbeiten",
  saveService: "Leistung speichern",
  addService: "Leistung hinzufügen",
  deleteServiceConfirm: "Diese Leistung löschen?",
  hidden: "ausgeblendet",
  noServices: "Noch keine Leistungen.",
  noGallery: "Die Galerie ist leer. Fügen Sie Fotos Ihrer Arbeit hinzu.",
};

const adminFr: BookslotAdminTranslations = {
  calendar: "Calendrier",
  week: "Semaine",
  day: "Jour",
  month: "Mois",
  list: "Liste",
  today: "Aujourd’hui",
  previous: "Retour",
  next: "Suivant",
  copyWeekdays: "Copier lun–ven",
  choosePhoto: "Choisir une photo",
  photoTooLarge: "Cette photo dépasse 20 Mo. Compressez-la ou choisissez un fichier plus léger.",
  analyticsTitle: "Statistiques",
  thisMonth: "Ce mois",
  reservations: "Réservations",
  confirmedCount: "Confirmé",
  revenueConfirmed: "CA (confirmé)",
  noShowPct: "No-show %",
  servicesInCatalog: "Prestations au catalogue",
  reservationStatuses: "Statuts des réservations",
  workspace: "Workspace",
  status: "Statut",
  statusAll: "Tous",
  statusPending: "En attente",
  statusConfirmed: "Confirmé",
  statusCancelled: "Annulé",
  statusNoShow: "No-show",
  statusBlocked: "Occupé",
  noReservations: "Aucune réservation sur cette période.",
  busyBlockAdd: "Ajouter un événement",
  busyBlockHint: "Bloquez les heures où vous ne pouvez pas recevoir de clients — par exemple vos rendez-vous Instagram.",
  busyBlockDate: "Date",
  busyBlockFrom: "De",
  busyBlockTo: "À",
  busyBlockNote: "Note",
  busyBlockNotePlaceholder: "Instagram, médecin, congés…",
  busyBlockRepeat: "Répéter chaque semaine",
  busyBlockWeeks: "Semaines",
  busyBlockTimeInvalid: "Saisissez une heure au format 10:00",
  busyBlockTimeOrder: "À doit être après De",
  eventDetails: "Détail de l’événement",
  confirm: "Confirmer",
  cancel: "Annuler",
  deleteEventConfirm: "Supprimer cet événement ? Il disparaîtra définitivement du calendrier.",
  weekdays: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  weekdaysShort: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
  gallery: "Galerie",
  imagePath: "Chemin de l’image (URL)",
  caption: "Légende",
  addToGallery: "Ajouter à la galerie",
  deleteGalleryConfirm: "Supprimer cet élément de la galerie ?",
  delete: "Supprimer",
  openingHours: "Horaires",
  saved: "Enregistré",
  save: "Enregistrer",
  closed: "Fermé",
  from: "De",
  to: "À",
  saveHours: "Enregistrer les horaires",
  hourLineClosed: "fermé",
  salonProfile: "Profil du studio",
  subdomain: "Sous-domaine",
  salonName: "Nom",
  salonTagline: "Slogan sous le nom",
  salonTaglineHint: "Courte ligne sous le nom du studio. Vide = masqué.",
  heroKicker: "Texte au-dessus du nom",
  heroKickerHint: "ex. Studio premium. Vide = texte par défaut.",
  heroHint: "Texte sous les boutons",
  heroHintHint: "ex. Choisissez une prestation, un créneau, confirmez. Vide = texte par défaut.",
  clients: "Clients",
  clientsLead: "Les personnes qui réservent, ou les contacts que vous ajoutez.",
  addClient: "Ajouter un client",
  editClient: "Modifier",
  saveClient: "Enregistrer le client",
  deleteClientConfirm: "Supprimer ce client ?",
  patronExists: "Un client avec ce numéro de téléphone existe déjà.",
  givenName: "Prénom",
  familyName: "Nom",
  noClients: "Aucun client pour le moment.",
  clientNote: "Note",
  email: "E-mail",
  noVisits: "Aucune visite pour le moment.",
  visits: "visites",
  lastVisit: "Dernière",
  nextVisit: "Prochaine",
  visitsHistory: "Historique des visites",
  backToClients: "Retour aux clients",
  noteSaved: "Note enregistrée.",
  about: "À propos",
  aboutHint: "Gras, listes et paragraphes. Vous pouvez coller depuis Docs ou Word.",
  formatBold: "Gras",
  formatItalic: "Italique",
  formatUnderline: "Souligner",
  formatBullets: "Liste",
  formatNumbers: "Liste numérotée",
  phone: "Téléphone",
  phonePlaceholder: "+420 555 010 404",
  addressLine: "Adresse",
  addressLinePlaceholder: "Commencez à saisir l’adresse",
  city: "Ville",
  cityPlaceholder: "Praha",
  addressHint: "Choisissez l’adresse dans les suggestions Google pour ouvrir le bon point dans Maps.",
  addressMapsError: "La recherche d’adresse est indisponible. Saisissez-la à la main.",
  addressNoResults: "Aucune adresse correspondante",
  addressClear: "Effacer l’adresse",
  addressPinned: "Épinglé dans Google Maps",
  addressChange: "Modifier",
  addressOpenMaps: "Ouvrir dans Google Maps",
  instagram: "Instagram",
  instagramPlaceholder: "identifiant sans @",
  facebook: "Facebook",
  facebookPlaceholder: "nom de la page ou lien",
  tiktok: "TikTok",
  tiktokPlaceholder: "identifiant sans @",
  youtube: "YouTube",
  youtubePlaceholder: "identifiant sans @",
  pinterest: "Pinterest",
  pinterestPlaceholder: "identifiant sans @",
  telegram: "Telegram",
  telegramPlaceholder: "identifiant sans @",
  x: "X",
  xPlaceholder: "identifiant sans @",
  socialsHint: "Les réseaux renseignés apparaissent sur le site. WhatsApp utilise le téléphone.",
  siteSectionProfile: "Profil",
  siteSectionProfileHint: "Nom, description et icône visibles par les clients.",
  siteSectionContact: "Contact",
  siteSectionContactHint: "Téléphone et adresse sur le site.",
  siteSectionSocials: "Réseaux sociaux",
  siteSectionLook: "Apparence du site",
  siteSectionLookHint: "Couleur de marque sur les boutons et les liens.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Texte, photos et lisibilité sur l’écran d’ouverture.",
  heroReadability: "Lisibilité",
  heroReadabilityHint: "Auto adapte le dégradé et le texte au thème clair ou sombre du site. Rien = la photo seule.",
  heroModeNothing: "Rien",
  heroModeAuto: "Auto",
  heroModeLight: "Texte clair",
  heroModeDark: "Texte sombre",
  heroModeGlass: "Verre",
  heroModePlaque: "Plaque sombre",
  heroTextSize: "Taille du bloc",
  heroTextColor: "Couleur du texte",
  heroLivePreview: "Aperçu en direct",
  siteSectionBooking: "Réservation",
  accentColor: "Couleur d’accent (marque sur le site)",
  customHex: "Hex personnalisé",
  buttonPreview: "Aperçu du bouton",
  book: "Réserver",
  heroImage: "Photos et vidéo d’accueil",
  logoImage: "Icône d’en-tête",
  logoTooLarge: "L’icône doit faire 2 Mo ou moins.",
  logoWrongSize: "Utilisez une icône carrée entre 128×128 et 1024×1024 pixels.",
  saveProfile: "Enregistrer le profil",
  translating: "Traduction vers les autres langues…",
  translationPolicyTitle: "Mettre à jour les traductions ?",
  translationPolicyBody: "Vous avez modifié le texte source et certaines langues ont des corrections manuelles.",
  translationPolicyReplaceAuto: "Remplacer les traductions automatiques",
  translationPolicyKeepManual: "Garder mes modifications",
  translationPolicyRemember: "Mémoriser ce choix",
  translations: "Traductions",
  translationsHint: "Modifiez les textes dans les autres langues. Les valeurs enregistrées restent manuelles.",
  saveTranslations: "Enregistrer les traductions",
  translateAll: "Tout traduire",
  translationInProgress: "Traduction en cours…",
  translationFailed: "La traduction a échoué.",
  services: "Prestations",
  servicesHint: "Prestations visibles par les clients lors de la réservation.",
  serviceName: "Nom",
  price: "Prix",
  currency: "Devise",
  currencyHint: "Par défaut pour les nouvelles prestations. Vous pouvez la changer sur une prestation.",
  minutes: "Minutes",
  hours: "Heures",
  serviceDescription: "Description",
  serviceCategory: "Groupe",
  serviceCategoryHint: "Choisissez un groupe — le menu public se range ainsi.",
  serviceCategoryNone: "Sans groupe",
  serviceCategoryAdd: "Nouveau groupe",
  serviceCategoryNewPlaceholder: "Nom du groupe",
  serviceCategoryEdit: "Modifier le groupe",
  serviceCategoryDelete: "Supprimer le groupe",
  serviceCategoryDeleteConfirm: "Supprimer le groupe « {name} » ? Les prestations restent, sans groupe.",
  resultPhotos: "Photos de résultat",
  editService: "Modifier",
  saveService: "Enregistrer la prestation",
  addService: "Ajouter une prestation",
  deleteServiceConfirm: "Supprimer cette prestation ?",
  hidden: "masqué",
  noServices: "Aucune prestation pour le moment.",
  noGallery: "La galerie est vide. Ajoutez des photos de votre travail.",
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
  saved: "Saved",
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
  saved: "Збережено",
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
  saved: "Uloženo",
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
  saved: "Gespeichert",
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
  saved: "Enregistré",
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
    loginTitle: "Přihlášení",
    loginSubtitle: "Přihlaste se, abyste mohli spravovat studio.",
    identifier: "E-mail nebo telefon",
    password: "Heslo",
    submit: "Přihlásit se",
    mfaTitle: "MFA — zadejte kód",
    mfaSubmit: "Ověřit MFA",
    registerLink: "Nemáte účet? Zaregistrujte se",
    loginFailed: "Neplatný e-mail, telefon nebo heslo.",
    mfaFailed: "Neplatný MFA kód",
    identifierInvalid: "Zadejte e-mail nebo telefonní číslo.",
    invalidEmail: "Zadejte platný e-mail.",
    forgotPassword: "Zapomněli jste heslo?",
    forgotTitle: "Obnova hesla",
    forgotSubtitle: "Zadejte e-mail — pošleme odkaz pro změnu hesla.",
    sendResetLink: "Poslat odkaz",
    sending: "Odesílám…",
    emailSent: "Zkontrolujte e-mail",
    checkEmail: "Pokud účet existuje, poslali jsme odkaz na obnovu hesla.",
    backToLogin: "Zpět na přihlášení",
    useDifferentEmail: "Použít jiný e-mail",
    resetTitle: "Nové heslo",
    resetSubtitle: "Nastavte nové heslo k účtu.",
    newPassword: "Nové heslo",
    confirmPassword: "Potvrzení hesla",
    changePassword: "Změnit heslo",
    passwordChanged: "Heslo je změněné",
    passwordChangedHint: "Teď se můžete přihlásit novým heslem.",
    invalidResetToken: "Odkaz je neplatný nebo vypršel.",
    resetFailed: "Heslo se nepodařilo změnit. Zkuste to znovu.",
    passwordTooShort: "Heslo musí mít alespoň 8 znaků.",
    passwordsDontMatch: "Hesla se neshodují.",
  },
  common: { loading: "Načítání…", save: "Uložit", cancel: "Zrušit", close: "Zavřít", adminTitle: "bookslot admin" },
  admin: adminCs,
  account: accountCs,
  security: securityCs,
};

const en: BookslotTranslations = {
  auth: {
    loginTitle: "Log in",
    loginSubtitle: "Sign in to manage your studio.",
    identifier: "Email or phone",
    password: "Password",
    submit: "Log in",
    mfaTitle: "MFA — enter the code",
    mfaSubmit: "Verify",
    registerLink: "No account yet? Create one",
    loginFailed: "Wrong email, phone, or password.",
    mfaFailed: "Invalid MFA code.",
    identifierInvalid: "Enter an email or phone number.",
    invalidEmail: "Enter a valid email address.",
    forgotPassword: "Forgot your password?",
    forgotTitle: "Reset password",
    forgotSubtitle: "Enter your email — we’ll send a link to choose a new password.",
    sendResetLink: "Send reset link",
    sending: "Sending…",
    emailSent: "Check your email",
    checkEmail: "If an account exists, we sent a reset link.",
    backToLogin: "Back to log in",
    useDifferentEmail: "Use a different email",
    resetTitle: "New password",
    resetSubtitle: "Set a new password for your account.",
    newPassword: "New password",
    confirmPassword: "Confirm password",
    changePassword: "Change password",
    passwordChanged: "Password updated",
    passwordChangedHint: "You can log in with the new password now.",
    invalidResetToken: "This link is invalid or has expired.",
    resetFailed: "Could not change the password. Try again.",
    passwordTooShort: "Password must be at least 8 characters.",
    passwordsDontMatch: "Passwords do not match.",
  },
  common: { loading: "Loading…", save: "Save", cancel: "Cancel", close: "Close", adminTitle: "bookslot admin" },
  admin: adminEn,
  account: accountEn,
  security: securityEn,
};

const uk: BookslotTranslations = {
  auth: {
    loginTitle: "Увійти",
    loginSubtitle: "Увійдіть, щоб керувати студією.",
    identifier: "Email або телефон",
    password: "Пароль",
    submit: "Увійти",
    mfaTitle: "MFA — код",
    mfaSubmit: "Підтвердити",
    registerLink: "Немає акаунту? Зареєструватись",
    loginFailed: "Невірний email, телефон або пароль.",
    mfaFailed: "Невірний MFA-код.",
    identifierInvalid: "Вкажіть email або номер телефону.",
    invalidEmail: "Вкажіть коректну email-адресу.",
    forgotPassword: "Забули пароль?",
    forgotTitle: "Відновлення пароля",
    forgotSubtitle: "Вкажіть email — надішлемо посилання для нового пароля.",
    sendResetLink: "Надіслати посилання",
    sending: "Надсилаємо…",
    emailSent: "Перевірте пошту",
    checkEmail: "Якщо акаунт є, ми надіслали посилання для зміни пароля.",
    backToLogin: "Назад до входу",
    useDifferentEmail: "Інший email",
    resetTitle: "Новий пароль",
    resetSubtitle: "Встановіть новий пароль для акаунту.",
    newPassword: "Новий пароль",
    confirmPassword: "Підтвердіть пароль",
    changePassword: "Змінити пароль",
    passwordChanged: "Пароль оновлено",
    passwordChangedHint: "Тепер можна увійти з новим паролем.",
    invalidResetToken: "Посилання недійсне або протерміноване.",
    resetFailed: "Не вдалося змінити пароль. Спробуйте ще раз.",
    passwordTooShort: "Пароль має бути не коротшим за 8 символів.",
    passwordsDontMatch: "Паролі не збігаються.",
  },
  common: { loading: "Завантаження…", save: "Зберегти", cancel: "Скасувати", close: "Закрити", adminTitle: "bookslot admin" },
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
