import type { LiveNextStepId } from "@/lib/bookslot/onboardingLiveNextSteps";
import type { AppLocale } from "./locales";

export type OnboardingLiveNextStep = {
  id: LiveNextStepId;
  title: string;
  hint: string;
};

export type OnboardingCopy = {
  brandLabel: string;
  registerTitle: string;
  registerSubtitle: string;
  registerReassure: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneVerifySkip: string;
  phoneVerifySkipHint: string;
  password: string;
  registerSubmit: string;
  loginLink: string;
  passwordTooShort: string;
  passwordRequirementsTitle: string;
  passwordReqMinLength: string;
  passwordReqUppercase: string;
  passwordReqDigit: string;
  passwordReqSpecial: string;
  passwordPolicyIncomplete: string;
  passwordShow: string;
  passwordHide: string;
  phoneInvalid: string;
  nameRequired: string;
  emailTaken: string;
  loginTaken: string;
  registerFailed: string;
  registerConsent: string;
  registerConsentTerms: string;
  registerConsentPrivacy: string;
  networkError: string;
  profileVerificationStepEmail: string;
  profileVerificationStepPhone: string;
  profileVerificationEmailOnly: string;
  emailVerificationCodeSent: string;
  phoneVerificationCodeSent: string;
  mfaCodeLabel: string;
  mfaCodePlaceholder: string;
  mfaVerify: string;
  phoneVerificationSending: string;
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
  steps: readonly [string, string, string, string];
  hostTitle: string;
  hostHint: string;
  hostPlaceholder: string;
  hostTransliterated: string;
  currencyLabel: string;
  currencyHint: string;
  serviceCurrency: string;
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
  aboutHint: string;
  aboutGuide: string;
  aboutExampleLabel: string;
  aboutExampleInsert: string;
  aboutExampleHtml: string;
  visualTitle: string;
  visualSubtitle: string;
  visualPreviewLabel: string;
  bookPreview: string;
  logoLabel: string;
  logoHint: string;
  logoLimit: string;
  logoFormatSuggested: string;
  logoChoose: string;
  logoChange: string;
  logoTooLarge: string;
  logoWrongSize: string;
  logoCropTitle: string;
  logoCropHint: string;
  logoCropApply: string;
  logoCropZoom: string;
  logoCropPreview: string;
  logoCropReplace: string;
  logoCropReset: string;
  logoCropDragHint: string;
  logoCropCancel: string;
  heroLabel: string;
  heroHint: string;
  heroLimit: string;
  heroFormatHint: string;
  heroChoose: string;
  heroChange: string;
  heroTooLarge: string;
  accent: string;
  accentHint: string;
  customHex: string;
  next: string;
  back: string;
  comingSoon: string;
  saveFailed: string;
  servicesTitle: string;
  servicesSubtitle: string;
  servicesEmpty: string;
  addService: string;
  removeService: string;
  serviceTitle: string;
  serviceTitlePlaceholder: string;
  servicePrice: string;
  servicePriceHint: string;
  servicePricePlaceholder: string;
  serviceHours: string;
  serviceMinutes: string;
  serviceDurationLabel: string;
  servicesRequired: string;
  contactTitle: string;
  contactSubtitle: string;
  phonePlaceholder: string;
  phoneHint: string;
  addressLine: string;
  addressLinePlaceholder: string;
  addressRequired: string;
  city: string;
  cityPlaceholder: string;
  addressHint: string;
  addressMapsError: string;
  addressNoResults: string;
  addressClear: string;
  addressPinned: string;
  addressChange: string;
  addressOpenMaps: string;
  socialsTitle: string;
  socialsHint: string;
  socialsRequired: string;
  instagram: string;
  threads: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  pinterest: string;
  telegram: string;
  x: string;
  whatsapp: string;
  instagramPlaceholder: string;
  threadsPlaceholder: string;
  facebookPlaceholder: string;
  tiktokPlaceholder: string;
  youtubePlaceholder: string;
  pinterestPlaceholder: string;
  telegramPlaceholder: string;
  xPlaceholder: string;
  whatsappPlaceholder: string;
  hoursTitle: string;
  hoursSubtitle: string;
  closedDay: string;
  opensAt: string;
  closesAt: string;
  weekdays: readonly [string, string, string, string, string, string, string];
  publishTitle: string;
  publishSummaryHost: string;
  publishSummaryName: string;
  publishSummaryServices: string;
  publishSummaryCity: string;
  publishSummaryAddress: string;
  publishSummaryPhone: string;
  publish: string;
  publishConsent: string;
  publishFailed: string;
  liveTitle: string;
  liveCopy: string;
  liveCopyLink: string;
  liveCopyLinkCopied: string;
  liveFinishHint: string;
  liveNextSteps: readonly OnboardingLiveNextStep[];
  liveOpenSite: string;
  liveOpenAdmin: string;
  livePayTitle: string;
  livePayBody: string;
  livePayCta: string;
  livePaySkip: string;
};

