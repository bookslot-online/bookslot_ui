import { normalizeAppLocale, type AppLocale } from "./locales";

export type OnboardingCopy = {
  brandLabel: string;
  registerTitle: string;
  registerSubtitle: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  registerSubmit: string;
  loginLink: string;
  passwordTooShort: string;
  phoneInvalid: string;
  nameRequired: string;
  emailTaken: string;
  loginTaken: string;
  registerFailed: string;
  networkError: string;
  progressLabel: string;
  steps: readonly [string, string, string, string, string, string];
  hostTitle: string;
  hostHint: string;
  hostPlaceholder: string;
  previewTitle: string;
  availabilityOk: string;
  availabilityInvalid: string;
  availabilityReserved: string;
  availabilityTaken: string;
  availabilityChecking: string;
  availabilityFetchFailed: string;
  availabilityRetry: string;
  brandTitle: string;
  displayName: string;
  tagline: string;
  about: string;
  visualTitle: string;
  logoUrl: string;
  heroUrl: string;
  accent: string;
  next: string;
  back: string;
  comingSoon: string;
  saveFailed: string;
  servicesTitle: string;
  servicesEmpty: string;
  addService: string;
  removeService: string;
  serviceTitle: string;
  servicePrice: string;
  serviceDuration: string;
  servicesRequired: string;
  contactTitle: string;
  city: string;
  instagram: string;
  hoursTitle: string;
  closedDay: string;
  opensAt: string;
  closesAt: string;
  weekdays: readonly [string, string, string, string, string, string, string];
  publishTitle: string;
  publishSummaryHost: string;
  publishSummaryName: string;
  publishSummaryServices: string;
  publishSummaryCity: string;
  publishSummaryPhone: string;
  publish: string;
  publishFailed: string;
};

const en: OnboardingCopy = {
  brandLabel: "bookslot",
  registerTitle: "Create your account",
  registerSubtitle: "Then you choose the address of your site.",
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  phone: "Phone",
  password: "Password (min. 8 characters)",
  registerSubmit: "Create account",
  loginLink: "Already have an account? Log in",
  passwordTooShort: "Password must be at least 8 characters.",
  phoneInvalid: "Enter a phone number with 8–15 digits.",
  nameRequired: "First and last name are required.",
  emailTaken: "This email is already registered.",
  loginTaken: "This login is already taken.",
  registerFailed: "Registration failed. Try again.",
  networkError: "No connection. Try again.",
  progressLabel: "Onboarding progress",
  steps: ["Address", "Brand", "Visual", "Services", "Contacts", "Publish"],
  hostTitle: "Choose your site address",
  hostHint: "Latin letters, digits, and hyphens. 3–32 characters.",
  hostPlaceholder: "maria-nails",
  previewTitle: "Your link will look like this",
  availabilityOk: "This address is available.",
  availabilityInvalid: "This address is not valid.",
  availabilityReserved: "This name is reserved.",
  availabilityTaken: "This address is already taken.",
  availabilityChecking: "Checking address…",
  availabilityFetchFailed: "Could not check this address. Try again.",
  availabilityRetry: "Try again",
  brandTitle: "Name and short text",
  displayName: "Display name",
  tagline: "Tagline",
  about: "About",
  visualTitle: "Logo, cover, and color",
  logoUrl: "Logo URL",
  heroUrl: "Cover image URL",
  accent: "Accent color",
  next: "Next",
  back: "Back",
  comingSoon: "The next steps will be available soon.",
  saveFailed: "Could not save. Try again.",
  servicesTitle: "Your services",
  servicesEmpty: "Add your first service",
  addService: "Add service",
  removeService: "Remove",
  serviceTitle: "Service name",
  servicePrice: "Price (major units, including kopiyky)",
  serviceDuration: "Duration (minutes)",
  servicesRequired: "Add at least one service with a name, price, and duration.",
  contactTitle: "Contacts and hours",
  city: "City",
  instagram: "Instagram",
  hoursTitle: "Weekly hours",
  closedDay: "Closed",
  opensAt: "Opens",
  closesAt: "Closes",
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  publishTitle: "Publish your site",
  publishSummaryHost: "Address",
  publishSummaryName: "Name",
  publishSummaryServices: "Services",
  publishSummaryCity: "City",
  publishSummaryPhone: "Phone",
  publish: "Publish",
  publishFailed: "Could not publish. Try again.",
};

