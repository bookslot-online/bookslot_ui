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
  /** Upload control when photos and video are allowed (hero, service results). */
  chooseMedia: string;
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
  filterNew: string;
  filterAll: string;
  noNewReservations: string;
  cancelBookingTitle: string;
  cancelBookingBody: string;
  cancelBookingKeep: string;
  cancelBookingOnly: string;
  cancelAndRemove: string;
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
  eventKindReservation: string;
  eventKindBusy: string;
  eventKindReservationHint: string;
  selectClient: string;
  selectService: string;
  chooseClient: string;
  chooseService: string;
  clientRequired: string;
  serviceRequired: string;
  noClientsForEvent: string;
  noServicesForEvent: string;
  newClient: string;
  phoneRequired: string;
  slotConflict: string;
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
  clientConsent: string;
  givenName: string;
  familyName: string;
  noClients: string;
  clientNote: string;
  email: string;
  clientLanguage: string;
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
  callGuest: string;
  copyPhone: string;
  phoneCopied: string;
  openInstagram: string;
  copyInstagram: string;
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
  whatsapp: string;
  whatsappPlaceholder: string;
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
  heroModeLight: string;
  heroModeDark: string;
  heroModeGlass: string;
  heroModeClear: string;
  heroModePlaque: string;
  heroTextSize: string;
  heroTextColor: string;
  heroLivePreview: string;
  heroCopyPosition: string;
  heroCopyPositionHint: string;
  heroCopyPreset: string;
  heroFitTitle: string;
  heroFitContain: string;
  heroFitCover: string;
  heroFitHintContain: string;
  heroFitHintCover: string;
  siteSectionBooking: string;
  siteSectionBookingHint: string;
  bookingLeadDays: string;
  bookingLeadDaysHint: string;
  bookingLeadWeekUnitOne: string;
  bookingLeadWeekUnitFew: string;
  bookingLeadWeekUnitOther: string;
  bookingLeadWeeksDecrease: string;
  bookingLeadWeeksIncrease: string;
  bookingLeadWeeksUntil: string;
  accentColor: string;
  customHex: string;
  brandThemeLight: string;
  brandThemeDark: string;
  brandButtonFill: string;
  brandButtonFillUseBrand: string;
  brandButtonText: string;
  brandButtonTextAuto: string;
  brandThemeQuickPick: string;
  buttonPreview: string;
  book: string;
  heroImage: string;
  heroMediaHint: string;
  heroMediaFormatLimits: string;
  heroMediaFormatSuggested: string;
  logoImage: string;
  logoTooLarge: string;
  logoWrongSize: string;
  logoHint: string;
  logoFormatLimits: string;
  logoFormatSuggested: string;
  logoCropTitle: string;
  logoCropHint: string;
  logoCropApply: string;
  logoCropZoom: string;
  logoCropPreview: string;
  logoCropReplace: string;
  logoCropReset: string;
  logoCropDragHint: string;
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
  translateLocale: string;
  translateLocaleEmpty: string;
  translateAll: string;
  translationInProgress: string;
  translationFailed: string;
  translationJobStarting: string;
  translationJobProfile: string;
  translationJobService: string;
  translationJobCount: string;
  translationJobRemaining: string;
  translationJobDone: string;
  translationJobHint: string;
  services: string;
  servicesHint: string;
  serviceCatalogLayoutTitle: string;
  serviceCatalogLayoutHint: string;
  serviceCatalogEnabled: string;
  serviceCatalogEnabledHint: string;
  serviceCatalogMinCount: string;
  serviceCatalogMinCountSuffix: string;
  serviceCatalogMinCountHint: string;
  serviceCatalogStatusCards: string;
  serviceCatalogStatusList: string;
  serviceCatalogDetailSize: string;
  serviceCatalogDetailSizeHint: string;
  serviceCatalogDetailSizeCompact: string;
  serviceCatalogDetailSizeStandard: string;
  serviceCatalogDetailSizeSpacious: string;
  serviceCatalogDetailSizeCompactHint: string;
  serviceCatalogDetailSizeStandardHint: string;
  serviceCatalogDetailSizeSpaciousHint: string;
  serviceName: string;
  price: string;
  pricingModeFixed: string;
  pricingModeHourly: string;
  pricePerHour: string;
  minDuration: string;
  maxDuration: string;
  hourlyStepHint: string;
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
  resultPhotosHint: string;
  resultPhotosFormatLimits: string;
  resultPhotosFormatSuggested: string;
  resultPhotoCover: string;
  resultPhotoMakeCover: string;
  resultPhotoMoveEarlier: string;
  resultPhotoMoveLater: string;
  resultPhotoCrop: string;
  resultPhotoCropTitle: string;
  resultPhotoCropHint: string;
  resultPhotoCropDone: string;
  resultPhotoCropDragHint: string;
  resultPhotoCropThumbPreview: string;
  resultPhotoCropDetailPreview: string;
  editService: string;
  saveService: string;
  addService: string;
  deleteServiceConfirm: string;
  serviceShowOnSite: string;
  serviceShowOnSiteHint: string;
  hidden: string;
  noServices: string;
  noGallery: string;
  timeReserve: string;
  timeReserveHint: string;
  askBookingQuestions: string;
  askBookingQuestionsHint: string;
  addBookingQuestion: string;
  bookingQuestionRequired: string;
  bookingQuestionPrompt: string;
  bookingAnswers: string;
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
  pushEnableTitle: string;
  pushEnableBody: string;
  pushEnableAllow: string;
  pushEnableLater: string;
  pushEnabled: string;
  pushEnableFailed: string;
  pushIosHomeScreenTitle: string;
  pushIosHomeScreenBody: string;
  pushIosHomeScreenAction: string;
  pushBrowserBlockedTitle: string;
  pushBrowserBlockedBody: string;
  pushDuckDuckGoBody: string;
  deleteAccount: string;
  deleteAccountBody: string;
  deleteAccountFailed: string;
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
    identifier: string;
    identifierPlaceholder: string;
    password: string;
    submit: string;
    signingIn: string;
    signedIn: string;
    signInError: string;
    serverUnreachable: string;
    mfaTitle: string;
    mfaSubmit: string;
    registerLink: string;
    loginFailed: string;
    temporarilyLocked: string;
    waitButton: string;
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
    passwordShow: string;
    passwordHide: string;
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
  chooseMedia: "Vybrat fotku nebo video",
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
  filterNew: "Nové rezervace",
  filterAll: "Vše",
  noNewReservations: "Žádné nové rezervace.",
  cancelBookingTitle: "Zrušit rezervaci?",
  cancelBookingBody: "Rezervace se zruší. Můžete ji teď i odstranit z kalendáře.",
  cancelBookingKeep: "Zpět",
  cancelBookingOnly: "Zrušit rezervaci",
  cancelAndRemove: "Zrušit a odstranit",
  busyBlockAdd: "Přidat event",
  busyBlockHint: "Zavřete čas mimo příjem klientů — bez klienta a služby. Třeba kurz angličtiny: nastavte čas, zapněte opakování a hotovo.",
  busyBlockDate: "Datum",
  busyBlockFrom: "Od",
  busyBlockTo: "Do",
  busyBlockNote: "Poznámka",
  busyBlockNotePlaceholder: "Angličtina, lékař, dovolená…",
  busyBlockRepeat: "Opakovat každý týden",
  busyBlockWeeks: "Týdnů",
  busyBlockTimeInvalid: "Zadejte čas ve formátu 10:00",
  busyBlockTimeOrder: "Čas Do musí být později než Od",
  eventKindReservation: "Rezervace",
  eventKindBusy: "Obsazeno",
  eventKindReservationHint: "Zapsat klienta na službu — včetně záznamů z Instagramu. Bude to běžná rezervace v kalendáři.",
  selectClient: "Klient",
  selectService: "Služba",
  chooseClient: "Vyberte klienta",
  chooseService: "Vyberte službu",
  clientRequired: "Vyberte klienta",
  serviceRequired: "Vyberte službu",
  noClientsForEvent: "Zatím žádní klienti. Přidejte je v sekci Klienti.",
  noServicesForEvent: "Zatím žádné služby. Přidejte je v sekci Služby.",
  newClient: "Nový klient",
  phoneRequired: "Zadejte telefon",
  slotConflict: "Tento čas už je obsazený.",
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
  heroKickerHint: "Např. Prémiové studio.",
  heroHint: "Text pod tlačítky",
  heroHintHint: "Např. Vyberte službu, termín a potvrďte.",
  clients: "Klienti",
  clientsLead: "Kontakty, které se objeví po rezervaci, nebo je přidáte ručně.",
  addClient: "Přidat klienta",
  editClient: "Upravit",
  saveClient: "Uložit klienta",
  deleteClientConfirm: "Smazat klienta?",
  patronExists: "Klient s tímto telefonem už existuje.",
  clientConsent: "Mám od této osoby souhlas s uložením jejích údajů.",
  givenName: "Jméno",
  familyName: "Příjmení",
  noClients: "Zatím žádní klienti.",
  clientNote: "Poznámka",
  email: "E-mail",
  clientLanguage: "Jazyk",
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
  callGuest: "Zavolat",
  copyPhone: "Kopírovat číslo",
  phoneCopied: "Zkopírováno",
  openInstagram: "Otevřít",
  copyInstagram: "Kopírovat",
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
  whatsapp: "WhatsApp",
  whatsappPlaceholder: "číslo, např. +420 555 010 404",
  socialsHint: "Vyplněné sítě se ukážou na webu.",
  siteSectionProfile: "Profil",
  siteSectionProfileHint: "Název, popis a ikona, které uvidí klienti.",
  siteSectionContact: "Kontakt",
  siteSectionContactHint: "Telefon a adresa na webu.",
  siteSectionSocials: "Sociální sítě",
  siteSectionLook: "Vzhled webu",
  siteSectionLookHint: "Barva tlačítek a textu na nich pro světlý i tmavý vzhled webu.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Text, foto a čitelnost na úvodní obrazovce.",
  heroReadability: "Čitelnost",
  heroReadabilityHint:
    "Matné sklo dá text na rozmazané sklo. Sklo je průhledná karta bez zákalu. Tmavá plaketa je plná karta. Nic = jen fotka.",
  heroModeNothing: "Nic",
  heroModeLight: "Světlý text",
  heroModeDark: "Tmavý text",
  heroModeGlass: "Matné sklo",
  heroModeClear: "Sklo",
  heroModePlaque: "Tmavá plaketa",
  heroTextSize: "Velikost bloku",
  heroTextColor: "Barva textu",
  heroLivePreview: "Živý náhled",
  heroCopyPosition: "Pozice bloku",
  heroCopyPositionHint: "Přetáhněte blok po fotce nebo vyberte roh. Vždy zůstane v záběru.",
  heroCopyPreset: "Předvolba pozice",
  heroFitTitle: "Záběr tohoto snímku",
  heroFitContain: "Celé foto",
  heroFitCover: "Vyplnit",
  heroFitHintContain: "Hosté vidí snímek celý.",
  heroFitHintCover: "Přetáhněte foto a vyberte, co zůstane v záběru.",
  siteSectionBooking: "Rezervace",
  siteSectionBookingHint: "Výchozí měna služeb. U konkrétní služby ji můžete změnit.",
  bookingLeadDays: "Na kolik týdnů dopředu lze rezervovat",
  bookingLeadDaysHint: "V kalendáři uvidí hosté jen data v tomto okně.",
  bookingLeadWeekUnitOne: "týden",
  bookingLeadWeekUnitFew: "týdny",
  bookingLeadWeekUnitOther: "týdnů",
  bookingLeadWeeksDecrease: "O týden méně",
  bookingLeadWeeksIncrease: "O týden více",
  bookingLeadWeeksUntil: "Poslední den v kalendáři — {date}",
  accentColor: "Barva značky",
  customHex: "Vlastní hex",
  brandThemeLight: "Světlá",
  brandThemeDark: "Tmavá",
  brandButtonFill: "Barva tlačítka",
  brandButtonFillUseBrand: "Barva značky",
  brandButtonText: "Text na tlačítku",
  brandButtonTextAuto: "Automatický kontrast",
  brandThemeQuickPick: "Rychlá volba",
  buttonPreview: "Náhled tlačítka",
  book: "Rezervovat",
  heroImage: "Foto a video v záhlaví",
  heroMediaHint: "Přetáhněte a změňte pořadí. První snímek vidí hosté jako první.",
  heroMediaFormatLimits:
    "Omezení: foto max. 20 MB (JPEG, PNG, WebP, GIF); video max. 80 MB (MP4, WebM, MOV). Jiné formáty nebo větší soubory nepřijmeme.",
  heroMediaFormatSuggested:
    "Doporučujeme pro úvod: na šířku, poměr {aspect}, zhruba {size}.",
  logoImage: "Ikona v záhlaví",
  logoTooLarge: "Fotka smí mít nejvýše 20 MB.",
  logoWrongSize: "Nejkratší strana fotky musí mít alespoň 128 pixelů.",
  logoHint: "Libovolná fotka. Pak kruhem vyberete, co bude v ikoně.",
  logoFormatLimits:
    "Omezení: pouze JPEG, PNG, WebP nebo GIF, max. 20 MB; nejkratší strana alespoň 128 px.",
  logoFormatSuggested: "Doporučujeme: čtverec nebo skoro čtverec, od 512×512 px.",
  logoCropTitle: "Ikona",
  logoCropHint: "Přidržte a posuňte. Zoom — posuvník nebo kolečko.",
  logoCropApply: "Hotovo",
  logoCropZoom: "Přiblížení",
  logoCropPreview: "Náhled záhlaví",
  logoCropReplace: "Jiná fotka",
  logoCropReset: "Vycentrovat",
  logoCropDragHint: "Přidržte a posuňte",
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
  translateLocale: "Přeložit",
  translateLocaleEmpty: "Nejdřív vyplňte text ve výchozím jazyce",
  translateAll: "Přeložit vše",
  translationInProgress: "Překládáme…",
  translationFailed: "Překlad se nezdařil.",
  translationJobStarting: "Připravujeme překlad…",
  translationJobProfile: "Profil salonu",
  translationJobService: "Služba",
  translationJobCount: "{done} z {total}",
  translationJobRemaining: "Zbývá {count}",
  translationJobDone: "Všechny texty jsou přeložené.",
  translationJobHint: "Můžete zavřít. Překlad běží na pozadí.",
  services: "Služby",
  servicesHint: "Služby, které klienti vidí při rezervaci.",
  serviceCatalogLayoutTitle: "Jak klienti prohlížejí služby",
  serviceCatalogLayoutHint: "Na veřejném webu i při rezervaci.",
  serviceCatalogEnabled: "Přepnout na kompaktní seznam při větším počtu služeb",
  serviceCatalogEnabledHint: "Pro pár služeb zůstanou velké karty s fotkou.",
  serviceCatalogMinCount: "Seznam zapnout od počtu služeb",
  serviceCatalogMinCountSuffix: "služeb na webu",
  serviceCatalogMinCountHint: "Automaticky se zapne i při dvou a více kategoriích (např. Ruce a Nohy).",
  serviceCatalogStatusCards: "Teď: velké karty",
  serviceCatalogStatusList: "Teď: kompaktní seznam ({count} služeb na webu)",
  serviceCatalogDetailSize: "Výška karty s fotkou",
  serviceCatalogDetailSizeHint: "Stejná pro všechny služby. Delší popis se posune — layout zůstane v jedné lince.",
  serviceCatalogDetailSizeCompact: "Kompaktní",
  serviceCatalogDetailSizeStandard: "Standard",
  serviceCatalogDetailSizeSpacious: "Prostorný",
  serviceCatalogDetailSizeCompactHint: "Krátké popisy, rychlý přehled",
  serviceCatalogDetailSizeStandardHint: "Vyvážené pro většinu menu",
  serviceCatalogDetailSizeSpaciousHint: "Delší texty a seznamy v ceně",
  serviceName: "Název",
  price: "Cena",
  pricingModeFixed: "Pevná cena",
  pricingModeHourly: "Hodinová sazba",
  pricePerHour: "Cena za hodinu",
  minDuration: "Minimální délka",
  maxDuration: "Maximální délka",
  hourlyStepHint: "Hosté volí délku po 30 minutách.",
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
  resultPhotos: "Fotky a videa výsledků",
  resultPhotosHint:
    "Přetáhněte pro pořadí. První soubor je obálka — u fotek můžete nastavit záběr.",
  resultPhotosFormatLimits:
    "Omezení: foto max. 20 MB (JPEG, PNG, WebP, GIF); video max. 80 MB (MP4, WebM, MOV). Jiné formáty nebo větší soubory nepřijmeme.",
  resultPhotosFormatSuggested:
    "Doporučujeme na kartě služby: na šířku, poměr cca {aspect} ({size}).",
  resultPhotoCover: "Obálka",
  resultPhotoMakeCover: "Nastavit jako obálku",
  resultPhotoMoveEarlier: "Posunout doleva",
  resultPhotoMoveLater: "Posunout doprava",
  resultPhotoCrop: "Záběr",
  resultPhotoCropTitle: "Co uvidí hosté na webu",
  resultPhotoCropHint: "Přetáhněte a přibližte fotku v rámečku — takhle se ukáže na kartě služby.",
  resultPhotoCropDone: "Uložit záběr",
  resultPhotoCropDragHint: "Přetáhněte nebo přibližte a vyberte záběr",
  resultPhotoCropThumbPreview: "Náhled v seznamu",
  resultPhotoCropDetailPreview: "Karta služby",
  editService: "Upravit",
  saveService: "Uložit službu",
  addService: "Přidat službu",
  deleteServiceConfirm: "Smazat službu?",
  serviceShowOnSite: "Zobrazit na webu",
  serviceShowOnSiteHint: "Vypněte, pokud službu teď nechcete nabízet klientům.",
  hidden: "skryto",
  noServices: "Zatím žádné služby.",
  noGallery: "Galerie je prázdná. Přidejte fotky z vaší práce.",
  timeReserve: "Rezerva času",
  timeReserveHint:
    "Blokuje čas po návštěvě, abyste mohli cestovat. Focení 1 hod v 13:00 s rezervou 1 hod zabere 13:00–15:00.",
  askBookingQuestions: "Ptát se před rezervací",
  askBookingQuestionsHint: "Host odpoví po výběru času.",
  addBookingQuestion: "Přidat otázku",
  bookingQuestionRequired: "Povinné",
  bookingQuestionPrompt: "Otázka",
  bookingAnswers: "Odpovědi",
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
  chooseMedia: "Choose photo or video",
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
  filterNew: "New bookings",
  filterAll: "All",
  noNewReservations: "No new bookings.",
  cancelBookingTitle: "Cancel this booking?",
  cancelBookingBody: "This booking will be cancelled. You can also remove it from the calendar now.",
  cancelBookingKeep: "Back",
  cancelBookingOnly: "Cancel booking",
  cancelAndRemove: "Cancel and remove",
  busyBlockAdd: "Add event",
  busyBlockHint: "Block time when you are not seeing clients — no client or service needed. For example a weekly English class: pick the time, turn on repeat, and you are done.",
  busyBlockDate: "Date",
  busyBlockFrom: "From",
  busyBlockTo: "To",
  busyBlockNote: "Note",
  busyBlockNotePlaceholder: "English class, doctor, vacation…",
  busyBlockRepeat: "Repeat weekly",
  busyBlockWeeks: "Weeks",
  busyBlockTimeInvalid: "Enter a time like 10:00",
  busyBlockTimeOrder: "To must be later than From",
  eventKindReservation: "Reservation",
  eventKindBusy: "Busy",
  eventKindReservationHint: "Book a client for a service — including bookings from Instagram. This becomes a real reservation on the calendar.",
  selectClient: "Client",
  selectService: "Service",
  chooseClient: "Choose a client",
  chooseService: "Choose a service",
  clientRequired: "Choose a client",
  serviceRequired: "Choose a service",
  noClientsForEvent: "No clients yet. Add them in Clients.",
  noServicesForEvent: "No services yet. Add them in Services.",
  newClient: "New client",
  phoneRequired: "Enter a phone number",
  slotConflict: "This time is already taken.",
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
  heroKickerHint: "e.g. Premium studio.",
  heroHint: "Text under the buttons",
  heroHintHint: "e.g. Pick a service, choose a time, confirm.",
  clients: "Clients",
  clientsLead: "People who book, or contacts you add yourself.",
  addClient: "Add client",
  editClient: "Edit",
  saveClient: "Save client",
  deleteClientConfirm: "Delete this client?",
  patronExists: "A client with this phone number already exists.",
  clientConsent: "I have this person’s permission to save their details.",
  givenName: "First name",
  familyName: "Last name",
  noClients: "No clients yet.",
  clientNote: "Note",
  email: "Email",
  clientLanguage: "Language",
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
  callGuest: "Call",
  copyPhone: "Copy number",
  phoneCopied: "Copied",
  openInstagram: "Open",
  copyInstagram: "Copy handle",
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
  whatsapp: "WhatsApp",
  whatsappPlaceholder: "number, e.g. +420 555 010 404",
  socialsHint: "Filled networks appear on the site.",
  siteSectionProfile: "Profile",
  siteSectionProfileHint: "Name, description, and icon clients see.",
  siteSectionContact: "Contact",
  siteSectionContactHint: "Phone and address on the site.",
  siteSectionSocials: "Social networks",
  siteSectionLook: "Site look",
  siteSectionLookHint: "Button fill and label color for light and dark site themes.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Copy, photos, and readability on the opening screen.",
  heroReadability: "Readability",
  heroReadabilityHint:
    "Frosted glass puts the copy on blurred glass. Glass is a clear card without frost. Dark plaque is a solid card. Nothing is the photo only.",
  heroModeNothing: "Nothing",
  heroModeLight: "Light text",
  heroModeDark: "Dark text",
  heroModeGlass: "Frosted glass",
  heroModeClear: "Glass",
  heroModePlaque: "Dark plaque",
  heroTextSize: "Block size",
  heroTextColor: "Text color",
  heroLivePreview: "Live preview",
  heroCopyPosition: "Block position",
  heroCopyPositionHint: "Drag the block on the photo or pick a corner. It always stays in frame.",
  heroCopyPreset: "Position preset",
  heroFitTitle: "This photo’s crop",
  heroFitContain: "Whole photo",
  heroFitCover: "Fill frame",
  heroFitHintContain: "Guests see the full photograph.",
  heroFitHintCover: "Drag the photo to choose what stays in frame.",
  siteSectionBooking: "Booking",
  siteSectionBookingHint: "Default for new services. You can override it on a single service.",
  bookingLeadDays: "How many weeks ahead guests can book",
  bookingLeadDaysHint: "The booking calendar only offers dates in this window.",
  bookingLeadWeekUnitOne: "week",
  bookingLeadWeekUnitFew: "weeks",
  bookingLeadWeekUnitOther: "weeks",
  bookingLeadWeeksDecrease: "One week less",
  bookingLeadWeeksIncrease: "One week more",
  bookingLeadWeeksUntil: "Last day on the calendar — {date}",
  accentColor: "Brand color",
  customHex: "Custom hex",
  brandThemeLight: "Light",
  brandThemeDark: "Dark",
  brandButtonFill: "Button fill",
  brandButtonFillUseBrand: "Brand color",
  brandButtonText: "Button text",
  brandButtonTextAuto: "Auto contrast",
  brandThemeQuickPick: "Quick picks",
  buttonPreview: "Button preview",
  book: "Book",
  heroImage: "Hero photos and video",
  heroMediaHint: "Drag to reorder. The first slide is what guests see first.",
  heroMediaFormatLimits:
    "Limits: photos up to 20 MB (JPEG, PNG, WebP, GIF); video up to 80 MB (MP4, WebM, MOV). Other formats or larger files are rejected.",
  heroMediaFormatSuggested:
    "Recommended for the hero: landscape framing, aspect about {aspect}, around {size}.",
  logoImage: "Header icon",
  logoTooLarge: "The photo must be 20 MB or smaller.",
  logoWrongSize: "Use a photo at least 128 pixels on the shortest side.",
  logoHint: "Any photo works — then frame a circle for the header.",
  logoFormatLimits:
    "Limits: JPEG, PNG, WebP, or GIF only, up to 20 MB; shortest side at least 128 px.",
  logoFormatSuggested: "Recommended: square or near-square, from 512×512 px.",
  logoCropTitle: "Icon",
  logoCropHint: "Press and drag to move. Zoom with the slider or scroll wheel.",
  logoCropApply: "Done",
  logoCropZoom: "Zoom",
  logoCropPreview: "Header preview",
  logoCropReplace: "Choose another photo",
  logoCropReset: "Center",
  logoCropDragHint: "Press and drag",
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
  translateLocale: "Translate",
  translateLocaleEmpty: "Fill in the source text first",
  translateAll: "Translate all",
  translationInProgress: "Translating…",
  translationFailed: "Translation failed.",
  translationJobStarting: "Preparing translation…",
  translationJobProfile: "Salon profile",
  translationJobService: "Service",
  translationJobCount: "{done} of {total}",
  translationJobRemaining: "{count} left",
  translationJobDone: "All texts are translated.",
  translationJobHint: "You can close this. Translation continues in the background.",
  services: "Services",
  servicesHint: "Services clients see when they book.",
  serviceCatalogLayoutTitle: "How clients browse services",
  serviceCatalogLayoutHint: "On your public site and in booking.",
  serviceCatalogEnabled: "Switch to a compact searchable list when you have many services",
  serviceCatalogEnabledHint: "Large photo cards work better for a short menu.",
  serviceCatalogMinCount: "Use the list from",
  serviceCatalogMinCountSuffix: "services on site",
  serviceCatalogMinCountHint: "Also turns on automatically with two or more categories (e.g. Hands and Feet).",
  serviceCatalogStatusCards: "Right now: large cards",
  serviceCatalogStatusList: "Right now: compact list ({count} services on site)",
  serviceCatalogDetailSize: "Photo card height",
  serviceCatalogDetailSizeHint: "Same for every service. Longer copy scrolls inside — the row stays aligned.",
  serviceCatalogDetailSizeCompact: "Compact",
  serviceCatalogDetailSizeStandard: "Standard",
  serviceCatalogDetailSizeSpacious: "Spacious",
  serviceCatalogDetailSizeCompactHint: "Short blurbs, quick scan",
  serviceCatalogDetailSizeStandardHint: "Works for most menus",
  serviceCatalogDetailSizeSpaciousHint: "Long stories and bullet lists",
  serviceName: "Name",
  price: "Price",
  pricingModeFixed: "Fixed price",
  pricingModeHourly: "Hourly rate",
  pricePerHour: "Price per hour",
  minDuration: "Minimum duration",
  maxDuration: "Maximum duration",
  hourlyStepHint: "Guests pick a length in 30-minute steps.",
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
  resultPhotos: "Result photos and video",
  resultPhotosHint:
    "Drag to reorder. The first item is the cover — use Crop on photos to adjust framing.",
  resultPhotosFormatLimits:
    "Limits: photos up to 20 MB (JPEG, PNG, WebP, GIF); video up to 80 MB (MP4, WebM, MOV). Other formats or larger files are rejected.",
  resultPhotosFormatSuggested:
    "Recommended on the service card: landscape, aspect about {aspect} ({size}).",
  resultPhotoCover: "Cover",
  resultPhotoMakeCover: "Make cover",
  resultPhotoMoveEarlier: "Move left",
  resultPhotoMoveLater: "Move right",
  resultPhotoCrop: "Crop",
  resultPhotoCropTitle: "What guests will see",
  resultPhotoCropHint: "Drag and zoom the photo inside the frame — this is the crop on your service card.",
  resultPhotoCropDone: "Save crop",
  resultPhotoCropDragHint: "Drag or pinch to choose the crop",
  resultPhotoCropThumbPreview: "List thumbnail",
  resultPhotoCropDetailPreview: "Service card",
  editService: "Edit",
  saveService: "Save service",
  addService: "Add service",
  deleteServiceConfirm: "Delete this service?",
  serviceShowOnSite: "Show on site",
  serviceShowOnSiteHint: "Turn off if clients should not see this service for now.",
  hidden: "hidden",
  noServices: "No services yet.",
  noGallery: "The gallery is empty. Add photos of your work.",
  timeReserve: "Time reserve",
  timeReserveHint:
    "Blocks time after the visit so you can travel. A 1 hour shoot at 13:00 with a 1 hour reserve occupies 13:00–15:00.",
  askBookingQuestions: "Ask questions before booking",
  askBookingQuestionsHint: "The guest answers after picking a time.",
  addBookingQuestion: "Add question",
  bookingQuestionRequired: "Required",
  bookingQuestionPrompt: "Question",
  bookingAnswers: "Answers",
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
  chooseMedia: "Обрати фото або відео",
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
  filterNew: "Нові записи",
  filterAll: "Усі",
  noNewReservations: "Немає нових записів.",
  cancelBookingTitle: "Скасувати запис?",
  cancelBookingBody: "Запис буде скасовано. Можна також прибрати його з календаря зараз.",
  cancelBookingKeep: "Назад",
  cancelBookingOnly: "Скасувати запис",
  cancelAndRemove: "Скасувати й прибрати",
  busyBlockAdd: "Додати івент",
  busyBlockHint: "Закрийте час поза прийомом клієнтів — без клієнта й послуги. Наприклад, щотижневе заняття англійської: оберіть час, увімкніть повтор і готово.",
  busyBlockDate: "Дата",
  busyBlockFrom: "Від",
  busyBlockTo: "До",
  busyBlockNote: "Примітка",
  busyBlockNotePlaceholder: "Англійська, лікар, відпустка…",
  busyBlockRepeat: "Повторювати щотижня",
  busyBlockWeeks: "Тижнів",
  busyBlockTimeInvalid: "Вкажіть час у форматі 10:00",
  busyBlockTimeOrder: "Час «до» має бути пізніше за «від»",
  eventKindReservation: "Резервація",
  eventKindBusy: "Зайнято",
  eventKindReservationHint: "Запис клієнта на послугу — зокрема записи з Instagram. Це звичайна резервація в календарі.",
  selectClient: "Клієнт",
  selectService: "Послуга",
  chooseClient: "Оберіть клієнта",
  chooseService: "Оберіть послугу",
  clientRequired: "Оберіть клієнта",
  serviceRequired: "Оберіть послугу",
  noClientsForEvent: "Ще немає клієнтів. Додайте їх у розділі Клієнти.",
  noServicesForEvent: "Ще немає послуг. Додайте їх у розділі Послуги.",
  newClient: "Новий клієнт",
  phoneRequired: "Вкажіть телефон",
  slotConflict: "Цей час уже зайнятий.",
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
  heroKickerHint: "Наприклад: Преміум-студія.",
  heroHint: "Текст під кнопками",
  heroHintHint: "Наприклад: Оберіть послугу, час і підтвердіть.",
  clients: "Клієнти",
  clientsLead: "Люди, які бронюють, або контакти, які ви додаєте самі.",
  addClient: "Додати клієнта",
  editClient: "Редагувати",
  saveClient: "Зберегти клієнта",
  deleteClientConfirm: "Видалити клієнта?",
  patronExists: "Клієнт із цим телефоном уже є.",
  clientConsent: "Я маю дозвіл цієї людини зберігати її дані.",
  givenName: "Ім’я",
  familyName: "Прізвище",
  noClients: "Поки немає клієнтів.",
  clientNote: "Нотатка",
  email: "Email",
  clientLanguage: "Мова",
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
  callGuest: "Зателефонувати",
  copyPhone: "Копіювати номер",
  phoneCopied: "Скопійовано",
  openInstagram: "Відкрити",
  copyInstagram: "Копіювати нік",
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
  whatsapp: "WhatsApp",
  whatsappPlaceholder: "номер, напр. +420 555 010 404",
  socialsHint: "Заповнені мережі з’являться на сайті.",
  siteSectionProfile: "Профіль",
  siteSectionProfileHint: "Назва, опис і іконка, які бачать клієнти.",
  siteSectionContact: "Контакти",
  siteSectionContactHint: "Телефон і адреса на сайті.",
  siteSectionSocials: "Соцмережі",
  siteSectionLook: "Вигляд сайту",
  siteSectionLookHint: "Колір кнопок і тексту на них для світлої та темної теми сайту.",
  siteSectionHero: "Хіро",
  siteSectionHeroHint: "Текст, фото і читабельність на головному екрані.",
  heroReadability: "Читабельність",
  heroReadabilityHint:
    "Матове скло кладе текст на розмите скло. Скло — прозора картка без розмиття. Темна плашка — суцільна картка. Нічого — лише фото.",
  heroModeNothing: "Нічого",
  heroModeLight: "Світлий текст",
  heroModeDark: "Темний текст",
  heroModeGlass: "Матове скло",
  heroModeClear: "Скло",
  heroModePlaque: "Темна плашка",
  heroTextSize: "Розмір блоку",
  heroTextColor: "Колір тексту",
  heroLivePreview: "Живе прев’ю",
  heroCopyPosition: "Позиція блоку",
  heroCopyPositionHint: "Перетягніть блок на фото або оберіть кут. Він завжди лишається в кадрі.",
  heroCopyPreset: "Пресет позиції",
  heroFitTitle: "Кадр цього фото",
  heroFitContain: "Ціле фото",
  heroFitCover: "Заповнити",
  heroFitHintContain: "Гості бачать знімок повністю.",
  heroFitHintCover: "Посунь фото, щоб обрати, що лишається в кадрі.",
  siteSectionBooking: "Бронювання",
  siteSectionBookingHint: "За замовчуванням для нових послуг. На окремій послузі можна змінити.",
  bookingLeadDays: "На скільки тижнів наперед можна записатись",
  bookingLeadDaysHint: "У календарі гості бачитимуть лише дати в цьому вікні.",
  bookingLeadWeekUnitOne: "тиждень",
  bookingLeadWeekUnitFew: "тижні",
  bookingLeadWeekUnitOther: "тижнів",
  bookingLeadWeeksDecrease: "На тиждень менше",
  bookingLeadWeeksIncrease: "На тиждень більше",
  bookingLeadWeeksUntil: "Останній день у календарі — {date}",
  accentColor: "Колір бренду",
  customHex: "Власний hex",
  brandThemeLight: "Світла тема",
  brandThemeDark: "Темна тема",
  brandButtonFill: "Колір кнопки",
  brandButtonFillUseBrand: "Колір бренду",
  brandButtonText: "Текст на кнопці",
  brandButtonTextAuto: "Автоконтраст",
  brandThemeQuickPick: "Швидкий вибір",
  buttonPreview: "Перегляд кнопки",
  book: "Забронювати",
  heroImage: "Фото й відео на головному екрані",
  heroMediaHint: "Перетягніть, щоб змінити порядок. Перший слайд бачать гості першим.",
  heroMediaFormatLimits:
    "Обмеження: фото до 20 МБ (JPEG, PNG, WebP, GIF); відео до 80 МБ (MP4, WebM, MOV). Інші формати та більші файли не приймаємо.",
  heroMediaFormatSuggested:
    "Рекомендуємо для екрану: альбомний кадр, співвідношення {aspect}, орієнтовно {size}.",
  logoImage: "Іконка в хедері",
  logoTooLarge: "Фото має бути не більше 20 МБ.",
  logoWrongSize: "Найкоротший бік фото має бути щонайменше 128 пікселів.",
  logoHint: "Підійде будь-яке фото — потім кружком оберете, що буде в іконці.",
  logoFormatLimits:
    "Обмеження: лише JPEG, PNG, WebP або GIF, до 20 МБ; найкоротший бік — від 128 px.",
  logoFormatSuggested: "Рекомендуємо: квадрат або майже квадрат, від 512×512 px.",
  logoCropTitle: "Іконка",
  logoCropHint: "Затисни й посунь. Масштаб — повзунок або колесо.",
  logoCropApply: "Готово",
  logoCropZoom: "Масштаб",
  logoCropPreview: "Як у хедері",
  logoCropReplace: "Інше фото",
  logoCropReset: "По центру",
  logoCropDragHint: "Затисни й посунь",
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
  translateLocale: "Перекласти",
  translateLocaleEmpty: "Спочатку заповніть текст основною мовою",
  translateAll: "Перекласти все",
  translationInProgress: "Перекладаємо…",
  translationFailed: "Не вдалося перекласти.",
  translationJobStarting: "Готуємо переклад…",
  translationJobProfile: "Профіль салону",
  translationJobService: "Послуга",
  translationJobCount: "{done} з {total}",
  translationJobRemaining: "Залишилось {count}",
  translationJobDone: "Усі тексти перекладено.",
  translationJobHint: "Можна закрити. Переклад триває у фоні.",
  services: "Послуги",
  servicesHint: "Послуги, які клієнти бачать при бронюванні.",
  serviceCatalogLayoutTitle: "Як клієнти переглядають послуги",
  serviceCatalogLayoutHint: "На публічному сайті та під час бронювання.",
  serviceCatalogEnabled: "Показувати компактний список, коли послуг стає багато",
  serviceCatalogEnabledHint: "Для невеликого меню зручніші великі картки з фото.",
  serviceCatalogMinCount: "Список увімкнути від",
  serviceCatalogMinCountSuffix: "послуг на сайті",
  serviceCatalogMinCountHint: "Також увімкнеться автоматично за двох і більше категорій (наприклад, Руки та Ноги).",
  serviceCatalogStatusCards: "Зараз: великі картки",
  serviceCatalogStatusList: "Зараз: компактний список ({count} послуг на сайті)",
  serviceCatalogDetailSize: "Висота картки з фото",
  serviceCatalogDetailSizeHint: "Однакова для всіх послуг. Довгий опис прокручується всередині — сітка лишається рівною.",
  serviceCatalogDetailSizeCompact: "Компактна",
  serviceCatalogDetailSizeStandard: "Стандартна",
  serviceCatalogDetailSizeSpacious: "Простора",
  serviceCatalogDetailSizeCompactHint: "Короткі описи, швидкий огляд",
  serviceCatalogDetailSizeStandardHint: "Універсально для більшості меню",
  serviceCatalogDetailSizeSpaciousHint: "Довгі історії та списки «що входить»",
  serviceName: "Назва",
  price: "Ціна",
  pricingModeFixed: "Фіксована ціна",
  pricingModeHourly: "Погодинна ставка",
  pricePerHour: "Ціна за годину",
  minDuration: "Мінімальна тривалість",
  maxDuration: "Максимальна тривалість",
  hourlyStepHint: "Гість обирає тривалість кроком 30 хвилин.",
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
  resultPhotos: "Фото й відео результатів",
  resultPhotosHint:
    "Перетягніть для порядку. Перший файл — обкладинка; для фото можна налаштувати кадр.",
  resultPhotosFormatLimits:
    "Обмеження: фото до 20 МБ (JPEG, PNG, WebP, GIF); відео до 80 МБ (MP4, WebM, MOV). Інші формати та більші файли не приймаємо.",
  resultPhotosFormatSuggested:
    "Рекомендуємо на картці послуги: альбомний кадр, {aspect} на сайті ({size}).",
  resultPhotoCover: "Обкладинка",
  resultPhotoMakeCover: "Зробити обкладинкою",
  resultPhotoMoveEarlier: "Перемістити ліворуч",
  resultPhotoMoveLater: "Перемістити праворуч",
  resultPhotoCrop: "Кадр",
  resultPhotoCropTitle: "Що побачать на сайті",
  resultPhotoCropHint: "Перетягніть і збільште фото в рамці — так воно виглядатиме на картці послуги.",
  resultPhotoCropDone: "Зберегти кадр",
  resultPhotoCropDragHint: "Перетягніть і збільште, щоб обрати кадр",
  resultPhotoCropThumbPreview: "Мініатюра в списку",
  resultPhotoCropDetailPreview: "Картка послуги",
  editService: "Редагувати",
  saveService: "Зберегти послугу",
  addService: "Додати послугу",
  deleteServiceConfirm: "Видалити послугу?",
  serviceShowOnSite: "Показувати на сайті",
  serviceShowOnSiteHint: "Вимкніть, якщо послугу поки не потрібно показувати клієнтам.",
  hidden: "приховано",
  noServices: "Поки немає послуг.",
  noGallery: "Галерея порожня. Додайте фото робіт.",
  timeReserve: "Резерв часу",
  timeReserveHint:
    "Блокує час після візиту. Зйомка 1 год о 13:00 з резервом 1 год займає 13:00–15:00.",
  askBookingQuestions: "Питання перед бронью",
  askBookingQuestionsHint: "Гість відповість після вибору години.",
  addBookingQuestion: "Додати питання",
  bookingQuestionRequired: "Обов’язкове",
  bookingQuestionPrompt: "Питання",
  bookingAnswers: "Відповіді",
};

