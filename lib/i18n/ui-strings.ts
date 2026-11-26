import type { AppLocale } from "./locales";

export type UiCopy = {
  services: string;
  gallery: string;
  about: string;
  booking: string;
  bookConfirm: string;
  bookService: string;
  changeService: string;
  thanks: string;
  bookingAppearsInCalendar: string;
  bookingRefLabel: string;
  firstName: string;
  lastName: string;
  phone: string;
  phoneInvalid: string;
  address: string;
  mapsOpen: string;
  hours: string;
  contact: string;
  date: string;
  time: string;
  noFreeSlots: string;
  loadingTimes: string;
  next: string;
  back: string;
  stepPickService: string;
  servicesSearchPlaceholder: string;
  servicesAll: string;
  servicesUncategorized: string;
  servicesNoMatch: string;
  stepPickTime: string;
  stepYourDetails: string;
  flowHint: string;
  scrollToBook: string;
  errGeneric: string;
  errWorkspace: string;
  errTreatment: string;
  errDateTime: string;
  errOutsideHours: string;
  errSlotConflict: string;
  errPast: string;
  errBeyondLead: string;
  heroKicker: string;
  heroPrev: string;
  heroNext: string;
  footerTagline: string;
  loadingSalon: string;
  loadingAdmin: string;
  doneDismiss: string;
  durationUnit: string;
  themeAppearance: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  themeAccent: string;
  themeResetBrand: string;
  ariaClose: string;
  ariaLanguage: string;
  ariaSections: string;
  ariaThemeMenu: string;
  ariaAppearance: string;
  ariaProgress: string;
};

const en: UiCopy = {
  services: "Services",
  gallery: "Gallery",
  about: "About the studio",
  booking: "Book an appointment",
  bookConfirm: "Confirm reservation",
  bookService: "Book",
  changeService: "Change service",
  thanks: "All set — thank you",
  bookingAppearsInCalendar: "The studio already has this visit in the calendar and will confirm the time shortly",
  bookingRefLabel: "Booking code",
  firstName: "First name",
  lastName: "Last name",
  phone: "Phone",
  phoneInvalid: "Enter a phone number with 8–15 digits, e.g. +420777123456",
  address: "Address",
  mapsOpen: "Open in Maps",
  hours: "Opening hours",
  contact: "Contact",
  date: "Date",
  time: "Time",
  noFreeSlots: "No free times this day.",
  loadingTimes: "Loading times…",
  next: "Continue",
  back: "Back",
  stepPickService: "Choose a service",
  servicesSearchPlaceholder: "Search a service",
  servicesAll: "All",
  servicesUncategorized: "Other",
  servicesNoMatch: "No services match that search.",
  stepPickTime: "Pick date & time",
  stepYourDetails: "Your details",
  flowHint: "Pick a service, choose a time, confirm — takes about a minute.",
  scrollToBook: "Book now",
  errGeneric: "Booking failed. Please try again.",
  errWorkspace: "Studio is unavailable.",
  errTreatment: "This service is unavailable.",
  errDateTime: "Invalid date or time.",
  errOutsideHours: "Outside opening hours.",
  errSlotConflict: "This time is already taken.",
  errPast: "Choose a future time.",
  errBeyondLead: "That date is outside the booking window.",
  heroKicker: "Premium studio",
  heroPrev: "Previous photo",
  heroNext: "Next photo",
  footerTagline: "premium booking",
  loadingSalon: "Loading studio…",
  loadingAdmin: "Loading admin…",
  doneDismiss: "Done",
  durationUnit: "min",
  themeAppearance: "Appearance",
  themeSystem: "System",
  themeLight: "Light",
  themeDark: "Dark",
  themeAccent: "Accent color",
  themeResetBrand: "Studio brand color",
  ariaClose: "Close",
  ariaLanguage: "Language",
  ariaSections: "Sections",
  ariaThemeMenu: "Theme and accent color",
  ariaAppearance: "Appearance",
  ariaProgress: "Progress",
};