const en: OnboardingCopy = {
  brandLabel: "Bookslot",
  registerTitle: "First, let’s create your account",
  registerSubtitle: "Then we’ll set up the website.",
  registerReassure: "Don’t worry — it won’t take much time.",
  firstName: "Name",
  lastName: "Last name",
  email: "Email",
  phone: "Phone",
  phoneVerifySkip: "Skip",
  phoneVerifySkipHint: "You’ll still get email and in-app push.",
  password: "Password",
  registerSubmit: "Create account",
  loginLink: "Already have an account? Log in",
  passwordTooShort: "Password must be at least 8 characters.",
  passwordRequirementsTitle: "Password requirements",
  passwordReqMinLength: "At least 8 characters",
  passwordReqUppercase: "One uppercase letter",
  passwordReqDigit: "One number",
  passwordReqSpecial: "One special character (!@#…)",
  passwordPolicyIncomplete: "Meet all password requirements to continue.",
  passwordShow: "Show password",
  passwordHide: "Hide password",
  phoneInvalid: "Enter a phone number with 8–15 digits.",
  nameRequired: "Name is required.",
  emailTaken: "This email is already in use. Please try another one.",
  loginTaken: "This login is already taken.",
  registerFailed: "Registration failed. Try again.",
  registerConsent: "I agree to the {terms} and {privacy}.",
  registerConsentTerms: "Terms",
  registerConsentPrivacy: "Privacy Policy",
  networkError: "No connection. Try again.",
  profileVerificationStepEmail: "Step 1 of 2: email code",
  profileVerificationStepPhone: "Step 2 of 2: phone code",
  profileVerificationEmailOnly: "Confirm your email",
  emailVerificationCodeSent: "Code sent to {email}. Enter it below.",
  phoneVerificationCodeSent: "Code sent to {phone}. Enter it below.",
  mfaCodeLabel: "Verification code",
  mfaCodePlaceholder: "Enter code",
  mfaVerify: "Verify",
  phoneVerificationSending: "Sending…",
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
  steps: ["Address", "Brand", "Services", "Publish"],
  hostTitle: "Choose your site address",
  hostHint: "Latin letters, digits, and hyphens. 3–32 characters.",
  hostPlaceholder: "maria-nails",
  hostTransliterated: "Latin address: {label}",
  currencyLabel: "Currency for services",
  currencyHint: "Default for every new service. You can still pick another currency on a single service.",
  serviceCurrency: "Currency",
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
  aboutHint: "Write a few paragraphs. Bold, lists, and line breaks all show on the site.",
  aboutGuide:
    "A real description is better than one line. Paragraphs, bold, and a short list are normal — they look like this on your site.",
  aboutExampleLabel: "Example",
  aboutExampleInsert: "Use this text",
  aboutExampleHtml: `<p>A quiet studio for people who care how their hands look on an ordinary Tuesday — not only on the day they book.</p><p>I work <strong>one guest at a time</strong>. No overlapping dryers, no rushed cuticles, and enough space to get the shape right. Come for a classic manicure or a gel that should still look clean at day ten.</p><p>Pick a time online, I’ll confirm the slot, and you walk in to an hour that is actually yours.</p><h3>In the studio</h3><ul><li>Manicure and gel polish, finished by hand</li><li>Shapes that survive a keyboard, the gym, and real life</li><li>Freshly sterilised tools at every visit</li><li>Booking in about a minute — no phone tag</li></ul>`,
  visualTitle: "How guests see you",
  visualSubtitle:
    "Three things greet people on your site: a round logo next to your name, a large photo at the top, and the color of the Book button. You can skip any of them for now.",
  visualPreviewLabel: "How it looks on your site",
  bookPreview: "Book now",
  logoLabel: "Logo next to your name",
  logoHint: "A round picture beside your studio name at the top of every page. Skip it and guests see the first letter instead.",
  logoLimit:
    "Limits: JPEG, PNG, WebP, or GIF only, up to 20 MB; shortest side at least 128 px.",
  logoFormatSuggested: "Recommended: square or near-square, from 512×512 px.",
  logoChoose: "Add logo",
  logoChange: "Change logo",
  logoTooLarge: "The photo must be 20 MB or smaller.",
  logoWrongSize: "Use a photo at least 128 pixels on the shortest side.",
  logoCropTitle: "Logo",
  logoCropHint: "Press and drag to move. Zoom with the slider or scroll wheel.",
  logoCropApply: "Done",
  logoCropZoom: "Zoom",
  logoCropPreview: "Next to your name",
  logoCropReplace: "Choose another photo",
  logoCropReset: "Center",
  logoCropDragHint: "Press and drag",
  logoCropCancel: "Cancel",
  heroLabel: "Cover at the top of the page",
  heroHint: "The large photo or short video that guests see first. Optional — the site works without it.",
  heroLimit:
    "Limits: photos up to 20 MB (JPEG, PNG, WebP, GIF); video up to 80 MB (MP4, WebM, MOV). Larger files are rejected.",
  heroFormatHint:
    "Recommended: landscape framing, aspect 16∶9–16∶10, about 1920×1080–2560×1440.",
  heroChoose: "Add cover",
  heroChange: "Change cover",
  heroTooLarge: "File is too large (photos 20 MB, video 80 MB).",
  accent: "Color of the Book button",
  accentHint: "This color is used on the Book button, links, and highlights. Match it to your logo.",
  customHex: "Your color",
  next: "Next",
  back: "Back",
  comingSoon: "The next steps will be available soon.",
  saveFailed: "Could not save. Try again.",
  servicesTitle: "Your services",
  servicesSubtitle: "Guests pick from this list when they book. Add at least one — you can edit the rest later in the studio profile.",
  servicesEmpty: "Add your first service",
  addService: "Add service",
  removeService: "Remove",
  serviceTitle: "Name",
  serviceTitlePlaceholder: "Gel manicure",
  servicePrice: "Price",
  servicePriceHint: "As on your price list — 800 or 12.50.",
  servicePricePlaceholder: "800",
  serviceHours: "Hours",
  serviceMinutes: "Minutes",
  serviceDurationLabel: "How long it takes",
  servicesRequired: "Add at least one service with a name, price, and how long it takes.",
  contactTitle: "Contacts",
  contactSubtitle: "Phone and address guests use to find you. Social networks are optional.",
  phonePlaceholder: "+420 555 010 404",
  phoneHint: "Filled from your account. Change it if guests should call a different number.",
  addressLine: "Address",
  addressLinePlaceholder: "Start typing an address",
  addressRequired: "Pick an address from the suggestions so guests can open it in Maps.",
  city: "City",
  cityPlaceholder: "Praha",
  addressHint: "Pick the address from Google suggestions so clients open the exact pin in Maps.",
  addressMapsError: "Address search is unavailable. Enter the address by hand.",
  addressNoResults: "No matching addresses",
  addressClear: "Clear address",
  addressPinned: "Pinned in Google Maps",
  addressChange: "Change",
  addressOpenMaps: "Open in Google Maps",
  socialsTitle: "Social networks",
  socialsHint: "Optional. Whatever you fill in appears on the contact card.",
  socialsRequired: "Add your Instagram handle.",
  instagram: "Instagram",
  threads: "Threads",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  telegram: "Telegram",
  x: "X",
  whatsapp: "WhatsApp",
  instagramPlaceholder: "handle without @",
  threadsPlaceholder: "handle without @",
  facebookPlaceholder: "page name or full link",
  tiktokPlaceholder: "handle without @",
  youtubePlaceholder: "handle without @",
  pinterestPlaceholder: "handle without @",
  telegramPlaceholder: "handle without @",
  xPlaceholder: "handle without @",
  whatsappPlaceholder: "number, e.g. +420 555 010 404",
  hoursTitle: "Opening hours",
  hoursSubtitle: "When guests can book. Mark a day closed if you don’t work then.",
  closedDay: "Closed",
  opensAt: "Opens",
  closesAt: "Closes",
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  publishTitle: "Publish your site",
  publishSummaryHost: "Address",
  publishSummaryName: "Name",
  publishSummaryServices: "Services",
  publishSummaryCity: "City",
  publishSummaryAddress: "Studio address",
  publishSummaryPhone: "Phone",
  publish: "Publish site",
  publishConsent:
    "I am responsible for everything on this site, including photos, text, and client information. I have the right to use every image. Bookslot only provides the software.",
  publishFailed: "Could not publish. Try again.",
  liveTitle: "Your site is live",
  liveCopy:
    "Don't send this to clients yet. The page is still a draft — add a hero photo, a photo for each service, and set your hours so it looks like your studio.",
  liveCopyLink: "Copy",
  liveCopyLinkCopied: "Copied",
  liveFinishHint: "Tap a card — we’ll open that screen in the right place.",
  liveNextSteps: [
    { id: "hero", title: "Hero photo", hint: "The first image guests see on your site" },
    { id: "servicePhotos", title: "Photo for each service", hint: "We’ll open your first service at the photo upload" },
    { id: "hours", title: "Opening hours", hint: "When people can actually book you" },
  ],
  liveOpenSite: "Open site",
  liveOpenAdmin: "Open calendar",
  livePayTitle: "Bookslot is free for now",
  livePayBody:
    "Guest bookings stay open. We have not turned on payments yet — use the site as much as you like. We will let you know before anything changes.",
  livePayCta: "Billing details",
  livePaySkip: "Customize your site in the admin panel whenever you like.",
};