const adminRu: BookslotAdminTranslations = {
  calendar: "Календарь",
  week: "Неделя",
  day: "День",
  month: "Месяц",
  list: "Список",
  today: "Сегодня",
  previous: "Назад",
  next: "Далее",
  copyWeekdays: "Скопировать Пн–Пт",
  choosePhoto: "Выбрать фото",
  chooseMedia: "Выбрать фото или видео",
  photoTooLarge: "Файл слишком большой (фото 20 МБ, видео 80 МБ).",
  analyticsTitle: "Статистика",
  thisMonth: "Этот месяц",
  reservations: "Бронирования",
  confirmedCount: "Подтверждено",
  revenueConfirmed: "Выручка (подтверждено)",
  noShowPct: "No-show %",
  servicesInCatalog: "Услуги в каталоге",
  reservationStatuses: "Статусы бронирований",
  workspace: "Workspace",
  status: "Статус",
  statusAll: "Все",
  statusPending: "Ожидает",
  statusConfirmed: "Подтверждено",
  statusCancelled: "Отменено",
  statusNoShow: "No-show",
  statusBlocked: "Занято",
  noReservations: "Нет бронирований за этот период.",
  filterNew: "Новые записи",
  filterAll: "Все",
  noNewReservations: "Нет новых записей.",
  cancelBookingTitle: "Отменить запись?",
  cancelBookingBody: "Запись будет отменена. Можно также убрать её из календаря сейчас.",
  cancelBookingKeep: "Назад",
  cancelBookingOnly: "Отменить запись",
  cancelAndRemove: "Отменить и убрать",
  busyBlockAdd: "Добавить ивент",
  busyBlockHint: "Закройте время вне приёма клиентов — без клиента и услуги. Например, еженедельное занятие английским: выберите время, включите повтор и готово.",
  busyBlockDate: "Дата",
  busyBlockFrom: "От",
  busyBlockTo: "До",
  busyBlockNote: "Примечание",
  busyBlockNotePlaceholder: "Английский, врач, отпуск…",
  busyBlockRepeat: "Повторять каждую неделю",
  busyBlockWeeks: "Недель",
  busyBlockTimeInvalid: "Укажите время в формате 10:00",
  busyBlockTimeOrder: "Время «до» должно быть позже «от»",
  eventKindReservation: "Резервация",
  eventKindBusy: "Занято",
  eventKindReservationHint: "Запись клиента на услугу — в том числе записи из Instagram. Это обычная резервация в календаре.",
  selectClient: "Клиент",
  selectService: "Услуга",
  chooseClient: "Выберите клиента",
  chooseService: "Выберите услугу",
  clientRequired: "Выберите клиента",
  serviceRequired: "Выберите услугу",
  noClientsForEvent: "Ещё нет клиентов. Добавьте их в разделе Клиенты.",
  noServicesForEvent: "Ещё нет услуг. Добавьте их в разделе Услуги.",
  newClient: "Новый клиент",
  phoneRequired: "Укажите телефон",
  slotConflict: "Это время уже занято.",
  eventDetails: "Детали ивента",
  confirm: "Подтвердить",
  cancel: "Отменить",
  deleteEventConfirm: "Удалить этот ивент? Он исчезнет из календаря навсегда.",
  weekdays: ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"],
  weekdaysShort: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  gallery: "Галерея",
  imagePath: "Путь к изображению (URL)",
  caption: "Подпись",
  addToGallery: "Добавить в галерею",
  deleteGalleryConfirm: "Удалить элемент галереи?",
  delete: "Удалить",
  openingHours: "Часы работы",
  saved: "Сохранено",
  save: "Сохранить",
  closed: "Выходной",
  from: "С",
  to: "До",
  saveHours: "Сохранить часы",
  hourLineClosed: "закрыто",
  salonProfile: "Профиль студии",
  subdomain: "Поддомен",
  salonName: "Название",
  salonTagline: "Слоган под названием",
  salonTaglineHint: "Короткая строка под названием студии. Пустое — не показывается.",
  heroKicker: "Надпись над названием",
  heroKickerHint: "Например: Премиум-студия.",
  heroHint: "Текст под кнопками",
  heroHintHint: "Например: Выберите услугу, время и подтвердите.",
  clients: "Клиенты",
  clientsLead: "Люди, которые бронируют, или контакты, которые вы добавляете сами.",
  addClient: "Добавить клиента",
  editClient: "Редактировать",
  saveClient: "Сохранить клиента",
  deleteClientConfirm: "Удалить клиента?",
  patronExists: "Клиент с этим телефоном уже есть.",
  clientConsent: "У меня есть разрешение этого человека сохранить его данные.",
  givenName: "Имя",
  familyName: "Фамилия",
  noClients: "Пока нет клиентов.",
  clientNote: "Заметка",
  email: "Email",
  clientLanguage: "Язык",
  noVisits: "Пока нет визитов.",
  visits: "визитов",
  lastVisit: "Последний",
  nextVisit: "Следующий",
  visitsHistory: "История визитов",
  backToClients: "Назад к клиентам",
  noteSaved: "Заметка сохранена.",
  about: "Обо мне",
  aboutHint: "Жирный, списки и абзацы. Можно вставить текст из Docs или Word.",
  formatBold: "Жирный",
  formatItalic: "Курсив",
  formatUnderline: "Подчёркивание",
  formatBullets: "Список",
  formatNumbers: "Нумерованный список",
  phone: "Телефон",
  callGuest: "Позвонить",
  copyPhone: "Копировать номер",
  phoneCopied: "Скопировано",
  openInstagram: "Открыть",
  copyInstagram: "Копировать ник",
  phonePlaceholder: "+420 555 010 404",
  addressLine: "Адрес",
  addressLinePlaceholder: "Начните вводить адрес",
  city: "Город",
  cityPlaceholder: "Praha",
  addressHint: "Выберите адрес из подсказок Google, чтобы на сайте он открылся точно в картах.",
  addressMapsError: "Поиск адреса сейчас недоступен. Введите его вручную.",
  addressNoResults: "Нет адресов по этому запросу",
  addressClear: "Очистить адрес",
  addressPinned: "Точка сохранена в Google Maps",
  addressChange: "Изменить",
  addressOpenMaps: "Открыть в Google Maps",
  instagram: "Instagram",
  instagramPlaceholder: "ник без @",
  facebook: "Facebook",
  facebookPlaceholder: "название страницы или полная ссылка",
  tiktok: "TikTok",
  tiktokPlaceholder: "ник без @",
  youtube: "YouTube",
  youtubePlaceholder: "ник без @",
  pinterest: "Pinterest",
  pinterestPlaceholder: "ник без @",
  telegram: "Telegram",
  telegramPlaceholder: "ник без @",
  x: "X",
  xPlaceholder: "ник без @",
  whatsapp: "WhatsApp",
  whatsappPlaceholder: "номер, напр. +420 555 010 404",
  socialsHint: "Заполненные сети появятся на сайте.",
  siteSectionProfile: "Профиль",
  siteSectionProfileHint: "Название, описание и иконка, которые видят клиенты.",
  siteSectionContact: "Контакты",
  siteSectionContactHint: "Телефон и адрес на сайте.",
  siteSectionSocials: "Соцсети",
  siteSectionLook: "Вид сайта",
  siteSectionLookHint: "Цвет кнопок и текста на них для светлой и тёмной темы сайта.",
  siteSectionHero: "Хиро",
  siteSectionHeroHint: "Текст, фото и читаемость на главном экране.",
  heroReadability: "Читаемость",
  heroReadabilityHint:
    "Матовое стекло кладёт текст на размытое стекло. Стекло — прозрачная карточка без матового эффекта. Тёмная плашка — сплошная карточка. Ничего — только фото.",
  heroModeNothing: "Ничего",
  heroModeLight: "Светлый текст",
  heroModeDark: "Тёмный текст",
  heroModeGlass: "Матовое стекло",
  heroModeClear: "Стекло",
  heroModePlaque: "Тёмная плашка",
  heroTextSize: "Размер блока",
  heroTextColor: "Цвет текста",
  heroLivePreview: "Живое превью",
  heroCopyPosition: "Позиция блока",
  heroCopyPositionHint: "Перетащите блок по фото или выберите угол. Он всегда остаётся в кадре.",
  heroCopyPreset: "Пресет позиции",
  heroFitTitle: "Кадр этого фото",
  heroFitContain: "Всё фото",
  heroFitCover: "Заполнить",
  heroFitHintContain: "Гости видят снимок целиком.",
  heroFitHintCover: "Подвиньте фото, чтобы выбрать кадр.",
  siteSectionBooking: "Бронирование",
  siteSectionBookingHint: "По умолчанию для новых услуг. На отдельной услуге можно изменить.",
  bookingLeadDays: "На сколько недель вперёд можно записаться",
  bookingLeadDaysHint: "В календаре гости увидят только даты в этом окне.",
  bookingLeadWeekUnitOne: "неделя",
  bookingLeadWeekUnitFew: "недели",
  bookingLeadWeekUnitOther: "недель",
  bookingLeadWeeksDecrease: "На неделю меньше",
  bookingLeadWeeksIncrease: "На неделю больше",
  bookingLeadWeeksUntil: "Последний день в календаре — {date}",
  accentColor: "Цвет бренда",
  customHex: "Свой hex",
  brandThemeLight: "Светлая тема",
  brandThemeDark: "Тёмная тема",
  brandButtonFill: "Цвет кнопки",
  brandButtonFillUseBrand: "Цвет бренда",
  brandButtonText: "Текст на кнопке",
  brandButtonTextAuto: "Автоконтраст",
  brandThemeQuickPick: "Быстрый выбор",
  buttonPreview: "Просмотр кнопки",
  book: "Забронировать",
  heroImage: "Фото и видео на главном экране",
  heroMediaHint: "Перетащите, чтобы изменить порядок. Первый слайд гости видят первым.",
  heroMediaFormatLimits:
    "Ограничения: фото до 20 МБ (JPEG, PNG, WebP, GIF); видео до 80 МБ (MP4, WebM, MOV). Другие форматы и более крупные файлы не принимаем.",
  heroMediaFormatSuggested:
    "Рекомендуем для экрана: альбомный кадр, соотношение {aspect}, ориентировочно {size}.",
  logoImage: "Иконка в хедере",
  logoTooLarge: "Фото должно быть не больше 20 МБ.",
  logoWrongSize: "Короткая сторона фото должна быть не меньше 128 пикселей.",
  logoHint: "Подойдёт любое фото — затем кругом выберите, что попадёт в иконку.",
  logoFormatLimits:
    "Ограничения: только JPEG, PNG, WebP или GIF, до 20 МБ; короткая сторона — от 128 px.",
  logoFormatSuggested: "Рекомендуем: квадрат или почти квадрат, от 512×512 px.",
  logoCropTitle: "Иконка",
  logoCropHint: "Зажмите и сдвиньте. Масштаб — ползунок или колесо.",
  logoCropApply: "Готово",
  logoCropZoom: "Масштаб",
  logoCropPreview: "Как в хедере",
  logoCropReplace: "Другое фото",
  logoCropReset: "По центру",
  logoCropDragHint: "Зажмите и сдвиньте",
  saveProfile: "Сохранить профиль",
  translating: "Переводим на другие языки…",
  translationPolicyTitle: "Обновить переводы?",
  translationPolicyBody: "Вы изменили исходный текст, а в некоторых языках есть ручные правки.",
  translationPolicyReplaceAuto: "Заменить автоматические переводы",
  translationPolicyKeepManual: "Оставить мои правки",
  translationPolicyRemember: "Запомнить выбор",
  translations: "Переводы",
  translationsHint: "Редактируйте тексты на других языках. Сохранённые значения останутся ручными.",
  saveTranslations: "Сохранить переводы",
  translateLocale: "Перевести",
  translateLocaleEmpty: "Сначала заполните текст основным языком",
  translateAll: "Перевести всё",
  translationInProgress: "Переводим…",
  translationFailed: "Не удалось перевести.",
  translationJobStarting: "Готовим перевод…",
  translationJobProfile: "Профиль салона",
  translationJobService: "Услуга",
  translationJobCount: "{done} из {total}",
  translationJobRemaining: "Осталось {count}",
  translationJobDone: "Все тексты переведены.",
  translationJobHint: "Можно закрыть. Перевод идёт в фоне.",
  services: "Услуги",
  servicesHint: "Услуги, которые клиенты видят при бронировании.",
  serviceCatalogLayoutTitle: "Как клиенты смотрят услуги",
  serviceCatalogLayoutHint: "На публичном сайте и при бронировании.",
  serviceCatalogEnabled: "Показывать компактный список, когда услуг становится много",
  serviceCatalogEnabledHint: "Для короткого меню удобнее крупные карточки с фото.",
  serviceCatalogMinCount: "Список включать от",
  serviceCatalogMinCountSuffix: "услуг на сайте",
  serviceCatalogMinCountHint: "Также включается автоматически при двух и более категориях (например, Руки и Ноги).",
  serviceCatalogStatusCards: "Сейчас: крупные карточки",
  serviceCatalogStatusList: "Сейчас: компактный список ({count} услуг на сайте)",
  serviceCatalogDetailSize: "Высота карточки с фото",
  serviceCatalogDetailSizeHint: "Одинаковая для всех услуг. Длинный текст прокручивается внутри — сетка остаётся ровной.",
  serviceCatalogDetailSizeCompact: "Компактная",
  serviceCatalogDetailSizeStandard: "Стандартная",
  serviceCatalogDetailSizeSpacious: "Просторная",
  serviceCatalogDetailSizeCompactHint: "Короткие описания, быстрый обзор",
  serviceCatalogDetailSizeStandardHint: "Подходит большинству меню",
  serviceCatalogDetailSizeSpaciousHint: "Длинные тексты и списки «что входит»",
  serviceName: "Название",
  price: "Цена",
  pricingModeFixed: "Фиксированная цена",
  pricingModeHourly: "Почасовая ставка",
  pricePerHour: "Цена за час",
  minDuration: "Минимальная длительность",
  maxDuration: "Максимальная длительность",
  hourlyStepHint: "Гость выбирает длительность шагом 30 минут.",
  currency: "Валюта",
  currencyHint: "По умолчанию для новых услуг. На отдельной услуге можно изменить.",
  minutes: "Минуты",
  hours: "Часы",
  serviceDescription: "Описание",
  serviceCategory: "Группа",
  serviceCategoryHint: "Выберите группу — так услуги соберутся в меню на сайте.",
  serviceCategoryNone: "Без группы",
  serviceCategoryAdd: "Новая группа",
  serviceCategoryNewPlaceholder: "Название группы",
  serviceCategoryEdit: "Редактировать группу",
  serviceCategoryDelete: "Удалить группу",
  serviceCategoryDeleteConfirm: "Удалить группу «{name}»? Услуги останутся, просто без группы.",
  resultPhotos: "Фото и видео результатов",
  resultPhotosHint:
    "Перетащите для порядка. Первый файл — обложка; для фото можно настроить кадр.",
  resultPhotosFormatLimits:
    "Ограничения: фото до 20 МБ (JPEG, PNG, WebP, GIF); видео до 80 МБ (MP4, WebM, MOV). Другие форматы и более крупные файлы не принимаем.",
  resultPhotosFormatSuggested:
    "Рекомендуем на карточке услуги: альбомный кадр, {aspect} на сайте ({size}).",
  resultPhotoCover: "Обложка",
  resultPhotoMakeCover: "Сделать обложкой",
  resultPhotoMoveEarlier: "Переместить влево",
  resultPhotoMoveLater: "Переместить вправо",
  resultPhotoCrop: "Кадр",
  resultPhotoCropTitle: "Что увидят на сайте",
  resultPhotoCropHint: "Перетащите и увеличьте фото в рамке — так оно будет на карточке услуги.",
  resultPhotoCropDone: "Сохранить кадр",
  resultPhotoCropDragHint: "Перетащите и увеличьте, чтобы выбрать кадр",
  resultPhotoCropThumbPreview: "Миниатюра в списке",
  resultPhotoCropDetailPreview: "Карточка услуги",
  editService: "Редактировать",
  saveService: "Сохранить услугу",
  addService: "Добавить услугу",
  deleteServiceConfirm: "Удалить услугу?",
  serviceShowOnSite: "Показывать на сайте",
  serviceShowOnSiteHint: "Отключите, если услугу пока не нужно показывать клиентам.",
  hidden: "скрыто",
  noServices: "Пока нет услуг.",
  noGallery: "Галерея пуста. Добавьте фото работ.",
  timeReserve: "Резерв времени",
  timeReserveHint:
    "Блокирует время после визита. Съёмка 1 ч в 13:00 с резервом 1 ч занимает 13:00–15:00.",
  askBookingQuestions: "Вопросы перед бронью",
  askBookingQuestionsHint: "Гость ответит после выбора времени.",
  addBookingQuestion: "Добавить вопрос",
  bookingQuestionRequired: "Обязательный",
  bookingQuestionPrompt: "Вопрос",
  bookingAnswers: "Ответы",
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
  chooseMedia: "Foto oder Video wählen",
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
  filterNew: "Neue Buchungen",
  filterAll: "Alle",
  noNewReservations: "Keine neuen Buchungen.",
  cancelBookingTitle: "Buchung stornieren?",
  cancelBookingBody: "Die Buchung wird storniert. Sie können sie jetzt auch aus dem Kalender entfernen.",
  cancelBookingKeep: "Zurück",
  cancelBookingOnly: "Buchung stornieren",
  cancelAndRemove: "Stornieren und entfernen",
  busyBlockAdd: "Event hinzufügen",
  busyBlockHint: "Blockieren Sie Zeit außerhalb der Kundenzeiten — ohne Kundin und Leistung. Z. B. wöchentlicher Englischkurs: Zeit wählen, Wiederholung aktivieren, fertig.",
  busyBlockDate: "Datum",
  busyBlockFrom: "Von",
  busyBlockTo: "Bis",
  busyBlockNote: "Notiz",
  busyBlockNotePlaceholder: "Englisch, Arzt, Urlaub…",
  busyBlockRepeat: "Wöchentlich wiederholen",
  busyBlockWeeks: "Wochen",
  busyBlockTimeInvalid: "Uhrzeit im Format 10:00 eingeben",
  busyBlockTimeOrder: "Bis muss nach Von liegen",
  eventKindReservation: "Reservierung",
  eventKindBusy: "Belegt",
  eventKindReservationHint: "Kundin für eine Leistung eintragen — auch Termine aus Instagram. Das wird eine echte Reservierung im Kalender.",
  selectClient: "Kundin",
  selectService: "Leistung",
  chooseClient: "Kundin wählen",
  chooseService: "Leistung wählen",
  clientRequired: "Bitte eine Kundin wählen",
  serviceRequired: "Bitte eine Leistung wählen",
  noClientsForEvent: "Noch keine Kundinnen. Legen Sie sie unter Kunden an.",
  noServicesForEvent: "Noch keine Leistungen. Legen Sie sie unter Leistungen an.",
  newClient: "Neue Kundin",
  phoneRequired: "Telefonnummer eingeben",
  slotConflict: "Dieser Termin ist bereits belegt.",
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
  heroKickerHint: "z. B. Premium-Studio.",
  heroHint: "Text unter den Buttons",
  heroHintHint: "z. B. Leistung wählen, Zeit, bestätigen.",
  clients: "Kunden",
  clientsLead: "Personen, die buchen, oder Kontakte, die Sie selbst anlegen.",
  addClient: "Kunde hinzufügen",
  editClient: "Bearbeiten",
  saveClient: "Kunden speichern",
  deleteClientConfirm: "Diesen Kunden löschen?",
  patronExists: "Ein Kunde mit dieser Telefonnummer existiert bereits.",
  clientConsent: "Ich habe die Erlaubnis dieser Person, ihre Daten zu speichern.",
  givenName: "Vorname",
  familyName: "Nachname",
  noClients: "Noch keine Kunden.",
  clientNote: "Notiz",
  email: "E-Mail",
  clientLanguage: "Sprache",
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
  callGuest: "Anrufen",
  copyPhone: "Nummer kopieren",
  phoneCopied: "Kopiert",
  openInstagram: "Öffnen",
  copyInstagram: "Handle kopieren",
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
  whatsapp: "WhatsApp",
  whatsappPlaceholder: "Nummer, z. B. +420 555 010 404",
  socialsHint: "Ausgefüllte Netzwerke erscheinen auf der Website.",
  siteSectionProfile: "Profil",
  siteSectionProfileHint: "Name, Beschreibung und Icon, die Kundinnen sehen.",
  siteSectionContact: "Kontakt",
  siteSectionContactHint: "Telefon und Adresse auf der Website.",
  siteSectionSocials: "Soziale Netzwerke",
  siteSectionLook: "Erscheinungsbild",
  siteSectionLookHint: "Button-Farbe und Beschriftung für helles und dunkles Website-Design.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Text, Fotos und Lesbarkeit auf dem Startbildschirm.",
  heroReadability: "Lesbarkeit",
  heroReadabilityHint:
    "Milchglas legt den Text auf unscharfes Glas. Glas ist eine klare Karte ohne Frost. Dunkle Tafel ist eine volle Karte. Nichts ist nur das Foto.",
  heroModeNothing: "Nichts",
  heroModeLight: "Heller Text",
  heroModeDark: "Dunkler Text",
  heroModeGlass: "Milchglas",
  heroModeClear: "Glas",
  heroModePlaque: "Dunkle Tafel",
  heroTextSize: "Blockgröße",
  heroTextColor: "Textfarbe",
  heroLivePreview: "Live-Vorschau",
  heroCopyPosition: "Position des Blocks",
  heroCopyPositionHint: "Ziehen Sie den Block auf das Foto oder wählen Sie eine Ecke. Er bleibt immer im Bild.",
  heroCopyPreset: "Positionsvorlage",
  heroFitTitle: "Ausschnitt dieses Fotos",
  heroFitContain: "Ganzes Foto",
  heroFitCover: "Füllen",
  heroFitHintContain: "Gäste sehen das komplette Foto.",
  heroFitHintCover: "Ziehen Sie das Foto, um den Ausschnitt zu wählen.",
  siteSectionBooking: "Buchung",
  siteSectionBookingHint: "Standard für neue Leistungen. Bei einer einzelnen Leistung können Sie sie ändern.",
  bookingLeadDays: "Wie viele Wochen im Voraus gebucht werden kann",
  bookingLeadDaysHint: "Im Kalender erscheinen nur Termine in diesem Zeitraum.",
  bookingLeadWeekUnitOne: "Woche",
  bookingLeadWeekUnitFew: "Wochen",
  bookingLeadWeekUnitOther: "Wochen",
  bookingLeadWeeksDecrease: "Eine Woche weniger",
  bookingLeadWeeksIncrease: "Eine Woche mehr",
  bookingLeadWeeksUntil: "Letzter Tag im Kalender: {date}",
  accentColor: "Markenfarbe",
  customHex: "Eigenes Hex",
  brandThemeLight: "Hell",
  brandThemeDark: "Dunkel",
  brandButtonFill: "Button-Füllung",
  brandButtonFillUseBrand: "Markenfarbe",
  brandButtonText: "Button-Text",
  brandButtonTextAuto: "Auto-Kontrast",
  brandThemeQuickPick: "Schnellauswahl",
  buttonPreview: "Button-Vorschau",
  book: "Buchen",
  heroImage: "Hero-Fotos und Video",
  heroMediaHint: "Ziehen zum Sortieren. Die erste Folie sehen Gäste zuerst.",
  heroMediaFormatLimits:
    "Grenzen: Fotos max. 20 MB (JPEG, PNG, WebP, GIF); Video max. 80 MB (MP4, WebM, MOV). Andere Formate oder größere Dateien lehnen wir ab.",
  heroMediaFormatSuggested:
    "Empfohlen für den Hero: Querformat, Seitenverhältnis ca. {aspect}, etwa {size}.",
  logoImage: "Icon in der Kopfzeile",
  logoTooLarge: "Das Foto darf höchstens 20 MB groß sein.",
  logoWrongSize: "Die kürzere Seite muss mindestens 128 Pixel haben.",
  logoHint: "Jedes Foto funktioniert — danach den Kreis für den Header festlegen.",
  logoFormatLimits:
    "Grenzen: nur JPEG, PNG, WebP oder GIF, max. 20 MB; kürzere Seite mindestens 128 px.",
  logoFormatSuggested: "Empfohlen: quadratisch oder fast quadratisch, ab 512×512 px.",
  logoCropTitle: "Icon",
  logoCropHint: "Gedrückt halten und verschieben. Zoom per Regler oder Rad.",
  logoCropApply: "Fertig",
  logoCropZoom: "Zoom",
  logoCropPreview: "Header-Vorschau",
  logoCropReplace: "Anderes Foto",
  logoCropReset: "Zentrieren",
  logoCropDragHint: "Gedrückt halten und ziehen",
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
  translateLocale: "Übersetzen",
  translateLocaleEmpty: "Zuerst den Text in der Ausgangssprache ausfüllen",
  translateAll: "Alles übersetzen",
  translationInProgress: "Übersetzung läuft…",
  translationFailed: "Übersetzung fehlgeschlagen.",
  translationJobStarting: "Übersetzung wird vorbereitet…",
  translationJobProfile: "Salonprofil",
  translationJobService: "Leistung",
  translationJobCount: "{done} von {total}",
  translationJobRemaining: "Noch {count}",
  translationJobDone: "Alle Texte sind übersetzt.",
  translationJobHint: "Sie können schließen. Die Übersetzung läuft im Hintergrund weiter.",
  services: "Leistungen",
  servicesHint: "Leistungen, die Kunden bei der Buchung sehen.",
  serviceCatalogLayoutTitle: "Wie Kund:innen Leistungen sehen",
  serviceCatalogLayoutHint: "Auf der Website und in der Buchung.",
  serviceCatalogEnabled: "Bei vielen Leistungen auf eine kompakte Liste wechseln",
  serviceCatalogEnabledHint: "Bei wenigen Leistungen bleiben große Fotokarten.",
  serviceCatalogMinCount: "Liste ab",
  serviceCatalogMinCountSuffix: "Leistungen auf der Website",
  serviceCatalogMinCountHint: "Schaltet auch automatisch bei zwei oder mehr Kategorien ein (z. B. Hände und Füße).",
  serviceCatalogStatusCards: "Aktuell: große Karten",
  serviceCatalogStatusList: "Aktuell: kompakte Liste ({count} Leistungen auf der Website)",
  serviceCatalogDetailSize: "Höhe der Fotokarte",
  serviceCatalogDetailSizeHint: "Für alle Leistungen gleich. Längerer Text scrollt innen — das Layout bleibt bündig.",
  serviceCatalogDetailSizeCompact: "Kompakt",
  serviceCatalogDetailSizeStandard: "Standard",
  serviceCatalogDetailSizeSpacious: "Großzügig",
  serviceCatalogDetailSizeCompactHint: "Kurze Texte, schneller Überblick",
  serviceCatalogDetailSizeStandardHint: "Passt zu den meisten Menüs",
  serviceCatalogDetailSizeSpaciousHint: "Lange Texte und Aufzählungen",
  serviceName: "Name",
  price: "Preis",
  pricingModeFixed: "Festpreis",
  pricingModeHourly: "Stundensatz",
  pricePerHour: "Preis pro Stunde",
  minDuration: "Mindestdauer",
  maxDuration: "Höchstdauer",
  hourlyStepHint: "Gäste wählen die Dauer in 30-Minuten-Schritten.",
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
  resultPhotos: "Ergebnisfotos und -videos",
  resultPhotosHint:
    "Ziehen zum Sortieren. Die erste Datei ist das Cover — bei Fotos können Sie den Ausschnitt wählen.",
  resultPhotosFormatLimits:
    "Grenzen: Fotos max. 20 MB (JPEG, PNG, WebP, GIF); Video max. 80 MB (MP4, WebM, MOV). Andere Formate oder größere Dateien lehnen wir ab.",
  resultPhotosFormatSuggested:
    "Empfohlen auf der Service-Karte: Querformat, ca. {aspect} ({size}).",
  resultPhotoCover: "Cover",
  resultPhotoMakeCover: "Als Cover setzen",
  resultPhotoMoveEarlier: "Nach links",
  resultPhotoMoveLater: "Nach rechts",
  resultPhotoCrop: "Ausschnitt",
  resultPhotoCropTitle: "Was Gäste auf der Website sehen",
  resultPhotoCropHint: "Ziehen und zoomen Sie das Foto im Rahmen — so erscheint es auf der Service-Karte.",
  resultPhotoCropDone: "Ausschnitt speichern",
  resultPhotoCropDragHint: "Ziehen oder zoomen, um den Ausschnitt zu wählen",
  resultPhotoCropThumbPreview: "Listen-Miniatur",
  resultPhotoCropDetailPreview: "Service-Karte",
  editService: "Bearbeiten",
  saveService: "Leistung speichern",
  addService: "Leistung hinzufügen",
  deleteServiceConfirm: "Diese Leistung löschen?",
  serviceShowOnSite: "Auf der Website anzeigen",
  serviceShowOnSiteHint: "Ausschalten, wenn Kund:innen die Leistung vorerst nicht sehen sollen.",
  hidden: "ausgeblendet",
  noServices: "Noch keine Leistungen.",
  noGallery: "Die Galerie ist leer. Fügen Sie Fotos Ihrer Arbeit hinzu.",
  timeReserve: "Zeitreserve",
  timeReserveHint:
    "Blockiert Zeit nach dem Termin für Anfahrt. Ein 1-stündiges Shooting um 13:00 mit 1 Stunde Reserve belegt 13:00–15:00.",
  askBookingQuestions: "Fragen vor der Buchung stellen",
  askBookingQuestionsHint: "Der Gast antwortet nach der Uhrzeitwahl.",
  addBookingQuestion: "Frage hinzufügen",
  bookingQuestionRequired: "Pflicht",
  bookingQuestionPrompt: "Frage",
  bookingAnswers: "Antworten",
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
  chooseMedia: "Choisir une photo ou une vidéo",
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
  filterNew: "Nouvelles réservations",
  filterAll: "Tout",
  noNewReservations: "Aucune nouvelle réservation.",
  cancelBookingTitle: "Annuler la réservation ?",
  cancelBookingBody: "La réservation sera annulée. Vous pouvez aussi la retirer du calendrier maintenant.",
  cancelBookingKeep: "Retour",
  cancelBookingOnly: "Annuler la réservation",
  cancelAndRemove: "Annuler et retirer",
  busyBlockAdd: "Ajouter un événement",
  busyBlockHint: "Bloquez du temps hors accueil client — sans cliente ni prestation. Par ex. un cours d’anglais hebdomadaire : choisissez l’heure, activez la répétition, c’est fait.",
  busyBlockDate: "Date",
  busyBlockFrom: "De",
  busyBlockTo: "À",
  busyBlockNote: "Note",
  busyBlockNotePlaceholder: "Anglais, médecin, congés…",
  busyBlockRepeat: "Répéter chaque semaine",
  busyBlockWeeks: "Semaines",
  busyBlockTimeInvalid: "Saisissez une heure au format 10:00",
  busyBlockTimeOrder: "À doit être après De",
  eventKindReservation: "Réservation",
  eventKindBusy: "Occupé",
  eventKindReservationHint: "Inscrire une cliente pour une prestation — y compris les rendez-vous venant d’Instagram. Cela devient une vraie réservation dans le calendrier.",
  selectClient: "Cliente",
  selectService: "Prestation",
  chooseClient: "Choisir une cliente",
  chooseService: "Choisir une prestation",
  clientRequired: "Choisissez une cliente",
  serviceRequired: "Choisissez une prestation",
  noClientsForEvent: "Pas encore de clientes. Ajoutez-les dans Clients.",
  noServicesForEvent: "Pas encore de prestations. Ajoutez-les dans Prestations.",
  newClient: "Nouvelle cliente",
  phoneRequired: "Indiquez le téléphone",
  slotConflict: "Ce créneau est déjà pris.",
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
  heroKickerHint: "ex. Studio premium.",
  heroHint: "Texte sous les boutons",
  heroHintHint: "ex. Choisissez une prestation, un créneau, confirmez.",
  clients: "Clients",
  clientsLead: "Les personnes qui réservent, ou les contacts que vous ajoutez.",
  addClient: "Ajouter un client",
  editClient: "Modifier",
  saveClient: "Enregistrer le client",
  deleteClientConfirm: "Supprimer ce client ?",
  patronExists: "Un client avec ce numéro de téléphone existe déjà.",
  clientConsent: "J’ai l’autorisation de cette personne d’enregistrer ses informations.",
  givenName: "Prénom",
  familyName: "Nom",
  noClients: "Aucun client pour le moment.",
  clientNote: "Note",
  email: "E-mail",
  clientLanguage: "Langue",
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
  callGuest: "Appeler",
  copyPhone: "Copier le numéro",
  phoneCopied: "Copié",
  openInstagram: "Ouvrir",
  copyInstagram: "Copier l’identifiant",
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
  whatsapp: "WhatsApp",
  whatsappPlaceholder: "numéro, ex. +420 555 010 404",
  socialsHint: "Les réseaux renseignés apparaissent sur le site.",
  siteSectionProfile: "Profil",
  siteSectionProfileHint: "Nom, description et icône visibles par les clients.",
  siteSectionContact: "Contact",
  siteSectionContactHint: "Téléphone et adresse sur le site.",
  siteSectionSocials: "Réseaux sociaux",
  siteSectionLook: "Apparence du site",
  siteSectionLookHint: "Couleur des boutons et du texte pour les thèmes clair et sombre du site.",
  siteSectionHero: "Hero",
  siteSectionHeroHint: "Texte, photos et lisibilité sur l’écran d’ouverture.",
  heroReadability: "Lisibilité",
  heroReadabilityHint:
    "Verre dépoli pose le texte sur du verre flou. Verre est une carte claire sans givre. Plaque sombre est une carte opaque. Rien = la photo seule.",
  heroModeNothing: "Rien",
  heroModeLight: "Texte clair",
  heroModeDark: "Texte sombre",
  heroModeGlass: "Verre dépoli",
  heroModeClear: "Verre",
  heroModePlaque: "Plaque sombre",
  heroTextSize: "Taille du bloc",
  heroTextColor: "Couleur du texte",
  heroLivePreview: "Aperçu en direct",
  heroCopyPosition: "Position du bloc",
  heroCopyPositionHint: "Glissez le bloc sur la photo ou choisissez un coin. Il reste toujours dans le cadre.",
  heroCopyPreset: "Préréglage de position",
  heroFitTitle: "Cadrage de cette photo",
  heroFitContain: "Photo entière",
  heroFitCover: "Remplir",
  heroFitHintContain: "Les visiteurs voient la photo entière.",
  heroFitHintCover: "Glissez la photo pour choisir le cadrage.",
  siteSectionBooking: "Réservation",
  siteSectionBookingHint: "Par défaut pour les nouvelles prestations. Vous pouvez la changer sur une prestation.",
  bookingLeadDays: "Combien de semaines à l’avance on peut réserver",
  bookingLeadDaysHint: "Le calendrier n’affiche que les dates dans cette fenêtre.",
  bookingLeadWeekUnitOne: "semaine",
  bookingLeadWeekUnitFew: "semaines",
  bookingLeadWeekUnitOther: "semaines",
  bookingLeadWeeksDecrease: "Une semaine de moins",
  bookingLeadWeeksIncrease: "Une semaine de plus",
  bookingLeadWeeksUntil: "Dernier jour du calendrier : {date}",
  accentColor: "Couleur de marque",
  customHex: "Hex personnalisé",
  brandThemeLight: "Thème clair",
  brandThemeDark: "Thème sombre",
  brandButtonFill: "Fond du bouton",
  brandButtonFillUseBrand: "Couleur de marque",
  brandButtonText: "Texte du bouton",
  brandButtonTextAuto: "Contraste auto",
  brandThemeQuickPick: "Choix rapides",
  buttonPreview: "Aperçu du bouton",
  book: "Réserver",
  heroImage: "Photos et vidéo d’accueil",
  heroMediaHint: "Glissez pour réordonner. La première image est celle que voient les visiteurs.",
  heroMediaFormatLimits:
    "Limites : photos max. 20 Mo (JPEG, PNG, WebP, GIF) ; vidéo max. 80 Mo (MP4, WebM, MOV). Autres formats ou fichiers plus lourds refusés.",
  heroMediaFormatSuggested:
    "Recommandé pour l’accueil : format paysage, ratio env. {aspect}, vers {size}.",
  logoImage: "Icône d’en-tête",
  logoTooLarge: "La photo doit faire 20 Mo ou moins.",
  logoWrongSize: "Utilisez une photo d’au moins 128 pixels sur le plus petit côté.",
  logoHint: "N’importe quelle photo convient — encadrez ensuite un cercle pour l’en-tête.",
  logoFormatLimits:
    "Limites : JPEG, PNG, WebP ou GIF uniquement, 20 Mo max. ; côté court d’au moins 128 px.",
  logoFormatSuggested: "Recommandé : carré ou presque carré, à partir de 512×512 px.",
  logoCropTitle: "Icône",
  logoCropHint: "Maintenez et déplacez. Zoom avec le curseur ou la molette.",
  logoCropApply: "Terminé",
  logoCropZoom: "Zoom",
  logoCropPreview: "Aperçu de l’en-tête",
  logoCropReplace: "Choisir une autre",
  logoCropReset: "Recentrer",
  logoCropDragHint: "Maintenez et déplacez",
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
  translateLocale: "Traduire",
  translateLocaleEmpty: "Remplissez d’abord le texte source",
  translateAll: "Tout traduire",
  translationInProgress: "Traduction en cours…",
  translationFailed: "La traduction a échoué.",
  translationJobStarting: "Préparation de la traduction…",
  translationJobProfile: "Profil du salon",
  translationJobService: "Prestation",
  translationJobCount: "{done} sur {total}",
  translationJobRemaining: "Reste {count}",
  translationJobDone: "Tous les textes sont traduits.",
  translationJobHint: "Vous pouvez fermer. La traduction continue en arrière-plan.",
  services: "Prestations",
  servicesHint: "Prestations visibles par les clients lors de la réservation.",
  serviceCatalogLayoutTitle: "Comment les client·e·s parcourent les prestations",
  serviceCatalogLayoutHint: "Sur le site public et dans la réservation.",
  serviceCatalogEnabled: "Passer à une liste compacte quand il y a beaucoup de prestations",
  serviceCatalogEnabledHint: "Pour un menu court, les grandes cartes avec photo restent plus claires.",
  serviceCatalogMinCount: "Liste à partir de",
  serviceCatalogMinCountSuffix: "prestations sur le site",
  serviceCatalogMinCountHint: "S’active aussi automatiquement avec deux catégories ou plus (ex. Mains et Pieds).",
  serviceCatalogStatusCards: "Pour l’instant : grandes cartes",
  serviceCatalogStatusList: "Pour l’instant : liste compacte ({count} prestations sur le site)",
  serviceCatalogDetailSize: "Hauteur de la carte photo",
  serviceCatalogDetailSizeHint: "Identique pour chaque prestation. Le texte long défile à l’intérieur — la grille reste alignée.",
  serviceCatalogDetailSizeCompact: "Compacte",
  serviceCatalogDetailSizeStandard: "Standard",
  serviceCatalogDetailSizeSpacious: "Aérée",
  serviceCatalogDetailSizeCompactHint: "Descriptions courtes, lecture rapide",
  serviceCatalogDetailSizeStandardHint: "Convient à la plupart des menus",
  serviceCatalogDetailSizeSpaciousHint: "Longs textes et listes détaillées",
  serviceName: "Nom",
  price: "Prix",
  pricingModeFixed: "Prix fixe",
  pricingModeHourly: "Tarif horaire",
  pricePerHour: "Prix par heure",
  minDuration: "Durée minimale",
  maxDuration: "Durée maximale",
  hourlyStepHint: "Le client choisit la durée par pas de 30 minutes.",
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
  resultPhotos: "Photos et vidéos de résultat",
  resultPhotosHint:
    "Glissez pour réordonner. Le premier fichier est la couverture — ajustez le cadrage sur les photos.",
  resultPhotosFormatLimits:
    "Limites : photos max. 20 Mo (JPEG, PNG, WebP, GIF) ; vidéo max. 80 Mo (MP4, WebM, MOV). Autres formats ou fichiers plus lourds refusés.",
  resultPhotosFormatSuggested:
    "Recommandé sur la fiche prestation : paysage, ratio env. {aspect} ({size}).",
  resultPhotoCover: "Couverture",
  resultPhotoMakeCover: "Définir comme couverture",
  resultPhotoMoveEarlier: "Déplacer à gauche",
  resultPhotoMoveLater: "Déplacer à droite",
  resultPhotoCrop: "Cadrage",
  resultPhotoCropTitle: "Ce que voient vos visiteurs",
  resultPhotoCropHint: "Glissez et zoomez la photo dans le cadre — c’est le cadrage de la carte prestation.",
  resultPhotoCropDone: "Enregistrer le cadrage",
  resultPhotoCropDragHint: "Glissez ou zoomez pour choisir le cadrage",
  resultPhotoCropThumbPreview: "Miniature liste",
  resultPhotoCropDetailPreview: "Carte prestation",
  editService: "Modifier",
  saveService: "Enregistrer la prestation",
  addService: "Ajouter une prestation",
  deleteServiceConfirm: "Supprimer cette prestation ?",
  serviceShowOnSite: "Afficher sur le site",
  serviceShowOnSiteHint: "Désactivez si les client·e·s ne doivent pas voir cette prestation pour l’instant.",
  hidden: "masqué",
  noServices: "Aucune prestation pour le moment.",
  noGallery: "La galerie est vide. Ajoutez des photos de votre travail.",
  timeReserve: "Réserve de temps",
  timeReserveHint:
    "Bloque du temps après la visite pour vos déplacements. Une séance d’1 h à 13:00 avec 1 h de réserve occupe 13:00–15:00.",
  askBookingQuestions: "Poser des questions avant la réservation",
  askBookingQuestionsHint: "L’invité répond après le choix de l’heure.",
  addBookingQuestion: "Ajouter une question",
  bookingQuestionRequired: "Obligatoire",
  bookingQuestionPrompt: "Question",
  bookingAnswers: "Réponses",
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
  pushEnableTitle: "Turn on notifications",
  pushEnableBody: "We’ll send a lock-screen alert when you get a new reservation.",
  pushEnableAllow: "Allow",
  pushEnableLater: "Later",
  pushIosHomeScreenTitle: "Alerts from the Home Screen",
  pushIosHomeScreenBody:
    "You’ll get lock-screen alerts only after you add Bookslot from Safari to the Home Screen, then open that icon.",
  pushIosHomeScreenAction: "Add to Home Screen",
  pushBrowserBlockedTitle: "Alerts aren’t available here",
  pushBrowserBlockedBody:
    "This browser can’t send lock-screen alerts. Open Bookslot in Chrome on Android, or in Safari on iPhone as a Home Screen app.",
  pushDuckDuckGoBody:
    "DuckDuckGo can’t send lock-screen alerts. Open Bookslot in Chrome on Android, or in Safari on iPhone as a Home Screen app.",
  pushEnableFailed:
    "Permission is on, but we couldn’t save the alerts. Try again, or open Bookslot from the Home Screen app.",
  pushEnabled: "Notifications on",
  deleteAccount: "Delete my account",
  deleteAccountBody:
    "Your account stays available for 30 days. We’ll email you a link to cancel. After that, your salon site and guest names and phones are permanently deleted.",
  deleteAccountFailed: "Could not start account deletion.",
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
  pushEnableTitle: "Увімкнути сповіщення",
  pushEnableBody: "Ми надішлемо сповіщення на екран блокування, коли з’явиться нова резервація.",
  pushEnableAllow: "Дозволити",
  pushEnableLater: "Пізніше",
  pushIosHomeScreenTitle: "Сповіщення з екрана «Додому»",
  pushIosHomeScreenBody:
    "Сповіщення на екран блокування з’являться лише після того, як ви додасте Bookslot з Safari на екран «Додому» і відкриєте цей значок.",
  pushIosHomeScreenAction: "Додати на екран «Додому»",
  pushBrowserBlockedTitle: "Сповіщення тут недоступні",
  pushBrowserBlockedBody:
    "Цей браузер не вміє надсилати сповіщення на екран блокування. Відкрийте Bookslot у Chrome на Android або в Safari на iPhone як додаток з екрана «Додому».",
  pushDuckDuckGoBody:
    "DuckDuckGo не вміє надсилати сповіщення на екран блокування. Відкрийте Bookslot у Chrome на Android або в Safari на iPhone як додаток з екрана «Додому».",
  pushEnableFailed:
    "Дозвіл є, але сповіщення ще не збережено. Спробуйте ще раз або відкрийте Bookslot з екрана «Додому».",
  pushEnabled: "Сповіщення увімкнено",
  deleteAccount: "Видалити мій акаунт",
  deleteAccountBody:
    "Акаунт залишиться доступним 30 днів. Ми надішлемо лист із посиланням, щоб скасувати. Після цього сайт салону та імена й телефони гостей буде видалено назавжди.",
  deleteAccountFailed: "Не вдалося почати видалення акаунту.",
};