const cs: UiCopy = {
  services: "Služby",
  gallery: "Galerie",
  about: "O studiu",
  booking: "Rezervace termínu",
  bookConfirm: "Potvrdit rezervaci",
  bookService: "Rezervovat",
  changeService: "Změnit službu",
  thanks: "Hotovo — děkujeme",
  bookingAppearsInCalendar: "Studio už tuto rezervaci vidí v kalendáři a brzy potvrdí čas",
  bookingRefLabel: "Kód rezervace",
  firstName: "Jméno",
  lastName: "Příjmení",
  phone: "Telefon",
  phoneInvalid: "Zadejte telefon s 8–15 číslicemi, např. +420777123456",
  address: "Adresa",
  mapsOpen: "Otevřít v Mapách",
  hours: "Otevírací doba",
  contact: "Kontakt",
  date: "Datum",
  time: "Čas",
  noFreeSlots: "Tento den není volný termín.",
  loadingTimes: "Načítám časy…",
  next: "Pokračovat",
  back: "Zpět",
  stepPickService: "Vyberte službu",
  servicesSearchPlaceholder: "Hledat službu",
  servicesAll: "Vše",
  servicesUncategorized: "Další",
  servicesNoMatch: "Žádná služba tomu neodpovídá.",
  stepPickTime: "Datum a čas",
  stepYourDetails: "Vaše údaje",
  flowHint: "Vyberte službu, termín a potvrďte — zabere to minutu.",
  scrollToBook: "Rezervovat",
  errGeneric: "Rezervaci se nepodařilo vytvořit.",
  errWorkspace: "Studio není dostupné.",
  errTreatment: "Služba není dostupná.",
  errDateTime: "Neplatné datum nebo čas.",
  errOutsideHours: "Mimo otevírací dobu.",
  errSlotConflict: "Tento termín je již obsazený.",
  errPast: "Zvolte budoucí termín.",
  errBeyondLead: "Datum je mimo rezervační horizont.",
  heroKicker: "Prémiové studio",
  heroPrev: "Předchozí foto",
  heroNext: "Další foto",
  footerTagline: "prémiové rezervace",
  loadingSalon: "Načítám studio…",
  loadingAdmin: "Načítám admin…",
  doneDismiss: "Hotovo",
  durationUnit: "min",
  themeAppearance: "Vzhled",
  themeSystem: "Systém",
  themeLight: "Světlý",
  themeDark: "Tmavý",
  themeAccent: "Akcent barvy",
  themeResetBrand: "Barva studia",
  ariaClose: "Zavřít",
  ariaLanguage: "Jazyk",
  ariaSections: "Sekce",
  ariaThemeMenu: "Vzhled a barva akcentu",
  ariaAppearance: "Vzhled",
  ariaProgress: "Postup",
};

const uk: UiCopy = {
  services: "Послуги",
  gallery: "Галерея",
  about: "Про студію",
  booking: "Запис на візит",
  bookConfirm: "Підтвердити запис",
  bookService: "Записатися",
  changeService: "Змінити послугу",
  thanks: "Готово — дякуємо",
  bookingAppearsInCalendar: "Студія вже бачить цей запис у календарі й незабаром підтвердить час",
  bookingRefLabel: "Код запису",
  firstName: "Ім'я",
  lastName: "Прізвище",
  phone: "Телефон",
  phoneInvalid: "Вкажіть телефон із 8–15 цифрами, наприклад +420777123456",
  address: "Адреса",
  mapsOpen: "Відкрити в картах",
  hours: "Години роботи",
  contact: "Контакт",
  date: "Дата",
  time: "Час",
  noFreeSlots: "Цього дня немає вільних слотів.",
  loadingTimes: "Завантажуємо час…",
  next: "Далі",
  back: "Назад",
  stepPickService: "Оберіть послугу",
  servicesSearchPlaceholder: "Пошук послуги",
  servicesAll: "Усі",
  servicesUncategorized: "Інше",
  servicesNoMatch: "Нічого не знайдено за цим запитом.",
  stepPickTime: "Дата й час",
  stepYourDetails: "Ваші дані",
  flowHint: "Оберіть послугу, час і підтвердіть — хвилина часу.",
  scrollToBook: "Записатися",
  errGeneric: "Не вдалося створити запис.",
  errWorkspace: "Студія недоступна.",
  errTreatment: "Послуга недоступна.",
  errDateTime: "Невірна дата або час.",
  errOutsideHours: "Поза годинами роботи.",
  errSlotConflict: "Цей час уже зайнятий.",
  errPast: "Оберіть майбутній час.",
  errBeyondLead: "Дата поза межами запису.",
  heroKicker: "Преміум-студія",
  heroPrev: "Попереднє фото",
  heroNext: "Наступне фото",
  footerTagline: "преміум-запис",
  loadingSalon: "Завантажуємо студію…",
  loadingAdmin: "Завантажуємо адмін…",
  doneDismiss: "Готово",
  durationUnit: "хв",
  themeAppearance: "Вигляд",
  themeSystem: "Система",
  themeLight: "Світла",
  themeDark: "Темна",
  themeAccent: "Колір акценту",
  themeResetBrand: "Фірмовий колір студії",
  ariaClose: "Закрити",
  ariaLanguage: "Мова",
  ariaSections: "Розділи",
  ariaThemeMenu: "Тема та колір акценту",
  ariaAppearance: "Вигляд",
  ariaProgress: "Кроки",
};