const uk: OnboardingCopy = {
  brandLabel: "Bookslot",
  registerTitle: "Спочатку створимо вам акаунт",
  registerSubtitle: "Потім налаштуємо сайт.",
  registerReassure: "Не хвилюйтесь — це не займе багато часу.",
  firstName: "Ім’я",
  lastName: "Прізвище",
  email: "Email",
  phone: "Телефон",
  phoneVerifySkip: "Пропустити",
  phoneVerifySkipHint: "Email і сповіщення в застосунку все одно працюватимуть.",
  password: "Пароль",
  registerSubmit: "Зареєструватись",
  loginLink: "Уже є акаунт? Увійти",
  passwordTooShort: "Пароль має бути не коротшим за 8 символів.",
  passwordRequirementsTitle: "Вимоги до пароля",
  passwordReqMinLength: "Щонайменше 8 символів",
  passwordReqUppercase: "Одна велика літера",
  passwordReqDigit: "Одна цифра",
  passwordReqSpecial: "Один спецсимвол (!@#…)",
  passwordPolicyIncomplete: "Виконайте всі вимоги до пароля, щоб продовжити.",
  passwordShow: "Показати пароль",
  passwordHide: "Приховати пароль",
  phoneInvalid: "Вкажіть телефон із 8–15 цифрами.",
  nameRequired: "Ім’я обов’язкове.",
  emailTaken: "Цей email уже використовується. Спробуйте інший.",
  loginTaken: "Цей логін уже зайнятий.",
  registerFailed: "Реєстрація не вдалася. Спробуйте ще раз.",
  registerConsent: "Я погоджуюся з {terms} та {privacy}.",
  registerConsentTerms: "Умовами використання",
  registerConsentPrivacy: "Політикою конфіденційності",
  networkError: "Немає зв’язку. Спробуйте ще раз.",
  profileVerificationStepEmail: "Крок 1 з 2: код на email",
  profileVerificationStepPhone: "Крок 2 з 2: код на телефон",
  profileVerificationEmailOnly: "Підтвердіть email",
  emailVerificationCodeSent: "Код надіслано на {email}. Введіть його нижче.",
  phoneVerificationCodeSent: "Код надіслано на {phone}. Введіть його нижче.",
  mfaCodeLabel: "Код підтвердження",
  mfaCodePlaceholder: "Введіть код",
  mfaVerify: "Підтвердити",
  phoneVerificationSending: "Надсилаємо…",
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
  steps: ["Адреса", "Бренд", "Послуги", "Публікація"],
  hostTitle: "Оберіть адресу сайту",
  hostHint: "Латинські літери, цифри та дефіс. 3–32 символи.",
  hostPlaceholder: "maria-nails",
  hostTransliterated: "Латиницею: {label}",
  currencyLabel: "Валюта послуг",
  currencyHint: "Стоятиме за замовчуванням у кожній новій послузі. На окремій послузі можна обрати іншу.",
  serviceCurrency: "Валюта",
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
  aboutHint: "Пишіть кількома абзацами. Жирний, списки й переноси рядків будуть на сайті.",
  aboutGuide:
    "Нормально писати живий текст, а не один рядок. Абзаци, жирний і короткий список — саме так опис виглядає на сайті.",
  aboutExampleLabel: "Приклад",
  aboutExampleInsert: "Вставити цей текст",
  aboutExampleHtml: `<p>Тиха студія для тих, кому важливо, як виглядають руки у звичайний вівторок, а не лише в день запису.</p><p>Працюю з <strong>однією гостею за раз</strong>. Без сусіднього апарата, без поспіху на кутикулах і з часом, щоб форма сіла як треба. Класичний манікюр або гель, який має виглядати чисто й на десятий день.</p><p>Обираєте час онлайн — я підтверджую слот, і година в студії належить лише вам.</p><h3>У студії</h3><ul><li>Манікюр і гель-лак, які робляться руками, не конвеєром</li><li>Форми під реальне життя — клавіатура, зал, діти</li><li>Стерильні інструменти на кожен візит</li><li>Запис за хвилину, без дзвінків «а є віконце?»</li></ul>`,
  visualTitle: "Як вас побачать гості",
  visualSubtitle:
    "На сайті три речі: круглий логотип біля назви, обкладинка зверху (фото чи відео) і колір кнопки «Записатися». Усе можна додати пізніше.",
  visualPreviewLabel: "Так це виглядає на сайті",
  bookPreview: "Записатися",
  logoLabel: "Логотип біля назви",
  logoHint: "Кругла картинка зліва від назви студії на кожній сторінці. Якщо не додати — гості побачать першу літеру.",
  logoLimit:
    "Обмеження: лише JPEG, PNG, WebP або GIF, до 20 МБ; найкоротший бік — від 128 px.",
  logoFormatSuggested: "Рекомендуємо: квадрат або майже квадрат, від 512×512 px.",
  logoChoose: "Додати логотип",
  logoChange: "Змінити логотип",
  logoTooLarge: "Фото має бути не більше 20 МБ.",
  logoWrongSize: "Найкоротший бік фото має бути щонайменше 128 пікселів.",
  logoCropTitle: "Логотип",
  logoCropHint: "Затисни й посунь. Масштаб — повзунок або колесо.",
  logoCropApply: "Готово",
  logoCropZoom: "Масштаб",
  logoCropPreview: "Біля назви",
  logoCropReplace: "Інше фото",
  logoCropReset: "По центру",
  logoCropDragHint: "Затисни й посунь",
  logoCropCancel: "Скасувати",
  heroLabel: "Обкладинка зверху сайту",
  heroHint: "Перше, що бачить гість. Фото або коротке відео. Можна пропустити — сайт працює і без неї.",
  heroLimit:
    "Обмеження: фото до 20 МБ (JPEG, PNG, WebP, GIF); відео до 80 МБ (MP4, WebM, MOV). Більші файли не завантажаться.",
  heroFormatHint:
    "Рекомендуємо: альбомний кадр, співвідношення 16∶9–16∶10, орієнтовно 1920×1080–2560×1440.",
  heroChoose: "Додати обкладинку",
  heroChange: "Змінити обкладинку",
  heroTooLarge: "Файл завеликий (фото 20 МБ, відео 80 МБ).",
  accent: "Колір кнопки «Записатися»",
  accentHint: "Цей колір на кнопці запису, посиланнях і підсвічуванні. Підберіть під логотип.",
  customHex: "Свій колір",
  next: "Далі",
  back: "Назад",
  comingSoon: "Наступні кроки з’являться незабаром.",
  saveFailed: "Не вдалося зберегти. Спробуйте ще раз.",
  servicesTitle: "Ваші послуги",
  servicesSubtitle: "З цього списку гості обирають запис. Додайте хоча б одну — решту можна доробити пізніше в профілі студії.",
  servicesEmpty: "Додайте першу послугу",
  addService: "Додати послугу",
  removeService: "Видалити",
  serviceTitle: "Назва",
  serviceTitlePlaceholder: "Манікюр з покриттям",
  servicePrice: "Ціна",
  servicePriceHint: "Як у прайсі: 800 або 12,50.",
  servicePricePlaceholder: "800",
  serviceHours: "Години",
  serviceMinutes: "Хвилини",
  serviceDurationLabel: "Скільки триває",
  servicesRequired: "Додайте щонайменше одну послугу з назвою, ціною та тривалістю.",
  contactTitle: "Контакти",
  contactSubtitle: "Телефон і адреса, за якими гості вас знайдуть. Соцмережі — за бажанням.",
  phonePlaceholder: "+420 555 010 404",
  phoneHint: "Підставлено з вашого акаунту. Змініть, якщо гості мають телефонувати на інший номер.",
  addressLine: "Адреса",
  addressLinePlaceholder: "Почніть вводити адресу",
  addressRequired: "Оберіть адресу з підказок, щоб гості відкрили її в картах.",
  city: "Місто",
  cityPlaceholder: "Praha",
  addressHint: "Оберіть адресу з підказок Google, щоб клієнти відкрили точну точку в картах.",
  addressMapsError: "Пошук адреси зараз недоступний. Введіть її вручну.",
  addressNoResults: "Немає адрес за цим запитом",
  addressClear: "Очистити адресу",
  addressPinned: "Точка збережена в Google Maps",
  addressChange: "Змінити",
  addressOpenMaps: "Відкрити в Google Maps",
  socialsTitle: "Соцмережі",
  socialsHint: "Необов’язково. Заповнені мережі з’являться в контактах на сайті.",
  socialsRequired: "Вкажіть нік Instagram.",
  instagram: "Instagram",
  threads: "Threads",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  telegram: "Telegram",
  x: "X",
  whatsapp: "WhatsApp",
  instagramPlaceholder: "нік без @",
  threadsPlaceholder: "нік без @",
  facebookPlaceholder: "назва сторінки або повне посилання",
  tiktokPlaceholder: "нік без @",
  youtubePlaceholder: "нік без @",
  pinterestPlaceholder: "нік без @",
  telegramPlaceholder: "нік без @",
  xPlaceholder: "нік без @",
  whatsappPlaceholder: "номер, напр. +420 555 010 404",
  hoursTitle: "Години роботи",
  hoursSubtitle: "Коли можна записатися. Позначте вихідний, якщо цього дня не працюєте.",
  closedDay: "Вихідний",
  opensAt: "Відкриття",
  closesAt: "Закриття",
  weekdays: ["Понеділок", "Вівторок", "Середа", "Четвер", "П’ятниця", "Субота", "Неділя"],
  publishTitle: "Опублікуйте сайт",
  publishSummaryHost: "Адреса",
  publishSummaryName: "Назва",
  publishSummaryServices: "Послуги",
  publishSummaryCity: "Місто",
  publishSummaryAddress: "Адреса студії",
  publishSummaryPhone: "Телефон",
  publish: "Опублікувати сайт",
  publishConsent:
    "Я відповідаю за все на цьому сайті, включно з фото, текстом і даними клієнтів. Я маю право використовувати кожне зображення. Bookslot лише надає програмне забезпечення.",
  publishFailed: "Не вдалося опублікувати. Спробуйте ще раз.",
  liveTitle: "Ваш сайт опубліковано",
  liveCopy:
    "Клієнтам ще рано кидати посилання. Сторінка поки чернетка — додайте фото для hero і кожної послуги та налаштуйте години.",
  liveCopyLink: "Копіювати",
  liveCopyLinkCopied: "Скопійовано",
  liveFinishHint: "Натисніть картку — відкриємо саме той екран і місце.",
  liveNextSteps: [
    { id: "hero", title: "Hero-фото", hint: "Перше зображення, яке бачать гості" },
    { id: "servicePhotos", title: "Фото кожної послуги", hint: "Відкриємо вашу послугу одразу на завантаженні фото" },
    { id: "hours", title: "Години роботи", hint: "Коли до вас можна записатися" },
  ],
  liveOpenSite: "Відкрити сайт",
  liveOpenAdmin: "Відкрити календар",
  livePayTitle: "Bookslot зараз безкоштовний",
  livePayBody:
    "Записи для клієнтів відкриті. Оплату ще не підключили — користуйтесь на повну. Попередимо заздалегідь, коли з’являться платежі.",
  livePayCta: "Детальніше про оплату",
  livePaySkip: "Налаштовуйте сайт в адмінці коли зручно.",
};