const accountRu: BookslotAccountTranslations = {
  userInformation: "Информация пользователя",
  firstName: "Имя",
  lastName: "Фамилия",
  emailAddress: "Email",
  phoneNumber: "Телефон",
  addEmail: "Добавить email",
  changeEmail: "Изменить email",
  addPhone: "Добавить телефон",
  changePhone: "Изменить телефон",
  newEmail: "Новый email",
  newPhone: "Новый телефон",
  sendCode: "Отправить код",
  loading: "Загрузка…",
  saving: "Сохранение…",
  saved: "Сохранено",
  loadFailed: "Не удалось загрузить аккаунт.",
  saveFailed: "Не удалось сохранить.",
  pushEnableTitle: "Включить уведомления",
  pushEnableBody: "Мы отправим уведомление на экран блокировки, когда появится новая резервация.",
  pushEnableAllow: "Разрешить",
  pushEnableLater: "Позже",
  pushIosHomeScreenTitle: "Уведомления с экрана «Домой»",
  pushIosHomeScreenBody:
    "Уведомления на экран блокировки появятся только после того, как вы добавите Bookslot из Safari на экран «Домой» и откроете этот значок.",
  pushIosHomeScreenAction: "Добавить на экран «Домой»",
  pushBrowserBlockedTitle: "Уведомления здесь недоступны",
  pushBrowserBlockedBody:
    "Этот браузер не умеет отправлять уведомления на экран блокировки. Откройте Bookslot в Chrome на Android или в Safari на iPhone как приложение с экрана «Домой».",
  pushDuckDuckGoBody:
    "DuckDuckGo не умеет отправлять уведомления на экран блокировки. Откройте Bookslot в Chrome на Android или в Safari на iPhone как приложение с экрана «Домой».",
  pushEnableFailed:
    "Разрешение есть, но уведомления ещё не сохранены. Попробуйте ещё раз или откройте Bookslot с экрана «Домой».",
  pushEnabled: "Уведомления включены",
  deleteAccount: "Удалить мой аккаунт",
  deleteAccountBody:
    "Аккаунт останется доступным 30 дней. Мы отправим письмо со ссылкой, чтобы отменить. После этого сайт салона и имена с телефонами гостей будут удалены навсегда.",
  deleteAccountFailed: "Не удалось начать удаление аккаунта.",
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
  pushEnableTitle: "Zapnout oznámení",
  pushEnableBody: "Pošleme oznámení na zámek obrazovky, až budete mít novou rezervaci.",
  pushEnableAllow: "Povolit",
  pushEnableLater: "Později",
  pushIosHomeScreenTitle: "Oznámení z plochy",
  pushIosHomeScreenBody:
    "Oznámení na zámek obrazovky se objeví, až Bookslot z Safari přidáte na plochu a otevřete právě tu ikonu.",
  pushIosHomeScreenAction: "Přidat na plochu",
  pushBrowserBlockedTitle: "Oznámení tady nefungují",
  pushBrowserBlockedBody:
    "Tento prohlížeč neumí posílat oznámení na zámek obrazovky. Otevřete Bookslot v Chromu na Androidu, nebo v Safari na iPhonu jako aplikaci z plochy.",
  pushDuckDuckGoBody:
    "DuckDuckGo neumí posílat oznámení na zámek obrazovky. Otevřete Bookslot v Chromu na Androidu, nebo v Safari na iPhonu jako aplikaci z plochy.",
  pushEnableFailed:
    "Povolení je, ale oznámení se neuložila. Zkuste to znovu, nebo otevřete Bookslot z plochy.",
  pushEnabled: "Oznámení zapnuta",
  deleteAccount: "Smazat můj účet",
  deleteAccountBody:
    "Účet zůstane dostupný 30 dní. Pošleme e-mail s odkazem na zrušení. Poté se web salonu a jména a telefony hostů trvale smažou.",
  deleteAccountFailed: "Odstranění účtu se nepodařilo spustit.",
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
  pushEnableTitle: "Benachrichtigungen aktivieren",
  pushEnableBody: "Wir senden eine Meldung auf den Sperrbildschirm, wenn Sie eine neue Reservierung erhalten.",
  pushEnableAllow: "Erlauben",
  pushEnableLater: "Später",
  pushIosHomeScreenTitle: "Hinweise vom Home-Bildschirm",
  pushIosHomeScreenBody:
    "Sperrbildschirm-Hinweise erscheinen erst, wenn Sie Bookslot aus Safari auf den Home-Bildschirm legen und dieses Symbol öffnen.",
  pushIosHomeScreenAction: "Zum Home-Bildschirm",
  pushBrowserBlockedTitle: "Hinweise hier nicht möglich",
  pushBrowserBlockedBody:
    "Dieser Browser kann keine Sperrbildschirm-Hinweise senden. Öffnen Sie Bookslot in Chrome auf Android oder in Safari auf dem iPhone als App vom Home-Bildschirm.",
  pushDuckDuckGoBody:
    "DuckDuckGo kann keine Sperrbildschirm-Hinweise senden. Öffnen Sie Bookslot in Chrome auf Android oder in Safari auf dem iPhone als App vom Home-Bildschirm.",
  pushEnableFailed:
    "Die Erlaubnis ist da, aber die Hinweise wurden nicht gespeichert. Bitte erneut versuchen oder Bookslot vom Home-Bildschirm öffnen.",
  pushEnabled: "Benachrichtigungen an",
  deleteAccount: "Mein Konto löschen",
  deleteAccountBody:
    "Ihr Konto bleibt 30 Tage verfügbar. Wir senden eine E-Mail mit einem Link zum Abbrechen. Danach werden Ihre Salon-Website sowie Gästenamen und -telefone endgültig gelöscht.",
  deleteAccountFailed: "Kontolöschung konnte nicht gestartet werden.",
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
  pushEnableTitle: "Activer les notifications",
  pushEnableBody: "Nous enverrons une alerte sur l’écran verrouillé lorsqu’une nouvelle réservation arrivera.",
  pushEnableAllow: "Autoriser",
  pushEnableLater: "Plus tard",
  pushIosHomeScreenTitle: "Alertes depuis l’écran d’accueil",
  pushIosHomeScreenBody:
    "Les alertes sur l’écran verrouillé n’arrivent qu’après avoir ajouté Bookslot depuis Safari à l’écran d’accueil, puis ouvert cette icône.",
  pushIosHomeScreenAction: "Ajouter à l’écran d’accueil",
  pushBrowserBlockedTitle: "Alertes indisponibles ici",
  pushBrowserBlockedBody:
    "Ce navigateur ne peut pas envoyer d’alertes sur l’écran verrouillé. Ouvrez Bookslot dans Chrome sur Android, ou dans Safari sur iPhone comme app de l’écran d’accueil.",
  pushDuckDuckGoBody:
    "DuckDuckGo ne peut pas envoyer d’alertes sur l’écran verrouillé. Ouvrez Bookslot dans Chrome sur Android, ou dans Safari sur iPhone comme app de l’écran d’accueil.",
  pushEnableFailed:
    "L’autorisation est là, mais les alertes n’ont pas été enregistrées. Réessayez, ou ouvrez Bookslot depuis l’app de l’écran d’accueil.",
  pushEnabled: "Notifications activées",
  deleteAccount: "Supprimer mon compte",
  deleteAccountBody:
    "Votre compte reste disponible 30 jours. Nous vous enverrons un e-mail avec un lien pour annuler. Ensuite, le site du salon ainsi que les noms et téléphones des clients seront définitivement supprimés.",
  deleteAccountFailed: "Impossible de lancer la suppression du compte.",
};