const uk: OnboardingCopy = {
  brandLabel: "bookslot",
  registerTitle: "Створіть акаунт",
  registerSubtitle: "Далі ви оберете адресу свого сайту.",
  firstName: "Ім’я",
  lastName: "Прізвище",
  email: "Email",
  phone: "Телефон",
  password: "Пароль (мін. 8 символів)",
  registerSubmit: "Зареєструватись",
  loginLink: "Уже є акаунт? Увійти",
  passwordTooShort: "Пароль має бути не коротшим за 8 символів.",
  phoneInvalid: "Вкажіть телефон із 8–15 цифрами.",
  nameRequired: "Ім’я та прізвище обов’язкові.",
  emailTaken: "Цей email уже зареєстровано.",
  loginTaken: "Цей логін уже зайнятий.",
  registerFailed: "Реєстрація не вдалася. Спробуйте ще раз.",
  networkError: "Немає зв’язку. Спробуйте ще раз.",
  progressLabel: "Прогрес онбордингу",
  steps: ["Адреса", "Бренд", "Вигляд", "Послуги", "Контакти", "Публікація"],
  hostTitle: "Оберіть адресу сайту",
  hostHint: "Латинські літери, цифри та дефіс. 3–32 символи.",
  hostPlaceholder: "maria-nails",
  previewTitle: "Так виглядатиме посилання",
  availabilityOk: "Ця адреса вільна.",
  availabilityInvalid: "Некоректна адреса.",
  availabilityReserved: "Ця назва зарезервована.",
  availabilityTaken: "Ця адреса вже зайнята.",
  availabilityChecking: "Перевіряємо адресу…",
  availabilityFetchFailed: "Не вдалося перевірити адресу. Спробуйте ще раз.",
  availabilityRetry: "Спробувати знову",
  brandTitle: "Назва і короткий текст",
  displayName: "Назва",
  tagline: "Слоган",
  about: "Про вас",
  visualTitle: "Логотип, обкладинка і колір",
  logoUrl: "URL логотипа",
  heroUrl: "URL обкладинки",
  accent: "Колір акценту",
  next: "Далі",
  back: "Назад",
  comingSoon: "Наступні кроки з’являться незабаром.",
  saveFailed: "Не вдалося зберегти. Спробуйте ще раз.",
  servicesTitle: "Ваші послуги",
  servicesEmpty: "Додай першу послугу",
  addService: "Додати послугу",
  removeService: "Видалити",
  serviceTitle: "Назва послуги",
  servicePrice: "Ціна у грн/валюті, цілі або з копійками",
  serviceDuration: "Тривалість (хвилини)",
  servicesRequired: "Додайте щонайменше одну послугу з назвою, ціною та тривалістю.",
  contactTitle: "Контакти та години",
  city: "Місто",
  instagram: "Instagram",
  hoursTitle: "Робочі години",
  closedDay: "Вихідний",
  opensAt: "Відкриття",
  closesAt: "Закриття",
  weekdays: ["Понеділок", "Вівторок", "Середа", "Четвер", "П’ятниця", "Субота", "Неділя"],
  publishTitle: "Опублікуйте сайт",
  publishSummaryHost: "Адреса",
  publishSummaryName: "Назва",
  publishSummaryServices: "Послуги",
  publishSummaryCity: "Місто",
  publishSummaryPhone: "Телефон",
  publish: "Опублікувати",
  publishFailed: "Не вдалося опублікувати. Спробуйте ще раз.",
};

const byLocale: Partial<Record<AppLocale, OnboardingCopy>> = {
  en,
  uk,
  ru: uk,
  de: en,
  fr: en,
  es: en,
  "pt-BR": en,
  pl: uk,
};

export function clampOnboardingLocale(raw: string | undefined): "uk" | "en" {
  if (!raw) return "uk";
  return normalizeAppLocale(raw) === "en" ? "en" : "uk";
}

export function onboardingStrings(locale: AppLocale): OnboardingCopy {
  return byLocale[locale] ?? byLocale.uk ?? en;
}