const ru: OnboardingCopy = {
  brandLabel: "Bookslot",
  registerTitle: "Сначала создадим вам аккаунт",
  registerSubtitle: "Потом настроим сайт.",
  registerReassure: "Не волнуйтесь — это не займёт много времени.",
  firstName: "Имя",
  lastName: "Фамилия",
  email: "Email",
  phone: "Телефон",
  phoneVerifySkip: "Пропустить",
  phoneVerifySkipHint: "Письма и уведомления в приложении всё равно будут.",
  password: "Пароль",
  registerSubmit: "Зарегистрироваться",
  loginLink: "Уже есть аккаунт? Войти",
  passwordTooShort: "Пароль должен быть не короче 8 символов.",
  passwordRequirementsTitle: "Требования к паролю",
  passwordReqMinLength: "Не менее 8 символов",
  passwordReqUppercase: "Одна заглавная буква",
  passwordReqDigit: "Одна цифра",
  passwordReqSpecial: "Один спецсимвол (!@#…)",
  passwordPolicyIncomplete: "Выполните все требования к паролю, чтобы продолжить.",
  passwordShow: "Показать пароль",
  passwordHide: "Скрыть пароль",
  phoneInvalid: "Укажите телефон из 8–15 цифр.",
  nameRequired: "Имя обязательно.",
  emailTaken: "Этот email уже используется. Попробуйте другой.",
  loginTaken: "Этот логин уже занят.",
  registerFailed: "Регистрация не удалась. Попробуйте ещё раз.",
  registerConsent: "Я соглашаюсь с {terms} и {privacy}.",
  registerConsentTerms: "Условиями использования",
  registerConsentPrivacy: "Политикой конфиденциальности",
  networkError: "Нет связи. Попробуйте ещё раз.",
  profileVerificationStepEmail: "Шаг 1 из 2: код на email",
  profileVerificationStepPhone: "Шаг 2 из 2: код на телефон",
  profileVerificationEmailOnly: "Подтвердите email",
  emailVerificationCodeSent: "Код отправлен на {email}. Введите его ниже.",
  phoneVerificationCodeSent: "Код отправлен на {phone}. Введите его ниже.",
  mfaCodeLabel: "Код подтверждения",
  mfaCodePlaceholder: "Введите код",
  mfaVerify: "Подтвердить",
  phoneVerificationSending: "Отправляем…",
  phoneVerificationVerifying: "Проверяем…",
  phoneVerificationResendInline: "Отправить снова",
  phoneVerificationResendInlineWait: "Отправить снова через {seconds} с",
  phoneInvalidFormat: "Неверный формат номера. Используйте международный формат, напр. +380501112233",
  phoneVerificationSendFailed: "Не удалось отправить код.",
  phoneVerificationVerifyFailed: "Не удалось подтвердить код.",
  phoneVerificationInvalidCode: "Похоже, код не подошёл. Проверьте SMS и попробуйте ещё раз.",
  phoneVerificationCodeExpired: "Код устарел. Нажмите «Отправить снова», чтобы получить новый.",
  phoneVerificationTooManyAttempts: "Слишком много попыток. Нажмите «Отправить снова» рядом с полем кода.",
  phoneVerificationPhoneTaken: "Этот номер уже используется. Попробуйте другой.",
  phoneVerificationAuthRequired: "Войдите в аккаунт, чтобы подтвердить номер телефона.",
  phoneVerificationChallengeExpired: "Код больше не действителен. Отправьте новый SMS-код.",
  phoneVerificationSendRateLimited: "Слишком много запросов на SMS. Попробуйте позже.",
  phoneUnchanged: "Новый номер телефона должен отличаться от текущего.",
  emailUnchanged: "Новый email должен отличаться от текущего.",
  invalidEmail: "Укажите корректный email-адрес.",
  emailVerificationSendFailed: "Не удалось отправить код — произошла техническая ошибка. Попробуйте позже.",
  emailVerificationInvalidCode: "Похоже, код не подошёл. Проверьте письмо и попробуйте ещё раз.",
  emailVerificationVerifyFailed: "Не удалось подтвердить код из email.",
  emailVerificationChallengeExpired: "Код больше не действителен. Отправьте новый код на email.",
  emailVerificationCodeExpired: "Код устарел. Нажмите «Отправить снова», чтобы получить новое письмо.",
  emailVerificationTooManyAttempts: "Слишком много попыток. Нажмите «Отправить снова» рядом с полем кода.",
  emailVerificationSendRateLimited: "Исчерпан лимит кодов за час. Попробуйте позже.",
  emailVerificationAuthRequired: "Войдите в аккаунт, чтобы подтвердить email.",
  progressLabel: "Прогресс онбординга",
  steps: ["Адрес", "Бренд", "Услуги", "Публикация"],
  hostTitle: "Выберите адрес сайта",
  hostHint: "Латинские буквы, цифры и дефис. 3–32 символа.",
  hostPlaceholder: "maria-nails",
  hostTransliterated: "Латиницей: {label}",
  currencyLabel: "Валюта услуг",
  currencyHint: "Будет по умолчанию у каждой новой услуги. На отдельной услуге можно выбрать другую.",
  serviceCurrency: "Валюта",
  previewTitle: "Так будет выглядеть ссылка",
  availabilityOk: "Этот адрес свободен.",
  availabilityInvalid: "Некорректный адрес.",
  availabilityReserved: "Это название зарезервировано.",
  availabilityTaken: "Этот адрес уже занят.",
  availabilityChecking: "Проверяем адрес…",
  availabilityFetchFailed: "Не удалось проверить адрес. Попробуйте ещё раз.",
  availabilityRetry: "Попробовать снова",
  brandTitle: "Название и короткий текст",
  displayName: "Название",
  tagline: "Слоган",
  about: "О вас",
  aboutHint: "Пишите несколькими абзацами. Жирный, списки и переносы строк будут на сайте.",
  aboutGuide:
    "Нормально писать живой текст, а не одну строку. Абзацы, жирный и короткий список — именно так описание выглядит на сайте.",
  aboutExampleLabel: "Пример",
  aboutExampleInsert: "Вставить этот текст",
  aboutExampleHtml: `<p>Тихая студия для тех, кому важно, как выглядят руки в обычный вторник, а не только в день записи.</p><p>Работаю с <strong>одной гостьей за раз</strong>. Без соседнего аппарата, без спешки на кутикуле и со временем, чтобы форма села как надо. Классический маникюр или гель, который должен выглядеть чисто и на десятый день.</p><p>Выбираете время онлайн — я подтверждаю слот, и час в студии принадлежит только вам.</p><h3>В студии</h3><ul><li>Маникюр и гель-лак, которые делаются руками, не конвейером</li><li>Формы под реальную жизнь — клавиатура, зал, дети</li><li>Стерильные инструменты на каждый визит</li><li>Запись за минуту, без звонков «а есть окошко?»</li></ul>`,
  visualTitle: "Как вас увидят гости",
  visualSubtitle:
    "На сайте три вещи: круглый логотип рядом с названием, большое фото сверху и цвет кнопки «Записаться». Всё можно добавить позже.",
  visualPreviewLabel: "Так это выглядит на сайте",
  bookPreview: "Записаться",
  logoLabel: "Логотип рядом с названием",
  logoHint: "Круглая картинка слева от названия студии на каждой странице. Если не добавить — гости увидят первую букву.",
  logoLimit:
    "Ограничения: только JPEG, PNG, WebP или GIF, до 20 МБ; короткая сторона — от 128 px.",
  logoFormatSuggested: "Рекомендуем: квадрат или почти квадрат, от 512×512 px.",
  logoChoose: "Добавить логотип",
  logoChange: "Изменить логотип",
  logoTooLarge: "Фото должно быть не больше 20 МБ.",
  logoWrongSize: "Короткая сторона фото должна быть не меньше 128 пикселей.",
  logoCropTitle: "Логотип",
  logoCropHint: "Зажмите и сдвиньте. Масштаб — ползунок или колесо.",
  logoCropApply: "Готово",
  logoCropZoom: "Масштаб",
  logoCropPreview: "Рядом с названием",
  logoCropReplace: "Другое фото",
  logoCropReset: "По центру",
  logoCropDragHint: "Зажмите и сдвиньте",
  logoCropCancel: "Отмена",
  heroLabel: "Обложка сверху сайта",
  heroHint: "Первое, что видит гость. Фото или короткое видео. Можно пропустить — сайт работает и без неё.",
  heroLimit:
    "Ограничения: фото до 20 МБ (JPEG, PNG, WebP, GIF); видео до 80 МБ (MP4, WebM, MOV). Крупнее не загрузится.",
  heroFormatHint:
    "Рекомендуем: альбомный кадр, соотношение 16∶9–16∶10, ориентировочно 1920×1080–2560×1440.",
  heroChoose: "Добавить обложку",
  heroChange: "Изменить обложку",
  heroTooLarge: "Файл слишком большой (фото 20 МБ, видео 80 МБ).",
  accent: "Цвет кнопки «Записаться»",
  accentHint: "Этот цвет на кнопке записи, ссылках и подсветке. Подберите под логотип.",
  customHex: "Свой цвет",
  next: "Далее",
  back: "Назад",
  comingSoon: "Следующие шаги появятся скоро.",
  saveFailed: "Не удалось сохранить. Попробуйте ещё раз.",
  servicesTitle: "Ваши услуги",
  servicesSubtitle: "Из этого списка гости выбирают запись. Добавьте хотя бы одну — остальное можно доделать позже в профиле студии.",
  servicesEmpty: "Добавьте первую услугу",
  addService: "Добавить услугу",
  removeService: "Удалить",
  serviceTitle: "Название",
  serviceTitlePlaceholder: "Маникюр с покрытием",
  servicePrice: "Цена",
  servicePriceHint: "Как в прайсе: 800 или 12,50.",
  servicePricePlaceholder: "800",
  serviceHours: "Часы",
  serviceMinutes: "Минуты",
  serviceDurationLabel: "Сколько длится",
  servicesRequired: "Добавьте хотя бы одну услугу с названием, ценой и длительностью.",
  contactTitle: "Контакты",
  contactSubtitle: "Телефон и адрес, по которым гости вас найдут. Соцсети — по желанию.",
  phonePlaceholder: "+420 555 010 404",
  phoneHint: "Подставлено из вашего аккаунта. Измените, если гости должны звонить на другой номер.",
  addressLine: "Адрес",
  addressLinePlaceholder: "Начните вводить адрес",
  addressRequired: "Выберите адрес из подсказок, чтобы гости открыли его в картах.",
  city: "Город",
  cityPlaceholder: "Praha",
  addressHint: "Выберите адрес из подсказок Google, чтобы клиенты открыли точную точку в картах.",
  addressMapsError: "Поиск адреса сейчас недоступен. Введите его вручную.",
  addressNoResults: "Нет адресов по этому запросу",
  addressClear: "Очистить адрес",
  addressPinned: "Точка сохранена в Google Maps",
  addressChange: "Изменить",
  addressOpenMaps: "Открыть в Google Maps",
  socialsTitle: "Соцсети",
  socialsHint: "Необязательно. Заполненные сети появятся в контактах на сайте.",
  socialsRequired: "Укажите ник Instagram.",
  instagram: "Instagram",
  threads: "Threads",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  telegram: "Telegram",
  x: "X",
  whatsapp: "WhatsApp",
  instagramPlaceholder: "ник без @",
  threadsPlaceholder: "ник без @",
  facebookPlaceholder: "название страницы или полная ссылка",
  tiktokPlaceholder: "ник без @",
  youtubePlaceholder: "ник без @",
  pinterestPlaceholder: "ник без @",
  telegramPlaceholder: "ник без @",
  xPlaceholder: "ник без @",
  whatsappPlaceholder: "номер, напр. +420 555 010 404",
  hoursTitle: "Часы работы",
  hoursSubtitle: "Когда можно записаться. Отметьте выходной, если в этот день не работаете.",
  closedDay: "Выходной",
  opensAt: "Открытие",
  closesAt: "Закрытие",
  weekdays: ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"],
  publishTitle: "Опубликуйте сайт",
  publishSummaryHost: "Адрес",
  publishSummaryName: "Название",
  publishSummaryServices: "Услуги",
  publishSummaryCity: "Город",
  publishSummaryAddress: "Адрес студии",
  publishSummaryPhone: "Телефон",
  publish: "Опубликовать сайт",
  publishConsent:
    "Я отвечаю за всё на этом сайте, включая фото, текст и данные клиентов. У меня есть право использовать каждое изображение. Bookslot только предоставляет программное обеспечение.",
  publishFailed: "Не удалось опубликовать. Попробуйте ещё раз.",
  liveTitle: "Ваш сайт опубликован",
  liveCopy:
    "Клиентам ещё рано кидать ссылку. Страница пока черновик — добавьте фото для hero и каждой услуги и настройте часы.",
  liveCopyLink: "Копировать",
  liveCopyLinkCopied: "Скопировано",
  liveFinishHint: "Нажмите карточку — откроем нужный экран и место.",
  liveNextSteps: [
    { id: "hero", title: "Hero-фото", hint: "Первое изображение, которое видят гости" },
    { id: "servicePhotos", title: "Фото каждой услуги", hint: "Откроем услугу сразу на загрузке фото" },
    { id: "hours", title: "Часы работы", hint: "Когда к вам можно записаться" },
  ],
  liveOpenSite: "Открыть сайт",
  liveOpenAdmin: "Открыть календарь",
  livePayTitle: "Bookslot сейчас бесплатный",
  livePayBody:
    "Записи для клиентов открыты. Оплату ещё не подключили — пользуйтесь на полную. Заранее сообщим, когда появятся платежи.",
  livePayCta: "Подробнее об оплате",
  livePaySkip: "Настраивайте сайт в админке, когда удобно.",
};