const ru: UiCopy = {
  services: "Услуги",
  gallery: "Галерея",
  about: "О студии",
  booking: "Запись на визит",
  bookConfirm: "Подтвердить запись",
  bookService: "Записаться",
  changeService: "Изменить услугу",
  thanks: "Готово — спасибо",
  bookingAppearsInCalendar: "Студия уже видит эту запись в календаре и скоро подтвердит время",
  bookingRefLabel: "Код записи",
  firstName: "Имя",
  lastName: "Фамилия",
  phone: "Телефон",
  phoneInvalid: "Укажите телефон из 8–15 цифр, например +420777123456",
  address: "Адрес",
  mapsOpen: "Открыть в картах",
  hours: "Часы работы",
  contact: "Контакт",
  date: "Дата",
  time: "Время",
  noFreeSlots: "В этот день нет свободных слотов.",
  loadingTimes: "Загружаем время…",
  next: "Далее",
  back: "Назад",
  stepPickService: "Выберите услугу",
  servicesSearchPlaceholder: "Поиск услуги",
  servicesAll: "Все",
  servicesUncategorized: "Другое",
  servicesNoMatch: "Ничего не найдено по этому запросу.",
  stepPickTime: "Дата и время",
  stepYourDetails: "Ваши данные",
  flowHint: "Выберите услугу, время и подтвердите — минута.",
  scrollToBook: "Записаться",
  errGeneric: "Не удалось создать запись.",
  errWorkspace: "Студия недоступна.",
  errTreatment: "Услуга недоступна.",
  errDateTime: "Неверная дата или время.",
  errOutsideHours: "Вне часов работы.",
  errSlotConflict: "Это время уже занято.",
  errPast: "Выберите будущее время.",
  errBeyondLead: "Дата вне окна записи.",
  heroKicker: "Премиум-студия",
  heroPrev: "Предыдущее фото",
  heroNext: "Следующее фото",
  footerTagline: "премиум-запись",
  loadingSalon: "Загружаем студию…",
  loadingAdmin: "Загружаем админ…",
  doneDismiss: "Готово",
  durationUnit: "мин",
  themeAppearance: "Вид",
  themeSystem: "Система",
  themeLight: "Светлая",
  themeDark: "Тёмная",
  themeAccent: "Цвет акцента",
  themeResetBrand: "Фирменный цвет студии",
  ariaClose: "Закрыть",
  ariaLanguage: "Язык",
  ariaSections: "Разделы",
  ariaThemeMenu: "Тема и цвет акцента",
  ariaAppearance: "Вид",
  ariaProgress: "Шаги",
};

const de: UiCopy = {
  ...en,
  services: "Leistungen",
  gallery: "Galerie",
  about: "Über das Studio",
  booking: "Termin buchen",
  bookConfirm: "Buchung bestätigen",
  bookService: "Buchen",
  changeService: "Leistung ändern",
  thanks: "Fertig — danke",
  bookingAppearsInCalendar: "Das Studio sieht den Termin bereits im Kalender und bestätigt in Kürze die Uhrzeit",
  bookingRefLabel: "Buchungscode",
  firstName: "Vorname",
  lastName: "Nachname",
  phone: "Telefon",
  phoneInvalid: "Telefon mit 8–15 Ziffern eingeben, z. B. +420777123456",
  address: "Adresse",
  mapsOpen: "In Maps öffnen",
  hours: "Öffnungszeiten",
  contact: "Kontakt",
  date: "Datum",
  time: "Uhrzeit",
  next: "Weiter",
  back: "Zurück",
  stepPickService: "Leistung wählen",
  stepPickTime: "Datum & Zeit",
  stepYourDetails: "Ihre Daten",
  flowHint: "Leistung, Zeit, bestätigen — etwa eine Minute.",
  scrollToBook: "Jetzt buchen",
  errGeneric: "Buchung fehlgeschlagen.",
  errOutsideHours: "Außerhalb der Öffnungszeiten.",
  errSlotConflict: "Dieser Termin ist bereits belegt.",
  errPast: "Bitte eine zukünftige Zeit wählen.",
  errBeyondLead: "Datum liegt außerhalb des Buchungszeitraums.",
  doneDismiss: "Fertig",
};

