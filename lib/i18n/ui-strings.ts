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
  firstName: string;
  lastName: string;
  phone: string;
  hours: string;
  contact: string;
  date: string;
  time: string;
  next: string;
  back: string;
  stepPickService: string;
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
  footerTagline: string;
  loadingSalon: string;
  loadingAdmin: string;
  doneDismiss: string;
  durationUnit: string;
  themeAppearance: string;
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
  about: "About the salon",
  booking: "Book an appointment",
  bookConfirm: "Confirm reservation",
  bookService: "Book",
  changeService: "Change service",
  thanks: "Thank you! Your reservation was received.",
  firstName: "First name",
  lastName: "Last name",
  phone: "Phone",
  hours: "Opening hours",
  contact: "Contact",
  date: "Date",
  time: "Time",
  next: "Continue",
  back: "Back",
  stepPickService: "Choose a service",
  stepPickTime: "Pick date & time",
  stepYourDetails: "Your details",
  flowHint: "Pick a service, choose a time, confirm — takes about a minute.",
  scrollToBook: "Book now",
  errGeneric: "Booking failed. Please try again.",
  errWorkspace: "Salon is unavailable.",
  errTreatment: "This service is unavailable.",
  errDateTime: "Invalid date or time.",
  errOutsideHours: "Outside opening hours.",
  errSlotConflict: "This time is already taken.",
  errPast: "Choose a future time.",
  errBeyondLead: "That date is outside the booking window.",
  heroKicker: "Premium studio",
  footerTagline: "premium booking",
  loadingSalon: "Loading salon…",
  loadingAdmin: "Loading admin…",
  doneDismiss: "Close",
  durationUnit: "min",
  themeAppearance: "Appearance",
  themeLight: "Light",
  themeDark: "Dark",
  themeAccent: "Accent color",
  themeResetBrand: "Salon brand color",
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
  about: "O salonu",
  booking: "Rezervace termínu",
  bookConfirm: "Potvrdit rezervaci",
  bookService: "Rezervovat",
  changeService: "Změnit službu",
  thanks: "Děkujeme! Rezervace byla přijata.",
  firstName: "Jméno",
  lastName: "Příjmení",
  phone: "Telefon",
  hours: "Otevírací doba",
  contact: "Kontakt",
  date: "Datum",
  time: "Čas",
  next: "Pokračovat",
  back: "Zpět",
  stepPickService: "Vyberte službu",
  stepPickTime: "Datum a čas",
  stepYourDetails: "Vaše údaje",
  flowHint: "Vyberte službu, termín a potvrďte — zabere to minutu.",
  scrollToBook: "Rezervovat",
  errGeneric: "Rezervaci se nepodařilo vytvořit.",
  errWorkspace: "Salon není dostupný.",
  errTreatment: "Služba není dostupná.",
  errDateTime: "Neplatné datum nebo čas.",
  errOutsideHours: "Mimo otevírací dobu.",
  errSlotConflict: "Tento termín je již obsazený.",
  errPast: "Zvolte budoucí termín.",
  errBeyondLead: "Datum je mimo rezervační horizont.",
  heroKicker: "Prémiové studio",
  footerTagline: "prémiové rezervace",
  loadingSalon: "Načítám salon…",
  loadingAdmin: "Načítám admin…",
  doneDismiss: "Zavřít",
  durationUnit: "min",
  themeAppearance: "Vzhled",
  themeLight: "Světlý",
  themeDark: "Tmavý",
  themeAccent: "Akcent barvy",
  themeResetBrand: "Barva salonu",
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
  about: "Про салон",
  booking: "Запис на візит",
  bookConfirm: "Підтвердити запис",
  bookService: "Записатися",
  changeService: "Змінити послугу",
  thanks: "Дякуємо! Запис прийнято.",
  firstName: "Ім'я",
  lastName: "Прізвище",
  phone: "Телефон",
  hours: "Години роботи",
  contact: "Контакт",
  date: "Дата",
  time: "Час",
  next: "Далі",
  back: "Назад",
  stepPickService: "Оберіть послугу",
  stepPickTime: "Дата й час",
  stepYourDetails: "Ваші дані",
  flowHint: "Оберіть послугу, час і підтвердіть — хвилина часу.",
  scrollToBook: "Записатися",
  errGeneric: "Не вдалося створити запис.",
  errWorkspace: "Салон недоступний.",
  errTreatment: "Послуга недоступна.",
  errDateTime: "Невірна дата або час.",
  errOutsideHours: "Поза годинами роботи.",
  errSlotConflict: "Цей час уже зайнятий.",
  errPast: "Оберіть майбутній час.",
  errBeyondLead: "Дата поза межами запису.",
  heroKicker: "Преміум-студія",
  footerTagline: "преміум-запис",
  loadingSalon: "Завантажуємо салон…",
  loadingAdmin: "Завантажуємо адмін…",
  doneDismiss: "Закрити",
  durationUnit: "хв",
  themeAppearance: "Вигляд",
  themeLight: "Світла",
  themeDark: "Темна",
  themeAccent: "Колір акценту",
  themeResetBrand: "Фірмовий колір салону",
  ariaClose: "Закрити",
  ariaLanguage: "Мова",
  ariaSections: "Розділи",
  ariaThemeMenu: "Тема та колір акценту",
  ariaAppearance: "Вигляд",
  ariaProgress: "Кроки",
};