const de: OnboardingCopy = {
  ...en,
  publishConsent:
    "Ich bin für alles auf dieser Website verantwortlich, einschließlich Fotos, Texte und Kundeninformationen. Ich darf jedes Bild verwenden. Bookslot stellt nur die Software bereit.",
  registerConsent: "Ich stimme den {terms} und der {privacy} zu.",
  registerConsentTerms: "Nutzungsbedingungen",
  registerConsentPrivacy: "Datenschutzerklärung",
  phoneVerifySkip: "Überspringen",
  phoneVerifySkipHint: "E-Mail und Push funktionieren trotzdem.",
};

const fr: OnboardingCopy = {
  ...en,
  publishConsent:
    "Je suis responsable de tout ce qui figure sur ce site, y compris les photos, les textes et les informations clients. J’ai le droit d’utiliser chaque image. Bookslot fournit uniquement le logiciel.",
  registerConsent: "J’accepte les {terms} et la {privacy}.",
  registerConsentTerms: "conditions d’utilisation",
  registerConsentPrivacy: "politique de confidentialité",
  phoneVerifySkip: "Passer",
  phoneVerifySkipHint: "L’e-mail et les notifications restent.",
};

const cs: OnboardingCopy = {
  brandLabel: "Bookslot",
  registerTitle: "Nejdřív si vytvoříme účet",
  registerSubtitle: "Pak nastavíme web.",
  registerReassure: "Nebojte se — nezabere to moc času.",
  firstName: "Jméno",
  lastName: "Příjmení",
  email: "E-mail",
  phone: "Telefon",
  phoneVerifySkip: "Přeskočit",
  phoneVerifySkipHint: "E-mail a oznámení v aplikaci zůstanou.",
  password: "Heslo",
  registerSubmit: "Vytvořit účet",
  loginLink: "Už máte účet? Přihlásit se",
  passwordTooShort: "Heslo musí mít aspoň 8 znaků.",
  passwordRequirementsTitle: "Požadavky na heslo",
  passwordReqMinLength: "Alespoň 8 znaků",
  passwordReqUppercase: "Jedno velké písmeno",
  passwordReqDigit: "Jedna číslice",
  passwordReqSpecial: "Jeden speciální znak (!@#…)",
  passwordPolicyIncomplete: "Splňte všechny požadavky na heslo, abyste mohli pokračovat.",
  passwordShow: "Zobrazit heslo",
  passwordHide: "Skrýt heslo",
  phoneInvalid: "Zadejte telefon s 8–15 číslicemi.",
  nameRequired: "Jméno je povinné.",
  emailTaken: "Tento e-mail se už používá. Zkuste jiný.",
  loginTaken: "Tento login je už obsazený.",
  registerFailed: "Registrace se nepovedla. Zkuste to znovu.",
  registerConsent: "Souhlasím s {terms} a {privacy}.",
  registerConsentTerms: "podmínkami použití",
  registerConsentPrivacy: "zásadami ochrany soukromí",
  networkError: "Žádné spojení. Zkuste to znovu.",
  profileVerificationStepEmail: "Krok 1 ze 2: kód na e-mail",
  profileVerificationStepPhone: "Krok 2 ze 2: kód na telefon",
  profileVerificationEmailOnly: "Potvrďte e-mail",
  emailVerificationCodeSent: "Kód je odeslaný na {email}. Zadejte ho níže.",
  phoneVerificationCodeSent: "Kód je odeslaný na {phone}. Zadejte ho níže.",
  mfaCodeLabel: "Ověřovací kód",
  mfaCodePlaceholder: "Zadejte kód",
  mfaVerify: "Ověřit",
  phoneVerificationSending: "Odesílám…",
  phoneVerificationVerifying: "Ověřuji…",
  phoneVerificationResendInline: "Poslat znovu",
  phoneVerificationResendInlineWait: "Poslat znovu za {seconds} s",
  phoneInvalidFormat: "Neplatný formát čísla. Použijte mezinárodní formát, např. +420777123456",
  phoneVerificationSendFailed: "Kód se nepodařilo odeslat.",
  phoneVerificationVerifyFailed: "Kód se nepodařilo ověřit.",
  phoneVerificationInvalidCode: "Kód nesedí. Zkontrolujte SMS a zkuste to znovu.",
  phoneVerificationCodeExpired: "Kód vypršel. Klepněte na Poslat znovu pro nový.",
  phoneVerificationTooManyAttempts: "Příliš mnoho pokusů. Klepněte na Poslat znovu vedle pole s kódem.",
  phoneVerificationPhoneTaken: "Toto číslo se už používá. Zkuste jiné.",
  phoneVerificationAuthRequired: "Přihlaste se, abyste ověřili telefon.",
  phoneVerificationChallengeExpired: "Kód už neplatí. Pošlete nový SMS kód.",
  phoneVerificationSendRateLimited: "Příliš mnoho SMS požadavků. Zkuste to později.",
  phoneUnchanged: "Nové telefonní číslo se musí lišit od stávajícího.",
  emailUnchanged: "Nový e-mail se musí lišit od stávajícího.",
  invalidEmail: "Zadejte platný e-mail.",
  emailVerificationSendFailed: "Kód se nepodařilo odeslat — technická chyba. Zkuste to později.",
  emailVerificationInvalidCode: "Kód nesedí. Zkontrolujte e-mail a zkuste to znovu.",
  emailVerificationVerifyFailed: "E-mailový kód se nepodařilo ověřit.",
  emailVerificationChallengeExpired: "Kód už neplatí. Pošlete nový kód na e-mail.",
  emailVerificationCodeExpired: "Kód vypršel. Klepněte na Poslat znovu pro nový e-mail.",
  emailVerificationTooManyAttempts: "Příliš mnoho pokusů. Klepněte na Poslat znovu vedle pole s kódem.",
  emailVerificationSendRateLimited: "Hodinový limit kódů je vyčerpaný. Zkuste to později.",
  emailVerificationAuthRequired: "Přihlaste se, abyste ověřili e-mail.",
  progressLabel: "Postup průvodce",
  steps: ["Adresa", "Značka", "Služby", "Publikace"],
  hostTitle: "Vyberte adresu webu",
  hostHint: "Latinská písmena, číslice a pomlčka. 3–32 znaků.",
  hostPlaceholder: "maria-nails",
  hostTransliterated: "Latinkou: {label}",
  currencyLabel: "Měna služeb",
  currencyHint: "Výchozí u každé nové služby. U jedné služby můžete zvolit jinou.",
  serviceCurrency: "Měna",
  previewTitle: "Odkaz bude vypadat takto",
  availabilityOk: "Tato adresa je volná.",
  availabilityInvalid: "Tato adresa není platná.",
  availabilityReserved: "Tento název je rezervovaný.",
  availabilityTaken: "Tato adresa je už obsazená.",
  availabilityChecking: "Kontroluji adresu…",
  availabilityFetchFailed: "Adresu se nepodařilo ověřit. Zkuste to znovu.",
  availabilityRetry: "Zkusit znovu",
  brandTitle: "Název a krátký text",
  displayName: "Zobrazovaný název",
  tagline: "Slogan",
  about: "O vás",
  aboutHint: "Pište v odstavcích. Tučné, seznamy a zalomení řádků se na webu ukážou.",
  aboutGuide:
    "Normální je živý text, ne jeden řádek. Odstavce, tučné a krátký seznam — přesně tak popis vypadá na webu.",
  aboutExampleLabel: "Příklad",
  aboutExampleInsert: "Vložit tento text",
  aboutExampleHtml: `<p>Klidné studio pro lidi, kterým záleží, jak vypadají ruce v obyčejné úterý — nejen v den rezervace.</p><p>Pracuji <strong>s jedním hostem naráz</strong>. Bez vedlejšího aparátu, bez spěchu na kůžičce a s časem, aby tvar seděl. Klasická manikúra nebo gel, který má vypadat čistě i desátý den.</p><p>Čas si vyberete online — potvrdím slot a hodina ve studiu patří jen vám.</p><h3>Ve studiu</h3><ul><li>Manikúra a gel lak, který se dělá rukama, ne pásovou výrobou</li><li>Tvary do reálného života — klávesnice, posilovna, děti</li><li>Sterilní nástroje na každou návštěvu</li><li>Rezervace za minutu, bez telefonátů „máte okénko?“</li></ul>`,
  visualTitle: "Jak vás uvidí hosté",
  visualSubtitle:
    "Na webu jsou tři věci: kulaté logo vedle názvu, velká fotka nahoře a barva tlačítka Rezervovat. Cokoli můžete doplnit později.",
  visualPreviewLabel: "Tak to vypadá na webu",
  bookPreview: "Rezervovat",
  logoLabel: "Logo vedle názvu",
  logoHint: "Kulatý obrázek vlevo od názvu studia na každé stránce. Když ho nepřidáte, hosté uvidí první písmeno.",
  logoLimit:
    "Omezení: jen JPEG, PNG, WebP nebo GIF, do 20 MB; kratší strana aspoň 128 px.",
  logoFormatSuggested: "Doporučeno: čtverec nebo skoro čtverec, od 512×512 px.",
  logoChoose: "Přidat logo",
  logoChange: "Změnit logo",
  logoTooLarge: "Fotka musí mít nanejvýš 20 MB.",
  logoWrongSize: "Kratší strana fotky musí mít aspoň 128 pixelů.",
  logoCropTitle: "Logo",
  logoCropHint: "Přidržte a posuňte. Měřítko — posuvník nebo kolečko.",
  logoCropApply: "Hotovo",
  logoCropZoom: "Měřítko",
  logoCropPreview: "Vedle názvu",
  logoCropReplace: "Jiná fotka",
  logoCropReset: "Na střed",
  logoCropDragHint: "Přidržte a posuňte",
  logoCropCancel: "Zrušit",
  heroLabel: "Úvodní fotka nahoře webu",
  heroHint: "První, co host uvidí. Fotka nebo krátké video. Můžete přeskočit — web funguje i bez ní.",
  heroLimit:
    "Omezení: fotky do 20 MB (JPEG, PNG, WebP, GIF); video do 80 MB (MP4, WebM, MOV). Větší se nenačte.",
  heroFormatHint:
    "Doporučeno: na šířku, poměr 16∶9–16∶10, zhruba 1920×1080–2560×1440.",
  heroChoose: "Přidat úvodní fotku",
  heroChange: "Změnit úvodní fotku",
  heroTooLarge: "Soubor je moc velký (fotky 20 MB, video 80 MB).",
  accent: "Barva tlačítka Rezervovat",
  accentHint: "Tahle barva je na tlačítku rezervace, odkazech a zvýraznění. Sladíte ji s logem.",
  customHex: "Vlastní barva",
  next: "Další",
  back: "Zpět",
  comingSoon: "Další kroky se objeví brzy.",
  saveFailed: "Uložení se nepovedlo. Zkuste to znovu.",
  servicesTitle: "Vaše služby",
  servicesSubtitle: "Z tohoto seznamu si hosté vybírají rezervaci. Přidejte aspoň jednu — zbytek doplníte později v profilu studia.",
  servicesEmpty: "Přidejte první službu",
  addService: "Přidat službu",
  removeService: "Odebrat",
  serviceTitle: "Název",
  serviceTitlePlaceholder: "Manikúra s gel lakem",
  servicePrice: "Cena",
  servicePriceHint: "Jak v ceníku: 800 nebo 12,50.",
  servicePricePlaceholder: "800",
  serviceHours: "Hodiny",
  serviceMinutes: "Minuty",
  serviceDurationLabel: "Jak dlouho to trvá",
  servicesRequired: "Přidejte aspoň jednu službu s názvem, cenou a délkou.",
  contactTitle: "Kontakty",
  contactSubtitle: "Telefon a adresa, podle kterých vás hosté najdou. Sítě jsou volitelné.",
  phonePlaceholder: "+420 555 010 404",
  phoneHint: "Předvyplněno z účtu. Změňte, pokud mají hosté volat na jiné číslo.",
  addressLine: "Adresa",
  addressLinePlaceholder: "Začněte psát adresu",
  addressRequired: "Vyberte adresu z nápověd, aby ji hosté otevřeli v mapách.",
  city: "Město",
  cityPlaceholder: "Praha",
  addressHint: "Vyberte adresu z návrhů Google, aby klienti otevřeli přesný bod v mapách.",
  addressMapsError: "Hledání adresy teď není dostupné. Zadejte ji ručně.",
  addressNoResults: "Žádné adresy k tomuto dotazu",
  addressClear: "Vymazat adresu",
  addressPinned: "Bod je uložený v Google Maps",
  addressChange: "Změnit",
  addressOpenMaps: "Otevřít v Google Maps",
  socialsTitle: "Sociální sítě",
  socialsHint: "Nepovinné. Vyplněné sítě se objeví v kontaktech na webu.",
  socialsRequired: "Zadejte Instagram.",
  instagram: "Instagram",
  threads: "Threads",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  telegram: "Telegram",
  x: "X",
  whatsapp: "WhatsApp",
  instagramPlaceholder: "přezdívka bez @",
  threadsPlaceholder: "přezdívka bez @",
  facebookPlaceholder: "název stránky nebo celý odkaz",
  tiktokPlaceholder: "přezdívka bez @",
  youtubePlaceholder: "přezdívka bez @",
  pinterestPlaceholder: "přezdívka bez @",
  telegramPlaceholder: "přezdívka bez @",
  xPlaceholder: "přezdívka bez @",
  whatsappPlaceholder: "číslo, např. +420 555 010 404",
  hoursTitle: "Otevírací doba",
  hoursSubtitle: "Kdy se dá rezervovat. Den označte jako zavřeno, pokud nepracujete.",
  closedDay: "Zavřeno",
  opensAt: "Otevírá",
  closesAt: "Zavírá",
  weekdays: ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"],
  publishTitle: "Publikujte web",
  publishSummaryHost: "Adresa",
  publishSummaryName: "Název",
  publishSummaryServices: "Služby",
  publishSummaryCity: "Město",
  publishSummaryAddress: "Adresa studia",
  publishSummaryPhone: "Telefon",
  publish: "Publikovat web",
  publishConsent:
    "Jsem odpovědný/á za všechno na tomto webu, včetně fotek, textu a údajů o klientech. Mám právo používat každý obrázek. Bookslot pouze poskytuje software.",
  publishFailed: "Publikování se nepovedlo. Zkuste to znovu.",
  liveTitle: "Váš web je publikovaný",
  liveCopy:
    "Klientům odkaz ještě neposílejte. Stránka je zatím koncept — přidejte úvodní fotku, fotku ke každé službě a nastavte hodiny.",
  liveCopyLink: "Kopírovat",
  liveCopyLinkCopied: "Zkopírováno",
  liveFinishHint: "Klepněte na kartu — otevřeme správnou obrazovku a místo.",
  liveNextSteps: [
    { id: "hero", title: "Úvodní fotka", hint: "První obrázek, který hosté uvidí" },
    { id: "servicePhotos", title: "Fotka ke každé službě", hint: "Otevřeme službu rovnou u nahrání fotky" },
    { id: "hours", title: "Otevírací doba", hint: "Kdy k vám lze rezervovat" },
  ],
  liveOpenSite: "Otevřít web",
  liveOpenAdmin: "Otevřít kalendář",
  livePayTitle: "Bookslot je zatím zdarma",
  livePayBody:
    "Rezervace pro hosty běží. Platby ještě nejsou zapnuté — používejte web naplno. Předem dáme vědět, až se objeví účtování.",
  livePayCta: "Víc o platbách",
  livePaySkip: "Web si v adminu doladíte, až se vám to bude hodit.",
};