const accountEs: BookslotAccountTranslations = {
  ...accountEn,
  deleteAccount: "Eliminar mi cuenta",
  deleteAccountBody:
    "Tu cuenta sigue disponible 30 días. Te enviaremos un correo con un enlace para cancelar. Después se eliminan de forma permanente el sitio del salón y los nombres y teléfonos de los clientes.",
  deleteAccountFailed: "No se pudo iniciar la eliminación de la cuenta.",
};

const accountPtBr: BookslotAccountTranslations = {
  ...accountEn,
  deleteAccount: "Excluir minha conta",
  deleteAccountBody:
    "Sua conta permanece disponível por 30 dias. Enviaremos um e-mail com um link para cancelar. Depois disso, o site do salão e os nomes e telefones dos clientes são apagados de forma permanente.",
  deleteAccountFailed: "Não foi possível iniciar a exclusão da conta.",
};

const accountPl: BookslotAccountTranslations = {
  ...accountEn,
  deleteAccount: "Usuń moje konto",
  deleteAccountBody:
    "Konto pozostanie dostępne przez 30 dni. Wyślemy e-mail z linkiem do anulowania. Potem strona salonu oraz imiona i telefony gości zostaną trwale usunięte.",
  deleteAccountFailed: "Nie udało się rozpocząć usuwania konta.",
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

const securityRu: BookslotSecurityTranslations = {
  title: "Безопасность",
  subtitle: "Защитите аккаунт приложением-аутентификатором (TOTP).",
  loading: "Загрузка…",
  statusLabel: "Состояние",
  enabled: "включено",
  disabled: "выключено",
  recoveryRemaining: "Осталось recovery-кодов: {count}",
  enableTotp: "Включить аутентификатор (TOTP)",
  startSetup: "Начать настройку",
  addToAuthenticator: "Добавьте этот аккаунт в приложение-аутентификатор:",
  otpauthLink: "ссылка otpauth",
  appCode: "Код из приложения",
  verifyEnable: "Подтвердить и включить",
  recoveryCodes: "Recovery-коды (сохраните их)",
  disableTitle: "Выключить MFA",
  currentCode: "Текущий код TOTP",
  disable: "Выключить MFA",
  setupFailed: "Не удалось начать настройку.",
  verifyFailed: "Не удалось подтвердить код.",
  disableFailed: "Не удалось выключить MFA.",
  statusFailed: "Не удалось загрузить состояние MFA.",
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
    identifier: "E-mail nebo telefon",
    identifierPlaceholder: "E-mail nebo telefon",
    password: "Heslo",
    submit: "Přihlásit se",
    signingIn: "Ověřujeme účet",
    signedIn: "Jste uvnitř",
    signInError: "Přihlášení se nepovedlo",
    serverUnreachable: "API teď neodpovídá. Zkontrolujte, že server běží.",
    mfaTitle: "MFA — zadejte kód",
    mfaSubmit: "Ověřit MFA",
    registerLink: "Nemáte účet? Zaregistrujte se",
    loginFailed: "Neplatný e-mail, telefon nebo heslo.",
    temporarilyLocked: "Akce je dočasně zablokovaná kvůli příliš mnoha pokusům. Zkuste to znovu za {time}.",
    waitButton: "Počkejte {time}",
    mfaFailed: "Neplatný MFA kód",
    identifierInvalid: "Zadejte e-mail nebo telefon.",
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
    passwordShow: "Zobrazit heslo",
    passwordHide: "Skrýt heslo",
  },
  common: { loading: "Načítání…", save: "Uložit", cancel: "Zrušit", close: "Zavřít", adminTitle: "bookslot admin" },
  admin: adminCs,
  account: accountCs,
  security: securityCs,
};