const fr: UiCopy = {
  ...en,
  services: "Prestations",
  gallery: "Galerie",
  about: "À propos",
  booking: "Prendre rendez-vous",
  bookConfirm: "Confirmer",
  bookService: "Réserver",
  changeService: "Changer",
  thanks: "C’est fait — merci",
  bookingAppearsInCalendar: "Le studio a déjà ce rendez-vous au calendrier et confirmera bientôt l’heure",
  bookingRefLabel: "Code de réservation",
  firstName: "Prénom",
  lastName: "Nom",
  phone: "Téléphone",
  phoneInvalid: "Indiquez un numéro de 8 à 15 chiffres, p. ex. +420777123456",
  address: "Adresse",
  mapsOpen: "Ouvrir dans Maps",
  hours: "Horaires",
  contact: "Contact",
  date: "Date",
  time: "Heure",
  next: "Suivant",
  back: "Retour",
  stepPickService: "Choisir une prestation",
  stepPickTime: "Date et heure",
  stepYourDetails: "Vos coordonnées",
  flowHint: "Prestation, créneau, confirmation — une minute.",
  scrollToBook: "Réserver",
  errOutsideHours: "Hors des horaires d'ouverture.",
  errSlotConflict: "Ce créneau est déjà pris.",
  errPast: "Choisissez un horaire futur.",
  errBeyondLead: "Date hors de la fenêtre de réservation.",
  doneDismiss: "Terminé",
};

const es: UiCopy = {
  ...en,
  services: "Servicios",
  gallery: "Galería",
  about: "Sobre el estudio",
  booking: "Reservar cita",
  bookConfirm: "Confirmar",
  bookService: "Reservar",
  changeService: "Cambiar servicio",
  thanks: "Listo — gracias",
  bookingAppearsInCalendar: "El estudio ya tiene esta visita en el calendario y confirmará la hora en breve",
  bookingRefLabel: "Código de reserva",
  firstName: "Nombre",
  lastName: "Apellido",
  phone: "Teléfono",
  phoneInvalid: "Introduzca un teléfono de 8–15 dígitos, p. ej. +420777123456",
  address: "Dirección",
  mapsOpen: "Abrir en Maps",
  hours: "Horario",
  contact: "Contacto",
  date: "Fecha",
  time: "Hora",
  next: "Continuar",
  back: "Atrás",
  stepPickService: "Elegir servicio",
  stepPickTime: "Fecha y hora",
  stepYourDetails: "Sus datos",
  flowHint: "Servicio, hora, confirmar — un minuto.",
  scrollToBook: "Reservar",
  errOutsideHours: "Fuera del horario de apertura.",
  errSlotConflict: "Ese horario ya está ocupado.",
  errPast: "Elija un horario futuro.",
  errBeyondLead: "Fecha fuera del plazo de reserva.",
  doneDismiss: "Listo",
};

const pl: UiCopy = {
  ...cs,
  services: "Usługi",
  gallery: "Galeria",
  about: "O studiu",
  booking: "Rezerwacja",
  bookConfirm: "Potwierdź rezerwację",
  bookService: "Zarezerwuj",
  changeService: "Zmień usługę",
  thanks: "Gotowe — dziękujemy",
  bookingAppearsInCalendar: "Studio już widzi tę wizytę w kalendarzu i wkrótce potwierdzi godzinę",
  bookingRefLabel: "Kod rezerwacji",
  firstName: "Imię",
  lastName: "Nazwisko",
  phone: "Telefon",
  phoneInvalid: "Podaj telefon z 8–15 cyframi, np. +420777123456",
  address: "Adres",
  mapsOpen: "Otwórz w Mapach",
  hours: "Godziny otwarcia",
  stepPickService: "Wybierz usługę",
  stepPickTime: "Data i godzina",
  stepYourDetails: "Twoje dane",
  flowHint: "Usługa, termin, potwierdzenie — minuta.",
  scrollToBook: "Zarezerwuj",
  errGeneric: "Nie udało się utworzyć rezerwacji.",
  errOutsideHours: "Poza godzinami otwarcia.",
  errSlotConflict: "Ten termin jest zajęty.",
  errPast: "Wybierz przyszły termin.",
  errBeyondLead: "Data poza oknem rezerwacji.",
  doneDismiss: "Gotowe",
};

const byLocale: Record<AppLocale, UiCopy> = {
  uk,
  ru,
  en,
  de,
  fr,
  es,
  "pt-BR": es,
  cs,
  pl,
};

export function uiStrings(locale: AppLocale): UiCopy {
  return byLocale[locale] ?? cs;
}