const es: OnboardingCopy = {
  ...en,
  publishConsent:
    "Soy responsable de todo en este sitio, incluidas las fotos, el texto y la información de los clientes. Tengo derecho a usar cada imagen. Bookslot solo proporciona el software.",
  registerConsent: "Acepto los {terms} y la {privacy}.",
  registerConsentTerms: "Términos",
  registerConsentPrivacy: "Política de privacidad",
};

const ptBR: OnboardingCopy = {
  ...en,
  publishConsent:
    "Sou responsável por tudo neste site, incluindo fotos, texto e informações de clientes. Tenho o direito de usar cada imagem. O Bookslot apenas fornece o software.",
  registerConsent: "Aceito os {terms} e a {privacy}.",
  registerConsentTerms: "Termos",
  registerConsentPrivacy: "Política de privacidade",
};

const pl: OnboardingCopy = {
  brandLabel: "Bookslot",
  registerTitle: "Najpierw założymy konto",
  registerSubtitle: "Potem ustawimy stronę.",
  registerReassure: "Spokojnie — to nie zajmie dużo czasu.",
  firstName: "Imię",
  lastName: "Nazwisko",
  email: "E-mail",
  phone: "Telefon",
  phoneVerifySkip: "Pomiń",
  phoneVerifySkipHint: "E-mail i powiadomienia w aplikacji zostaną.",
  password: "Hasło",
  registerSubmit: "Utwórz konto",
  loginLink: "Masz już konto? Zaloguj się",
  passwordTooShort: "Hasło musi mieć co najmniej 8 znaków.",
  passwordRequirementsTitle: "Wymagania hasła",
  passwordReqMinLength: "Co najmniej 8 znaków",
  passwordReqUppercase: "Jedna wielka litera",
  passwordReqDigit: "Jedna cyfra",
  passwordReqSpecial: "Jeden znak specjalny (!@#…)",
  passwordPolicyIncomplete: "Spełnij wszystkie wymagania hasła, żeby kontynuować.",
  passwordShow: "Pokaż hasło",
  passwordHide: "Ukryj hasło",
  phoneInvalid: "Podaj telefon z 8–15 cyframi.",
  nameRequired: "Imię jest wymagane.",
  emailTaken: "Ten e-mail jest już używany. Spróbuj innego.",
  loginTaken: "Ten login jest już zajęty.",
  registerFailed: "Rejestracja się nie udała. Spróbuj ponownie.",
  registerConsent: "Zgadzam się na {terms} i {privacy}.",
  registerConsentTerms: "Regulamin",
  registerConsentPrivacy: "Politykę prywatności",
  networkError: "Brak połączenia. Spróbuj ponownie.",
  profileVerificationStepEmail: "Krok 1 z 2: kod na e-mail",
  profileVerificationStepPhone: "Krok 2 z 2: kod na telefon",
  profileVerificationEmailOnly: "Potwierdź e-mail",
  emailVerificationCodeSent: "Kod wysłany na {email}. Wpisz go poniżej.",
  phoneVerificationCodeSent: "Kod wysłany na {phone}. Wpisz go poniżej.",
  mfaCodeLabel: "Kod weryfikacyjny",
  mfaCodePlaceholder: "Wpisz kod",
  mfaVerify: "Potwierdź",
  phoneVerificationSending: "Wysyłamy…",
  phoneVerificationVerifying: "Sprawdzamy…",
  phoneVerificationResendInline: "Wyślij ponownie",
  phoneVerificationResendInlineWait: "Wyślij ponownie za {seconds} s",
  phoneInvalidFormat: "Niepoprawny format numeru. Użyj formatu międzynarodowego, np. +420777123456",
  phoneVerificationSendFailed: "Nie udało się wysłać kodu.",
  phoneVerificationVerifyFailed: "Nie udało się potwierdzić kodu.",
  phoneVerificationInvalidCode: "Kod nie pasuje. Sprawdź SMS i spróbuj ponownie.",
  phoneVerificationCodeExpired: "Kod wygasł. Kliknij Wyślij ponownie, żeby dostać nowy.",
  phoneVerificationTooManyAttempts: "Za dużo prób. Kliknij Wyślij ponownie obok pola kodu.",
  phoneVerificationPhoneTaken: "Ten numer jest już używany. Spróbuj innego.",
  phoneVerificationAuthRequired: "Zaloguj się, żeby potwierdzić numer telefonu.",
  phoneVerificationChallengeExpired: "Kod już nie działa. Wyślij nowy kod SMS.",
  phoneVerificationSendRateLimited: "Za dużo próśb o SMS. Spróbuj później.",
  phoneUnchanged: "Nowy numer telefonu musi się różnić od obecnego.",
  emailUnchanged: "Nowy e-mail musi się różnić od obecnego.",
  invalidEmail: "Podaj poprawny adres e-mail.",
  emailVerificationSendFailed: "Nie udało się wysłać kodu — błąd techniczny. Spróbuj później.",
  emailVerificationInvalidCode: "Kod nie pasuje. Sprawdź e-mail i spróbuj ponownie.",
  emailVerificationVerifyFailed: "Nie udało się potwierdzić kodu z e-maila.",
  emailVerificationChallengeExpired: "Kod już nie działa. Wyślij nowy kod na e-mail.",
  emailVerificationCodeExpired: "Kod wygasł. Kliknij Wyślij ponownie, żeby dostać nowy e-mail.",
  emailVerificationTooManyAttempts: "Za dużo prób. Kliknij Wyślij ponownie obok pola kodu.",
  emailVerificationSendRateLimited: "Limit kodów na godzinę wyczerpany. Spróbuj później.",
  emailVerificationAuthRequired: "Zaloguj się, żeby potwierdzić e-mail.",
  progressLabel: "Postęp onboardingu",
  steps: ["Adres", "Marka", "Usługi", "Publikacja"],
  hostTitle: "Wybierz adres strony",
  hostHint: "Litery łacińskie, cyfry i myślnik. 3–32 znaki.",
  hostPlaceholder: "maria-nails",
  hostTransliterated: "Łacinką: {label}",
  currencyLabel: "Waluta usług",
  currencyHint: "Domyślna dla każdej nowej usługi. Na pojedynczej usłudze możesz wybrać inną.",
  serviceCurrency: "Waluta",
  previewTitle: "Link będzie wyglądał tak",
  availabilityOk: "Ten adres jest wolny.",
  availabilityInvalid: "Ten adres jest niepoprawny.",
  availabilityReserved: "Ta nazwa jest zarezerwowana.",
  availabilityTaken: "Ten adres jest już zajęty.",
  availabilityChecking: "Sprawdzam adres…",
  availabilityFetchFailed: "Nie udało się sprawdzić adresu. Spróbuj ponownie.",
  availabilityRetry: "Spróbuj ponownie",
  brandTitle: "Nazwa i krótki tekst",
  displayName: "Nazwa wyświetlana",
  tagline: "Slogan",
  about: "O was",
  aboutHint: "Pisz w akapitach. Pogrubienie, listy i łamanie wierszy widać na stronie.",
  aboutGuide:
    "Normalny jest żywy tekst, nie jedna linijka. Akapity, pogrubienie i krótka lista — tak opis wygląda na stronie.",
  aboutExampleLabel: "Przykład",
  aboutExampleInsert: "Wstaw ten tekst",
  aboutExampleHtml: `<p>Spokojne studio dla osób, którym zależy, jak wyglądają dłonie w zwykły wtorek — nie tylko w dniu wizyty.</p><p>Pracuję <strong>z jedną osobą naraz</strong>. Bez sąsiedniego aparatu, bez pośpiechu przy skórkach i z czasem, żeby kształt siedział. Klasyczny manicure albo żel, który ma wyglądać czysto i dziesiątego dnia.</p><p>Termin wybierasz online — potwierdzam slot, a godzina w studiu należy tylko do Ciebie.</p><h3>W studiu</h3><ul><li>Manicure i żel lakier robiony ręcznie, nie taśmowo</li><li>Kształty do prawdziwego życia — klawiatura, siłownia, dzieci</li><li>Sterylne narzędzia na każdą wizytę</li><li>Rezerwacja w minutę, bez telefonów „czy jest okienko?”</li></ul>`,
  visualTitle: "Jak zobaczą Cię goście",
  visualSubtitle:
    "Na stronie są trzy rzeczy: okrągłe logo obok nazwy, duże zdjęcie u góry i kolor przycisku Zarezerwuj. Resztę można dodać później.",
  visualPreviewLabel: "Tak to wygląda na stronie",
  bookPreview: "Zarezerwuj",
  logoLabel: "Logo obok nazwy",
  logoHint: "Okrągły obrazek po lewej od nazwy studia na każdej stronie. Jeśli nie dodasz — goście zobaczą pierwszą literę.",
  logoLimit:
    "Limity: tylko JPEG, PNG, WebP lub GIF, do 20 MB; krótszy bok od 128 px.",
  logoFormatSuggested: "Zalecane: kwadrat lub prawie kwadrat, od 512×512 px.",
  logoChoose: "Dodaj logo",
  logoChange: "Zmień logo",
  logoTooLarge: "Zdjęcie może mieć maksymalnie 20 MB.",
  logoWrongSize: "Krótszy bok zdjęcia musi mieć co najmniej 128 pikseli.",
  logoCropTitle: "Logo",
  logoCropHint: "Przytrzymaj i przesuń. Skala — suwak albo kółko.",
  logoCropApply: "Gotowe",
  logoCropZoom: "Skala",
  logoCropPreview: "Obok nazwy",
  logoCropReplace: "Inne zdjęcie",
  logoCropReset: "Na środek",
  logoCropDragHint: "Przytrzymaj i przesuń",
  logoCropCancel: "Anuluj",
  heroLabel: "Okładka na górze strony",
  heroHint: "Pierwsze, co widzi gość. Zdjęcie albo krótki film. Można pominąć — strona działa i bez tego.",
  heroLimit:
    "Limity: zdjęcia do 20 MB (JPEG, PNG, WebP, GIF); wideo do 80 MB (MP4, WebM, MOV). Większe się nie wgra.",
  heroFormatHint:
    "Zalecane: kadr poziomy, proporcje 16∶9–16∶10, około 1920×1080–2560×1440.",
  heroChoose: "Dodaj okładkę",
  heroChange: "Zmień okładkę",
  heroTooLarge: "Plik jest za duży (zdjęcia 20 MB, wideo 80 MB).",
  accent: "Kolor przycisku Zarezerwuj",
  accentHint: "Ten kolor jest na przycisku rezerwacji, linkach i podświetleniu. Dopasuj do logo.",
  customHex: "Własny kolor",
  next: "Dalej",
  back: "Wstecz",
  comingSoon: "Kolejne kroki pojawią się wkrótce.",
  saveFailed: "Nie udało się zapisać. Spróbuj ponownie.",
  servicesTitle: "Twoje usługi",
  servicesSubtitle: "Z tej listy goście wybierają rezerwację. Dodaj przynajmniej jedną — resztę uzupełnisz później w profilu studia.",
  servicesEmpty: "Dodaj pierwszą usługę",
  addService: "Dodaj usługę",
  removeService: "Usuń",
  serviceTitle: "Nazwa",
  serviceTitlePlaceholder: "Manicure z żel lakierem",
  servicePrice: "Cena",
  servicePriceHint: "Jak w cenniku: 800 albo 12,50.",
  servicePricePlaceholder: "800",
  serviceHours: "Godziny",
  serviceMinutes: "Minuty",
  serviceDurationLabel: "Ile trwa",
  servicesRequired: "Dodaj przynajmniej jedną usługę z nazwą, ceną i czasem trwania.",
  contactTitle: "Kontakty",
  contactSubtitle: "Telefon i adres, po których goście Cię znajdą. Sieci są opcjonalne.",
  phonePlaceholder: "+420 555 010 404",
  phoneHint: "Wypełnione z konta. Zmień, jeśli goście mają dzwonić na inny numer.",
  addressLine: "Adres",
  addressLinePlaceholder: "Zacznij wpisywać adres",
  addressRequired: "Wybierz adres z podpowiedzi, żeby goście otworzyli go w mapach.",
  city: "Miasto",
  cityPlaceholder: "Praha",
  addressHint: "Wybierz adres z podpowiedzi Google, żeby klienci otworzyli dokładny punkt w mapach.",
  addressMapsError: "Wyszukiwanie adresu jest teraz niedostępne. Wpisz go ręcznie.",
  addressNoResults: "Brak adresów dla tego zapytania",
  addressClear: "Wyczyść adres",
  addressPinned: "Punkt zapisany w Google Maps",
  addressChange: "Zmień",
  addressOpenMaps: "Otwórz w Google Maps",
  socialsTitle: "Sieci społecznościowe",
  socialsHint: "Opcjonalnie. Wypełnione sieci pojawią się w kontaktach na stronie.",
  socialsRequired: "Podaj Instagram.",
  instagram: "Instagram",
  threads: "Threads",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  telegram: "Telegram",
  x: "X",
  whatsapp: "WhatsApp",
  instagramPlaceholder: "nick bez @",
  threadsPlaceholder: "nick bez @",
  facebookPlaceholder: "nazwa strony albo pełny link",
  tiktokPlaceholder: "nick bez @",
  youtubePlaceholder: "nick bez @",
  pinterestPlaceholder: "nick bez @",
  telegramPlaceholder: "nick bez @",
  xPlaceholder: "nick bez @",
  whatsappPlaceholder: "numer, np. +420 555 010 404",
  hoursTitle: "Godziny otwarcia",
  hoursSubtitle: "Kiedy można rezerwować. Zaznacz dzień jako zamknięty, jeśli wtedy nie pracujesz.",
  closedDay: "Zamknięte",
  opensAt: "Otwarcie",
  closesAt: "Zamknięcie",
  weekdays: ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota", "Niedziela"],
  publishTitle: "Opublikuj stronę",
  publishSummaryHost: "Adres",
  publishSummaryName: "Nazwa",
  publishSummaryServices: "Usługi",
  publishSummaryCity: "Miasto",
  publishSummaryAddress: "Adres studia",
  publishSummaryPhone: "Telefon",
  publish: "Opublikuj stronę",
  publishConsent:
    "Odpowiadam za wszystko na tej stronie, w tym zdjęcia, tekst i dane klientów. Mam prawo używać każdego obrazu. Bookslot jedynie dostarcza oprogramowanie.",
  publishFailed: "Nie udało się opublikować. Spróbuj ponownie.",
  liveTitle: "Twoja strona jest opublikowana",
  liveCopy:
    "Klientom jeszcze nie wysyłaj linku. Strona to na razie szkic — dodaj zdjęcie hero, zdjęcie każdej usługi i ustaw godziny.",
  liveCopyLink: "Kopiuj",
  liveCopyLinkCopied: "Skopiowano",
  liveFinishHint: "Kliknij kartę — otworzymy właściwy ekran i miejsce.",
  liveNextSteps: [
    { id: "hero", title: "Zdjęcie hero", hint: "Pierwszy obrazek, który widzą goście" },
    { id: "servicePhotos", title: "Zdjęcie każdej usługi", hint: "Otworzymy usługę od razu przy wgrywaniu zdjęcia" },
    { id: "hours", title: "Godziny otwarcia", hint: "Kiedy można się umówić" },
  ],
  liveOpenSite: "Otwórz stronę",
  liveOpenAdmin: "Otwórz kalendarz",
  livePayTitle: "Bookslot jest na razie darmowy",
  livePayBody:
    "Rezerwacje gości są otwarte. Płatności jeszcze nie włączyliśmy — korzystaj ile chcesz. Dam znać z wyprzedzeniem, gdy pojawią się opłaty.",
  livePayCta: "Więcej o płatnościach",
  livePaySkip: "Stronę dopracujesz w panelu, kiedy będzie wygodnie.",
};

const byLocale: Record<AppLocale, OnboardingCopy> = {
  en,
  uk,
  ru,
  de,
  fr,
  es,
  "pt-BR": ptBR,
  cs,
  pl,
};

export function onboardingStrings(locale: AppLocale): OnboardingCopy {
  return byLocale[locale] ?? en;
}