const en: BookslotTranslations = {
  auth: {
    loginTitle: "Log in",
    identifier: "Email or phone",
    identifierPlaceholder: "Email or phone",
    password: "Password",
    submit: "Log in",
    signingIn: "Signing you in",
    signedIn: "You're in",
    signInError: "Couldn’t sign in",
    serverUnreachable: "The API isn’t responding. Check that the server is running.",
    mfaTitle: "MFA — enter the code",
    mfaSubmit: "Verify",
    registerLink: "No account yet? Create one",
    loginFailed: "Wrong email, phone, or password.",
    temporarilyLocked: "This action is temporarily locked because of too many attempts. Try again in {time}.",
    waitButton: "Wait {time}",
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
    passwordShow: "Show password",
    passwordHide: "Hide password",
  },
  common: { loading: "Loading…", save: "Save", cancel: "Cancel", close: "Close", adminTitle: "bookslot admin" },
  admin: adminEn,
  account: accountEn,
  security: securityEn,
};

const uk: BookslotTranslations = {
  auth: {
    loginTitle: "Увійти",
    identifier: "Email або телефон",
    identifierPlaceholder: "Email або телефон",
    password: "Пароль",
    submit: "Увійти",
    signingIn: "Перевіряємо вхід",
    signedIn: "Ви в системі",
    signInError: "Не вдалося увійти",
    serverUnreachable: "API не відповідає. Перевірте, що сервер запущений.",
    mfaTitle: "MFA — код",
    mfaSubmit: "Підтвердити",
    registerLink: "Немає акаунту? Зареєструватись",
    loginFailed: "Невірний email, телефон або пароль.",
    temporarilyLocked: "Цю дію тимчасово заблоковано через забагато спроб. Спробуйте знову через {time}.",
    waitButton: "Зачекайте {time}",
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
    passwordShow: "Показати пароль",
    passwordHide: "Приховати пароль",
  },
  common: { loading: "Завантаження…", save: "Зберегти", cancel: "Скасувати", close: "Закрити", adminTitle: "bookslot admin" },
  admin: adminUk,
  account: accountUk,
  security: securityUk,
};

