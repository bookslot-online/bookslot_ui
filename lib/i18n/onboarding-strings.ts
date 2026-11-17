import type { AppLocale } from "./locales";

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
  profileVerificationStepEmail: string;
  profileVerificationStepPhone: string;
  emailVerificationCodeSent: string;
  phoneVerificationCodeSent: string;
  mfaCodeLabel: string;
  mfaCodePlaceholder: string;
  mfaVerify: string;
  phoneVerificationVerifying: string;
  phoneVerificationResendInline: string;
  phoneVerificationResendInlineWait: string;
  phoneInvalidFormat: string;
  phoneVerificationSendFailed: string;
  phoneVerificationVerifyFailed: string;
  phoneVerificationInvalidCode: string;
  phoneVerificationCodeExpired: string;
  phoneVerificationTooManyAttempts: string;
  phoneVerificationPhoneTaken: string;
  phoneVerificationAuthRequired: string;
  phoneVerificationChallengeExpired: string;
  phoneVerificationSendRateLimited: string;
  phoneUnchanged: string;
  emailUnchanged: string;
  invalidEmail: string;
  emailVerificationSendFailed: string;
  emailVerificationInvalidCode: string;
  emailVerificationVerifyFailed: string;
  emailVerificationChallengeExpired: string;
  emailVerificationCodeExpired: string;
  emailVerificationTooManyAttempts: string;
  emailVerificationSendRateLimited: string;
  emailVerificationAuthRequired: string;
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
  brandLabel: "Bookslot",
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
  profileVerificationStepEmail: "Step 1 of 2: email code",
  profileVerificationStepPhone: "Step 2 of 2: phone code",
  emailVerificationCodeSent: "Code sent to {email}. Enter it below.",
  phoneVerificationCodeSent: "Code sent to {phone}. Enter it below.",
  mfaCodeLabel: "Verification code",
  mfaCodePlaceholder: "Enter code",
  mfaVerify: "Verify",
  phoneVerificationVerifying: "Verifying…",
  phoneVerificationResendInline: "Resend",
  phoneVerificationResendInlineWait: "Resend in {seconds}s",
  phoneInvalidFormat: "Invalid phone format. Use international format, e.g. +380501112233",
  phoneVerificationSendFailed: "Failed to send the SMS code.",
  phoneVerificationVerifyFailed: "Failed to verify the SMS code.",
  phoneVerificationInvalidCode: "That code doesn't look right. Please check the SMS and try again.",
  phoneVerificationCodeExpired: "This code has expired. Tap resend to get a new one.",
  phoneVerificationTooManyAttempts: "Too many attempts. Tap resend next to the code field.",
  phoneVerificationPhoneTaken: "This number is already in use. Please try another one.",
  phoneVerificationAuthRequired: "Please sign in to verify your phone number.",
  phoneVerificationChallengeExpired: "This code is no longer valid. Please send a new SMS code.",
  phoneVerificationSendRateLimited: "Too many SMS requests. Please try again later.",
  phoneUnchanged: "The new phone number must be different from your current one.",
  emailUnchanged: "The new email must be different from your current one.",
  invalidEmail: "Enter a valid email address.",
  emailVerificationSendFailed: "Couldn't send the code — a technical error occurred. Try again later.",
  emailVerificationInvalidCode: "That code doesn't look right. Please check your email and try again.",
  emailVerificationVerifyFailed: "Could not verify the email code.",
  emailVerificationChallengeExpired: "This code is no longer valid. Send a new code to your email.",
  emailVerificationCodeExpired: "The code has expired. Tap Resend to get a new email.",
  emailVerificationTooManyAttempts: "Too many attempts. Tap Resend next to the code field.",
  emailVerificationSendRateLimited: "Hourly code limit reached. Try again later.",
  emailVerificationAuthRequired: "Sign in to verify your email.",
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
  brandLabel: "Bookslot",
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
  profileVerificationStepEmail: "Крок 1 з 2: код на email",
  profileVerificationStepPhone: "Крок 2 з 2: код на телефон",
  emailVerificationCodeSent: "Код надіслано на {email}. Введіть його нижче.",
  phoneVerificationCodeSent: "Код надіслано на {phone}. Введіть його нижче.",
  mfaCodeLabel: "Код підтвердження",
  mfaCodePlaceholder: "Введіть код",
  mfaVerify: "Підтвердити",
  phoneVerificationVerifying: "Перевіряємо…",
  phoneVerificationResendInline: "Надіслати знову",
  phoneVerificationResendInlineWait: "Надіслати знову через {seconds} с",
  phoneInvalidFormat: "Невірний формат номера. Використовуйте міжнародний формат, напр. +380501112233",
  phoneVerificationSendFailed: "Не вдалося надіслати код.",
  phoneVerificationVerifyFailed: "Не вдалося підтвердити код.",
  phoneVerificationInvalidCode: "Схоже, код не підійшов. Перевірте SMS і спробуйте ще раз.",
  phoneVerificationCodeExpired: "Код застарів. Натисніть «Надіслати знову», щоб отримати новий.",
  phoneVerificationTooManyAttempts: "Забагато спроб. Натисніть «Надіслати знову» поруч із полем коду.",
  phoneVerificationPhoneTaken: "Цей номер уже використовується. Спробуйте інший.",
  phoneVerificationAuthRequired: "Увійдіть у акаунт, щоб підтвердити номер телефону.",
  phoneVerificationChallengeExpired: "Код більше не дійсний. Надішліть новий SMS-код.",
  phoneVerificationSendRateLimited: "Забагато запитів на SMS. Спробуйте пізніше.",
  phoneUnchanged: "Новий номер телефону має відрізнятися від поточного.",
  emailUnchanged: "Новий email має відрізнятися від поточного.",
  invalidEmail: "Вкажіть коректну email-адресу.",
  emailVerificationSendFailed: "Не вдалось надіслати код — сталася технічна помилка. Спробуйте пізніше.",
  emailVerificationInvalidCode: "Схоже, код не підійшов. Перевірте лист і спробуйте ще раз.",
  emailVerificationVerifyFailed: "Не вдалося підтвердити код з email.",
  emailVerificationChallengeExpired: "Код більше не дійсний. Надішліть новий код на email.",
  emailVerificationCodeExpired: "Код застарів. Натисніть «Надіслати знову», щоб отримати новий лист.",
  emailVerificationTooManyAttempts: "Забагато спроб. Натисніть «Надіслати знову» поруч із полем коду.",
  emailVerificationSendRateLimited: "Вичерпано ліміт кодів за годину. Спробуйте пізніше.",
  emailVerificationAuthRequired: "Увійдіть у акаунт, щоб підтвердити email.",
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
  cs: uk,
  pl: uk,
};

export function onboardingStrings(locale: AppLocale): OnboardingCopy {
  return byLocale[locale] ?? byLocale.uk ?? en;
}