const ru: UiCopy = {
  ...uk,
  services: "Услуги",
  gallery: "Галерея",
  about: "О салоне",
  booking: "Запись",
  bookConfirm: "Подтвердить запись",
  bookService: "Записаться",
  changeService: "Изменить услугу",
  thanks: "Спасибо! Запись принята.",
  firstName: "Имя",
  lastName: "Фамилия",
  phone: "Телефон",
  hours: "Часы работы",
  stepPickService: "Выберите услугу",
  stepPickTime: "Дата и время",
  stepYourDetails: "Ваши данные",
  flowHint: "Выберите услугу, время и подтвердите — минута.",
  scrollToBook: "Записаться",
  errGeneric: "Не удалось создать запись.",
  errWorkspace: "Салон недоступен.",
  errTreatment: "Услуга недоступна.",
  errOutsideHours: "Вне часов работы.",
  errSlotConflict: "Это время уже занято.",
  errPast: "Выберите будущее время.",
  errBeyondLead: "Дата вне окна записи.",
};

const de: UiCopy = {
  ...en,
  services: "Leistungen",
  gallery: "Galerie",
  about: "Über den Salon",
  booking: "Termin buchen",
  bookConfirm: "Buchung bestätigen",
  bookService: "Buchen",
  changeService: "Leistung ändern",
  thanks: "Danke! Ihre Buchung wurde angenommen.",
  firstName: "Vorname",
  lastName: "Nachname",
  phone: "Telefon",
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
  thanks: "Merci ! Réservation enregistrée.",
  firstName: "Prénom",
  lastName: "Nom",
  phone: "Téléphone",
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
};

const es: UiCopy = {
  ...en,
  services: "Servicios",
  gallery: "Galería",
  about: "Sobre el salón",
  booking: "Reservar cita",
  bookConfirm: "Confirmar",
  bookService: "Reservar",
  changeService: "Cambiar servicio",
  thanks: "¡Gracias! Reserva recibida.",
  firstName: "Nombre",
  lastName: "Apellido",
  phone: "Teléfono",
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
};

const pl: UiCopy = {
  ...cs,
  services: "Usługi",
  gallery: "Galeria",
  about: "O salonie",
  booking: "Rezerwacja",
  bookConfirm: "Potwierdź rezerwację",
  bookService: "Zarezerwuj",
  changeService: "Zmień usługę",
  thanks: "Dziękujemy! Rezerwacja przyjęta.",
  firstName: "Imię",
  lastName: "Nazwisko",
  phone: "Telefon",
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