const ru: BookslotTranslations = {
  auth: {
    loginTitle: "Войти",
    identifier: "Email или телефон",
    identifierPlaceholder: "Email или телефон",
    password: "Пароль",
    submit: "Войти",
    signingIn: "Проверяем вход",
    signedIn: "Вы внутри",
    signInError: "Не удалось войти",
    serverUnreachable: "API не отвечает. Проверьте, что сервер запущен.",
    mfaTitle: "MFA — код",
    mfaSubmit: "Подтвердить",
    registerLink: "Нет аккаунта? Зарегистрироваться",
    loginFailed: "Неверный email, телефон или пароль.",
    temporarilyLocked: "Это действие временно заблокировано из-за слишком большого числа попыток. Попробуйте снова через {time}.",
    waitButton: "Подождите {time}",
    mfaFailed: "Неверный MFA-код.",
    identifierInvalid: "Укажите email или номер телефона.",
    invalidEmail: "Укажите корректный email-адрес.",
    forgotPassword: "Забыли пароль?",
    forgotTitle: "Восстановление пароля",
    forgotSubtitle: "Укажите email — отправим ссылку для нового пароля.",
    sendResetLink: "Отправить ссылку",
    sending: "Отправляем…",
    emailSent: "Проверьте почту",
    checkEmail: "Если аккаунт есть, мы отправили ссылку для смены пароля.",
    backToLogin: "Назад ко входу",
    useDifferentEmail: "Другой email",
    resetTitle: "Новый пароль",
    resetSubtitle: "Установите новый пароль для аккаунта.",
    newPassword: "Новый пароль",
    confirmPassword: "Подтвердите пароль",
    changePassword: "Изменить пароль",
    passwordChanged: "Пароль обновлён",
    passwordChangedHint: "Теперь можно войти с новым паролем.",
    invalidResetToken: "Ссылка недействительна или просрочена.",
    resetFailed: "Не удалось изменить пароль. Попробуйте ещё раз.",
    passwordTooShort: "Пароль должен быть не короче 8 символов.",
    passwordsDontMatch: "Пароли не совпадают.",
    passwordShow: "Показать пароль",
    passwordHide: "Скрыть пароль",
  },
  common: { loading: "Загрузка…", save: "Сохранить", cancel: "Отменить", close: "Закрыть", adminTitle: "bookslot admin" },
  admin: adminRu,
  account: accountRu,
  security: securityRu,
};

const de: BookslotTranslations = {
  ...en,
  auth: {
    ...en.auth,
    identifier: "E-Mail oder Telefon",
    identifierPlaceholder: "E-Mail oder Telefon",
    identifierInvalid: "Geben Sie eine E-Mail oder Telefonnummer ein.",
  },
  admin: adminDe,
  account: accountDe,
  security: securityDe,
};

const fr: BookslotTranslations = {
  ...en,
  auth: {
    ...en.auth,
    identifier: "E-mail ou téléphone",
    identifierPlaceholder: "E-mail ou téléphone",
    identifierInvalid: "Saisissez un e-mail ou un numéro de téléphone.",
  },
  admin: adminFr,
  account: accountFr,
  security: securityFr,
};

const byLocale: Record<AppLocale, BookslotTranslations> = {
  cs,
  en,
  uk,
  ru,
  de,
  fr,
  es: {
    ...en,
    account: accountEs,
    admin: {
      ...en.admin,
      clientConsent: "Tengo el permiso de esta persona para guardar sus datos.",
      timeReserve: "Reserva de tiempo",
      timeReserveHint:
        "Bloquea tiempo después de la visita para desplazarse. Una sesión de 1 hora a las 13:00 con 1 hora de reserva ocupa 13:00–15:00.",
      askBookingQuestions: "Preguntar antes de reservar",
      askBookingQuestionsHint: "El cliente responde después de elegir la hora.",
      addBookingQuestion: "Añadir pregunta",
      bookingQuestionRequired: "Obligatorio",
      bookingQuestionPrompt: "Pregunta",
      bookingAnswers: "Respuestas",
      pricingModeFixed: "Precio fijo",
      pricingModeHourly: "Tarifa por hora",
      pricePerHour: "Precio por hora",
      minDuration: "Duración mínima",
      maxDuration: "Duración máxima",
      hourlyStepHint: "El cliente elige la duración en pasos de 30 minutos.",
      bookingLeadWeekUnitOne: "semana",
      bookingLeadWeekUnitFew: "semanas",
      bookingLeadWeekUnitOther: "semanas",
      bookingLeadWeeksDecrease: "Una semana menos",
      bookingLeadWeeksIncrease: "Una semana más",
      bookingLeadWeeksUntil: "Último día en el calendario: {date}",
    },
  },
  "pt-BR": {
    ...en,
    account: accountPtBr,
    admin: {
      ...en.admin,
      clientConsent: "Tenho a permissão desta pessoa para salvar os dados dela.",
      timeReserve: "Reserva de tempo",
      timeReserveHint:
        "Bloqueia tempo depois da visita para deslocamento. Uma sessão de 1 hora às 13:00 com 1 hora de reserva ocupa 13:00–15:00.",
      askBookingQuestions: "Perguntar antes de reservar",
      askBookingQuestionsHint: "O convidado responde depois de escolher o horário.",
      addBookingQuestion: "Adicionar pergunta",
      bookingQuestionRequired: "Obrigatório",
      bookingQuestionPrompt: "Pergunta",
      bookingAnswers: "Respostas",
      pricingModeFixed: "Preço fixo",
      pricingModeHourly: "Valor por hora",
      pricePerHour: "Preço por hora",
      minDuration: "Duração mínima",
      maxDuration: "Duração máxima",
      hourlyStepHint: "O cliente escolhe a duração em passos de 30 minutos.",
      bookingLeadWeekUnitOne: "semana",
      bookingLeadWeekUnitFew: "semanas",
      bookingLeadWeekUnitOther: "semanas",
      bookingLeadWeeksDecrease: "Uma semana a menos",
      bookingLeadWeeksIncrease: "Uma semana a mais",
      bookingLeadWeeksUntil: "Último dia no calendário: {date}",
    },
  },
  pl: {
    ...en,
    account: accountPl,
    admin: {
      ...en.admin,
      clientConsent: "Mam zgodę tej osoby na zapisanie jej danych.",
      timeReserve: "Rezerwa czasu",
      timeReserveHint:
        "Blokuje czas po wizycie, żeby zdążyć na dojazd. Sesja 1 godz. o 13:00 z rezerwą 1 godz. zajmuje 13:00–15:00.",
      askBookingQuestions: "Pytania przed rezerwacją",
      askBookingQuestionsHint: "Gość odpowie po wyborze godziny.",
      addBookingQuestion: "Dodaj pytanie",
      bookingQuestionRequired: "Wymagane",
      bookingQuestionPrompt: "Pytanie",
      bookingAnswers: "Odpowiedzi",
      pricingModeFixed: "Cena stała",
      pricingModeHourly: "Stawka godzinowa",
      pricePerHour: "Cena za godzinę",
      minDuration: "Minimalny czas",
      maxDuration: "Maksymalny czas",
      hourlyStepHint: "Gość wybiera długość co 30 minut.",
      bookingLeadWeekUnitOne: "tydzień",
      bookingLeadWeekUnitFew: "tygodnie",
      bookingLeadWeekUnitOther: "tygodni",
      bookingLeadWeeksDecrease: "O tydzień mniej",
      bookingLeadWeeksIncrease: "O tydzień więcej",
      bookingLeadWeeksUntil: "Ostatni dzień w kalendarzu — {date}",
    },
  },
};

export function bookslotTranslations(locale: AppLocale): BookslotTranslations {
  return byLocale[locale] ?? en;
}

export function intlLocale(locale: AppLocale): string {
  if (locale === "uk") return "uk-UA";
  if (locale === "ru") return "ru-RU";
  if (locale === "cs") return "cs-CZ";
  if (locale === "pt-BR") return "pt-BR";
  return locale;
}
