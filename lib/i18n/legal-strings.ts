import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { detectPreferredLocale } from "./detectPreferredLocale";
import type { AppLocale } from "./locales";

export const LEGAL_EFFECTIVE_DATE = "2026-12-09";

const IMPRINT_NAME = "Denys Panasiuk · Bookslot · support@bookslot.online";
const IMPRINT_ADDRESS = "Contact address: available on request at support@bookslot.online";

export type LegalCopy = {
  privacyTitle: string;
  termsTitle: string;
  refundTitle: string;
  cookiesTitle: string;
  licensesTitle: string;
  imprintName: string;
  imprintAddress: string;
  effectiveDate: string;
  effectiveDateLabel: string;
  backHome: string;
  legalNavLabel: string;
  privacyBody: readonly string[];
  termsBody: readonly string[];
  refundBody: readonly string[];
  cookiesBody: readonly string[];
  licensesBody: readonly string[];
  cookieBannerTitle: string;
  cookieBannerBody: string;
  cookieNecessaryOnly: string;
  cookieAcceptOptional: string;
  cookieCustomize: string;
  cookieSaveChoices: string;
  cookiePolicyLink: string;
  cookieMapsLabel: string;
  cookieAnalyticsLabel: string;
  cookieAdsLabel: string;
  cookieNotUsed: string;
  cookieNecessaryLabel: string;
  cookieNecessaryAlways: string;
  mapsDisabledHint: string;
  cookieChangeChoices: string;
  deleteRequestTitle: string;
  deleteRequestIntro: string;
  deleteRequestHostLabel: string;
  deleteRequestPhone: string;
  deleteRequestName: string;
  deleteRequestMessage: string;
  deleteRequestSubmit: string;
  deleteRequestSuccess: string;
  reportTitle: string;
  reportIntro: string;
  reportHostLabel: string;
  reportUrl: string;
  reportKind: string;
  reportKindCopyright: string;
  reportKindPersonalData: string;
  reportKindIllegal: string;
  reportKindOther: string;
  reportEmail: string;
  reportDetails: string;
  reportSubmit: string;
  reportSuccess: string;
  salonOperatorLine: string;
  formErrorRequired: string;
  formErrorRateLimited: string;
  formErrorGeneric: string;
  uploadResponsibilityNote: string;
};

export const LEGAL_PAGE_LINKS = [
  { href: "/privacy", titleKey: "privacyTitle" },
  { href: "/terms", titleKey: "termsTitle" },
  { href: "/cookies", titleKey: "cookiesTitle" },
  { href: "/refund", titleKey: "refundTitle" },
  { href: "/licenses", titleKey: "licensesTitle" },
] as const;

function withImprint(
  copy: Omit<LegalCopy, "imprintName" | "imprintAddress" | "effectiveDate">,
): LegalCopy {
  return {
    ...copy,
    imprintName: IMPRINT_NAME,
    imprintAddress: IMPRINT_ADDRESS,
    effectiveDate: LEGAL_EFFECTIVE_DATE,
  };
}

const en = withImprint({
  privacyTitle: "Privacy policy",
  termsTitle: "Terms of use",
  refundTitle: "Refund policy",
  cookiesTitle: "Cookie policy",
  licensesTitle: "Licenses",
  effectiveDateLabel: "Effective date",
  backHome: "Back to Bookslot",
  legalNavLabel: "Legal pages",
  cookieBannerTitle: "Cookies",
  cookieBannerBody:
    "We use necessary storage to run Bookslot. Google Maps Places is optional for address autocomplete. Analytics and ads are not used.",
  cookieNecessaryOnly: "Necessary only",
  cookieAcceptOptional: "Accept optional",
  cookieCustomize: "Customize",
  cookieSaveChoices: "Save choices",
  cookiePolicyLink: "Cookie policy",
  cookieMapsLabel: "Address suggestions",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Not used",
  cookieNecessaryLabel: "Necessary",
  cookieNecessaryAlways: "Always on",
  mapsDisabledHint: "Turn on address suggestions in cookie settings to use autocomplete.",
  cookieChangeChoices: "Change cookie settings",
  deleteRequestTitle: "Request deletion",
  deleteRequestIntro:
    "If you booked as a guest and do not have a login, send this form. A person will use your phone number to find and delete Bookslot records. This is a request, not instant deletion.",
  deleteRequestHostLabel: "Salon site (optional)",
  deleteRequestPhone: "Phone",
  deleteRequestName: "Name (optional)",
  deleteRequestMessage: "Message (optional)",
  deleteRequestSubmit: "Send request",
  deleteRequestSuccess: "We received your request. We will follow up using the phone number you gave.",
  reportTitle: "Report content",
  reportIntro:
    "Use this form to tell us about copyright, personal-data, illegal, or other problems on a salon site. Give the salon host label or the page URL. Bookslot hosts the software; a person reviews notices and may unpublish after review.",
  reportHostLabel: "Salon host label",
  reportUrl: "URL",
  reportKind: "What is wrong",
  reportKindCopyright: "Copyright",
  reportKindPersonalData: "Personal data",
  reportKindIllegal: "Illegal content",
  reportKindOther: "Other",
  reportEmail: "Your email",
  reportDetails: "Details",
  reportSubmit: "Send report",
  reportSuccess: "We received your report. We will email you at the address you gave.",
  salonOperatorLine: "This website is operated by {name}. Bookslot provides the booking software.",
  formErrorRequired: "Please fill in the required fields.",
  formErrorRateLimited: "Too many requests. Try again in {time}.",
  formErrorGeneric: "Could not send. Try again or email support@bookslot.online.",
  uploadResponsibilityNote:
    "Only upload photos you own or have a license to use. You are responsible for this site.",
  privacyBody: [
    "Bookslot is operated by Denys Panasiuk. Contact: support@bookslot.online. This policy describes how we handle personal data for the Bookslot software at bookslot.online. It is written for GDPR, EU ePrivacy, and Ukrainian personal-data rules as a strict baseline. It is not a claim that Bookslot is compliant in every country.",
    "Owner accounts. When you register as a salon owner we collect your name, email, phone, and password so we can run your account. Denys Panasiuk is the controller of owner-account data.",
    "Guest bookings. When a guest books on a salon site we store their name, phone, optional Instagram handle, and the slot they booked. The salon is the controller of that booking data. Bookslot is the processor: we store the bytes so the calendar and page work.",
    "We do not use analytics pixels or advertising profiles. We do not collect payment card numbers on Bookslot pages.",
    "We do not sell personal data. Recipients are hosting, email and SMS providers, Google Maps only if consented, and Stripe when billing is live. Guest reservations are kept until the salon deletes the client or the owner account is purged.",
    "Google Maps Places loads only if the owner consents in cookie settings. Web push is sent only if the person allowed the OS permission prompt. Stripe customer or subscription ids are stored when billing is live.",
    "You can ask us to delete data via the Account page (owners), salon Delete client (guest records the salon saved), or /privacy/delete-request for guests without a login. Access and correction: email support@bookslot.online.",
    "We also keep locale preference, theme in localStorage, optional web-push endpoints, and short-retention server logs (IP, user-agent) for security. Admin client records may include optional email and a note. Accounts last until deletion plus a 30-day grace. Hosting may be in the EU. Bookslot accounts are for adult business operators. Salons must not use the product to collect children’s data beyond a parent booking a kids’ service in the parent’s name.",
  ],
  termsBody: [
    "Bookslot is software for salon owners to publish a booking site on a subdomain of bookslot.online. Guests use that salon site to book. Denys Panasiuk operates the software.",
    "The salon owner is the publisher of their subdomain. They are responsible for photos, text, prices, claims, client data, and any illegal or sensitive content they put on that site.",
    "Bookslot does not pre-approve, edit, or editorially select salon content. If a third party sues over that content, the claim is against the salon owner. The owner indemnifies Denys Panasiuk / Bookslot (legal fees and damages) for content they published.",
    "Bookslot may unpublish or delete a site after a notice of illegal or infringing content, without becoming the editor of other sites.",
    "For the software itself, Bookslot’s liability is capped at the amount the owner paid Bookslot in the last 12 months, or zero while unpaid. This cap is about outages and the tool. Death, personal injury, and Bookslot’s own fraud are not disclaimed.",
    "Owners must own or have a license for uploads and may not post fake reviews. No malware, scraping of personal data, or illegal services. Contact: support@bookslot.online. Governing law is the operator’s place of residence.",
  ],
  refundBody: [
    "There are no subscription charges today. Publishing a site does not take a card. We will email you before billing starts.",
    "The first paid charge has a 14-day money-back refund of that first paid charge. After that, you can cancel at period end: the paid period continues, then stops. We do not give prorated refunds except where mandatory law requires it.",
    "Guest appointments follow the salon’s rules, not Bookslot refunds. No-shows, service quality, and any deposits a salon takes are between the guest and the salon.",
  ],
  cookiesBody: [
    "Bookslot uses a small set of necessary storage and optional Maps. Analytics is not used. Ads are not used.",
    "`at` is a necessary cookie for the login session.",
    "`app_locale` is a necessary cookie for the language you picked.",
    "`theme` in localStorage is necessary for light, dark, or system appearance.",
    "`bookslot_cookie_consent` in localStorage is necessary for remembering your cookie choice.",
    "OAuth cookies are necessary if you sign in with Google or another OAuth provider.",
    "Google Maps Places is optional functional storage for address autocomplete, loaded only after you accept optional cookies.",
    "Web push is an OS permission, not a cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans is licensed under the SIL Open Font License and loaded via next/font.",
    "Lucide icons are licensed under the ISC license.",
    "Marks in `public/brand/` are owned by the operator.",
    "Demo visuals are original Bookslot placeholders created for this product. Salon uploads are the salon’s: the salon owner is responsible for those files.",
    "Next.js and React are used under their respective open-source licenses.",
  ],
});

const uk = withImprint({
  privacyTitle: "Політика конфіденційності",
  termsTitle: "Умови використання",
  refundTitle: "Політика повернення коштів",
  cookiesTitle: "Політика файлів cookie",
  licensesTitle: "Ліцензії",
  effectiveDateLabel: "Дата набрання чинності",
  backHome: "Назад до Bookslot",
  legalNavLabel: "Юридичні сторінки",
  cookieBannerTitle: "Файли cookie",
  cookieBannerBody:
    "Ми використовуємо необхідне сховище, щоб Bookslot працював. Google Maps Places необов’язковий для автозаповнення адреси. Analytics і реклама не використовуються.",
  cookieNecessaryOnly: "Лише необхідні",
  cookieAcceptOptional: "Прийняти необов’язкові",
  cookieCustomize: "Налаштувати",
  cookieSaveChoices: "Зберегти вибір",
  cookiePolicyLink: "Політика файлів cookie",
  cookieMapsLabel: "Підказки адреси",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Не використовується",
  cookieNecessaryLabel: "Необхідні",
  cookieNecessaryAlways: "Завжди увімкнено",
  mapsDisabledHint: "Увімкніть підказки адреси в налаштуваннях cookie, щоб користуватись автозаповненням.",
  cookieChangeChoices: "Змінити налаштування cookie",
  deleteRequestTitle: "Запит на видалення",
  deleteRequestIntro:
    "Якщо ви бронювали як гість і не маєте входу, надішліть цю форму. Людина використає ваш номер телефону, щоб знайти й видалити записи Bookslot. Це запит, а не миттєве видалення.",
  deleteRequestHostLabel: "Сайт салону (необов’язково)",
  deleteRequestPhone: "Телефон",
  deleteRequestName: "Ім’я (необов’язково)",
  deleteRequestMessage: "Повідомлення (необов’язково)",
  deleteRequestSubmit: "Надіслати запит на видалення",
  deleteRequestSuccess: "Ми отримали ваш запит. Зв’яжемося за номером телефону, який ви вказали.",
  reportTitle: "Повідомити про контент",
  reportIntro:
    "Ця форма для скарг про авторське право, персональні дані, незаконний чи інший проблемний контент на сайті салону. Вкажіть мітку хоста салону або URL сторінки. Bookslot надає програмне забезпечення; людина розглядає повідомлення і може зняти сайт з публікації після перевірки.",
  reportHostLabel: "Мітка хоста салону",
  reportUrl: "URL",
  reportKind: "Що не так",
  reportKindCopyright: "Авторське право",
  reportKindPersonalData: "Персональні дані",
  reportKindIllegal: "Незаконний контент",
  reportKindOther: "Інше",
  reportEmail: "Ваша електронна пошта",
  reportDetails: "Подробиці",
  reportSubmit: "Надіслати повідомлення",
  reportSuccess: "Ми отримали ваше повідомлення. Напишемо на адресу, яку ви вказали.",
  salonOperatorLine: "Цей сайт веде {name}. Bookslot надає програмне забезпечення для запису.",
  formErrorRequired: "Заповніть обов’язкові поля.",
  formErrorRateLimited: "Забагато запитів. Спробуйте знову через {time}.",
  formErrorGeneric: "Не вдалося надіслати. Спробуйте ще раз або напишіть на support@bookslot.online.",
  uploadResponsibilityNote:
    "Завантажуйте лише фото, якими володієте або на які маєте ліцензію. За цей сайт відповідаєте ви.",
  privacyBody: [
    "Bookslot веде Денис Панасюк (Denys Panasiuk). Контакт: support@bookslot.online. Ця політика описує, як ми обробляємо персональні дані програмного забезпечення Bookslot на bookslot.online. Текст написаний під GDPR, ePrivacy ЄС і правила захисту персональних даних України як сувору основу. Це не заява, що Bookslot відповідає законодавству кожної країни.",
    "Облікові записи власників. Коли ви реєструєтесь як власник салону, ми збираємо ім’я, електронну пошту, телефон і пароль, щоб вести ваш акаунт. Денис Панасюк є контролером даних облікових записів власників.",
    "Гостьові записи. Коли гість бронює на сайті салону, ми зберігаємо ім’я, телефон, за бажанням нік Instagram і слот. Салон є контролером цих даних запису. Bookslot є обробником: ми зберігаємо байти, щоб працювали календар і сторінка.",
    "Ми не використовуємо аналітичні пікселі й рекламні профілі. Ми не збираємо номери платіжних карток на сторінках Bookslot.",
    "Ми не продаємо персональні дані. Отримувачі — хостинг, постачальники електронної пошти та SMS, Google Maps лише за згодою, і Stripe, коли білінг уже працює. Гостьові бронювання зберігаються, доки салон не видалить клієнта або обліковий запис власника не буде остаточно стерто.",
    "Google Maps Places завантажується лише якщо власник дав згоду в налаштуваннях cookie. Web push надсилається лише якщо людина дозволила запит дозволу операційної системи. Ідентифікатори клієнта або підписки Stripe зберігаються, коли білінг уже працює.",
    "Ви можете просити видалення через сторінку «Акаунт» (власники), «Видалити клієнта» в салоні (записи клієнтів, які зберіг салон) або /privacy/delete-request для гостей без входу. Доступ і виправлення: support@bookslot.online.",
    "Також зберігаємо мову, тему в localStorage, за бажанням endpoint веб-push і короткочасні журнали сервера (IP, user-agent) для безпеки. Записи клієнтів в адмінці можуть містити необов’язкову пошту й нотатку. Акаунти існують до видалення плюс 30 днів пільгового строку. Хостинг може бути в ЄС. Облікові записи Bookslot — для повнолітніх власників бізнесу. Салони не повинні збирати дані дітей, окрім запису дитячої послуги на ім’я батьків.",
  ],
  termsBody: [
    "Bookslot — програмне забезпечення, щоб власники салонів публікували сайт запису на піддомені bookslot.online. Гості бронюють на сайті салону. Програмне забезпечення веде Денис Панасюк.",
    "Власник салону є видавцем свого піддомену. Він відповідає за фото, текст, ціни, заяви, дані клієнтів і будь-який незаконний чи чутливий контент на цьому сайті.",
    "Bookslot не попередньо схвалює, не редагує й не добирає контент салону. Якщо третя сторона позивається через цей контент, вимога до власника салону. Власник відшкодовує Денису Панасюку / Bookslot судові витрати й збитки за опублікований ним контент.",
    "Bookslot може зняти з публікації або видалити сайт після повідомлення про незаконний чи такий, що порушує права, контент, не стаючи редактором інших сайтів.",
    "Відповідальність за саме програмне забезпечення обмежена сумою, яку власник сплатив Bookslot за останні 12 місяців, або нулем, поки немає оплати. Ця стеля стосується збоїв і інструмента. Смерть, тілесні ушкодження та власне шахрайство Bookslot не виключаються.",
    "Власники мають володіти файлами або мати ліцензію на них і не можуть публікувати фальшиві відгуки. Заборонені шкідливі програми, збирання персональних даних і незаконні послуги. Контакт: support@bookslot.online. Застосовне право — місце проживання оператора.",
  ],
  refundBody: [
    "Сьогодні абонплати немає. Публікація сайту не списує картку. Перед початком білінгу ми надішлемо лист.",
    "Перше платне списання має 14-денне повернення коштів саме цього першого платежу. Після цього можна скасувати наприкінці періоду: оплачений період триває, потім зупиняється. Пропорційних повернень немає, окрім випадків, коли це вимагає закон.",
    "Гостьові візити регулюють правила салону, а не повернення Bookslot. Неявка, якість послуги й будь-які завдатки салону — між гостем і салоном.",
  ],
  cookiesBody: [
    "Bookslot використовує невеликий набір необхідного сховища й за бажанням Maps. Analytics не використовується. Ads не використовуються.",
    "`at` — необхідний файл cookie для сесії входу.",
    "`app_locale` — необхідний файл cookie для обраної мови.",
    "`theme` у localStorage потрібен для світлої, темної або системної теми.",
    "`bookslot_cookie_consent` у localStorage потрібен, щоб пам’ятати ваш вибір щодо cookie.",
    "Файли cookie OAuth необхідні, якщо ви входите через Google або іншого провайдера OAuth.",
    "Google Maps Places — необов’язкове функціональне сховище для автозаповнення адреси; завантажується лише після згоди на необов’язкові cookie.",
    "Web push — дозвіл операційної системи, а не файл cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans ліцензовано за SIL Open Font License і підключено через next/font.",
    "Іконки Lucide ліцензовано за ліцензією ISC.",
    "Знаки в `public/brand/` належать оператору.",
    "Демові зображення — оригінальні заглушки Bookslot, створені для цього продукту. Завантаження салону належать салону: за ці файли відповідає власник салону.",
    "Next.js і React використовуються за їхніми ліцензіями з відкритим кодом.",
  ],
});

const ru = withImprint({
  privacyTitle: "Политика конфиденциальности",
  termsTitle: "Условия использования",
  refundTitle: "Политика возврата",
  cookiesTitle: "Политика cookie",
  licensesTitle: "Лицензии",
  effectiveDateLabel: "Дата вступления в силу",
  backHome: "Назад к Bookslot",
  legalNavLabel: "Юридические страницы",
  cookieBannerTitle: "Файлы cookie",
  cookieBannerBody:
    "Мы используем необходимое хранилище, чтобы Bookslot работал. Google Maps Places необязателен для автозаполнения адреса. Analytics и реклама не используются.",
  cookieNecessaryOnly: "Только необходимые",
  cookieAcceptOptional: "Принять необязательные",
  cookieCustomize: "Настроить",
  cookieSaveChoices: "Сохранить выбор",
  cookiePolicyLink: "Политика cookie",
  cookieMapsLabel: "Подсказки адреса",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Не используется",
  cookieNecessaryLabel: "Необходимые",
  cookieNecessaryAlways: "Всегда включено",
  mapsDisabledHint: "Включите подсказки адреса в настройках cookie, чтобы пользоваться автозаполнением.",
  cookieChangeChoices: "Изменить настройки cookie",
  deleteRequestTitle: "Запрос на удаление",
  deleteRequestIntro:
    "Если вы бронировали как гость и у вас нет входа, отправьте эту форму. Человек использует ваш номер телефона, чтобы найти и удалить записи Bookslot. Это запрос, а не мгновенное удаление.",
  deleteRequestHostLabel: "Сайт салона (необязательно)",
  deleteRequestPhone: "Телефон",
  deleteRequestName: "Имя (необязательно)",
  deleteRequestMessage: "Сообщение (необязательно)",
  deleteRequestSubmit: "Отправить запрос на удаление",
  deleteRequestSuccess: "Мы получили ваш запрос. Свяжемся по номеру телефона, который вы указали.",
  reportTitle: "Сообщить о контенте",
  reportIntro:
    "Эта форма для жалоб об авторском праве, персональных данных, незаконном или ином проблемном контенте на сайте салона. Укажите метку хоста салона или URL страницы. Bookslot предоставляет программное обеспечение; человек рассматривает уведомления и может снять сайт с публикации после проверки.",
  reportHostLabel: "Метка хоста салона",
  reportUrl: "URL",
  reportKind: "Что не так",
  reportKindCopyright: "Авторское право",
  reportKindPersonalData: "Персональные данные",
  reportKindIllegal: "Незаконный контент",
  reportKindOther: "Другое",
  reportEmail: "Ваша электронная почта",
  reportDetails: "Подробности",
  reportSubmit: "Отправить сообщение",
  reportSuccess: "Мы получили ваше сообщение. Напишем на адрес, который вы указали.",
  salonOperatorLine: "Этот сайт ведёт {name}. Bookslot предоставляет программное обеспечение для записи.",
  formErrorRequired: "Заполните обязательные поля.",
  formErrorRateLimited: "Слишком много запросов. Попробуйте снова через {time}.",
  formErrorGeneric: "Не удалось отправить. Попробуйте ещё раз или напишите на support@bookslot.online.",
  uploadResponsibilityNote:
    "Загружайте только фото, которыми владеете или на которые есть лицензия. За этот сайт отвечаете вы.",
  privacyBody: [
    "Bookslot ведёт Денис Панасюк (Denys Panasiuk). Контакт: support@bookslot.online. Эта политика описывает, как мы обрабатываем персональные данные программного обеспечения Bookslot на bookslot.online. Текст написан под GDPR, ePrivacy ЕС и правила защиты персональных данных Украины как строгую основу. Это не заявление, что Bookslot соответствует законам каждой страны.",
    "Аккаунты владельцев. Когда вы регистрируетесь как владелец салона, мы собираем имя, электронную почту, телефон и пароль, чтобы вести ваш аккаунт. Денис Панасюк — контролёр данных аккаунтов владельцев.",
    "Гостевые записи. Когда гость бронирует на сайте салона, мы храним имя, телефон, по желанию ник Instagram и слот. Салон — контролёр этих данных записи. Bookslot — обработчик: мы храним байты, чтобы работали календарь и страница.",
    "Мы не используем аналитические пиксели и рекламные профили. Мы не собираем номера платёжных карт на страницах Bookslot.",
    "Мы не продаём персональные данные. Получатели — хостинг, поставщики электронной почты и SMS, Google Maps только при согласии, и Stripe, когда биллинг уже работает. Гостевые бронирования хранятся, пока салон не удалит клиента или учётная запись владельца не будет окончательно стёрта.",
    "Google Maps Places загружается только если владелец дал согласие в настройках cookie. Web push отправляется только если человек разрешил запрос ОС. Идентификаторы клиента или подписки Stripe хранятся, когда биллинг уже работает.",
    "Вы можете просить удаление через страницу «Аккаунт» (владельцы), «Удалить клиента» в салоне (записи клиентов, которые сохранил салон) или /privacy/delete-request для гостей без входа. Доступ и исправление: support@bookslot.online.",
    "Также храним язык, тему в localStorage, по желанию endpoint веб-push и кратковременные журналы сервера (IP, user-agent) для безопасности. Записи клиентов в админке могут содержать необязательную почту и заметку. Аккаунты живут до удаления плюс 30 дней льготного срока. Хостинг может быть в ЕС. Аккаунты Bookslot — для совершеннолетних владельцев бизнеса. Салоны не должны собирать данные детей, кроме записи детской услуги на имя родителя.",
  ],
  termsBody: [
    "Bookslot — программное обеспечение, чтобы владельцы салонов публиковали сайт записи на поддомене bookslot.online. Гости бронируют на сайте салона. Программное обеспечение ведёт Денис Панасюк.",
    "Владелец салона — издатель своего поддомена. Он отвечает за фото, текст, цены, заявления, данные клиентов и любой незаконный или чувствительный контент на этом сайте.",
    "Bookslot не предварительно одобряет, не редактирует и не отбирает контент салона. Если третья сторона судится из-за этого контента, требование к владельцу салона. Владелец возмещает Денису Панасюку / Bookslot судебные расходы и убытки за опубликованный им контент.",
    "Bookslot может снять с публикации или удалить сайт после уведомления о незаконном или нарушающем права контенте, не становясь редактором других сайтов.",
    "Ответственность за само программное обеспечение ограничена суммой, которую владелец заплатил Bookslot за последние 12 месяцев, или нулём, пока нет оплаты. Этот потолок касается сбоев и инструмента. Смерть, телесные повреждения и собственное мошенничество Bookslot не исключаются.",
    "Владельцы должны владеть файлами или иметь лицензию на них и не могут публиковать фальшивые отзывы. Запрещены вредоносные программы, сбор персональных данных и незаконные услуги. Контакт: support@bookslot.online. Применимое право — место жительства оператора.",
  ],
  refundBody: [
    "Сегодня абонентской платы нет. Публикация сайта не списывает карту. Перед началом биллинга мы отправим письмо.",
    "Первое платное списание имеет 14-дневный возврат именно этого первого платежа. После этого можно отменить в конце периода: оплаченный период продолжается, затем останавливается. Пропорциональных возвратов нет, кроме случаев, когда этого требует закон.",
    "Гостевые визиты регулируют правила салона, а не возвраты Bookslot. Неявка, качество услуги и любые депозиты салона — между гостем и салоном.",
  ],
  cookiesBody: [
    "Bookslot использует небольшой набор необходимого хранилища и по желанию Maps. Analytics не используется. Ads не используются.",
    "`at` — необходимый файл cookie для сессии входа.",
    "`app_locale` — необходимый файл cookie для выбранного языка.",
    "`theme` в localStorage нужен для светлой, тёмной или системной темы.",
    "`bookslot_cookie_consent` в localStorage нужен, чтобы помнить ваш выбор относительно cookie.",
    "Файлы cookie OAuth необходимы, если вы входите через Google или другого провайдера OAuth.",
    "Google Maps Places — необязательное функциональное хранилище для автозаполнения адреса; загружается только после согласия на необязательные cookie.",
    "Web push — разрешение операционной системы, а не файл cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans лицензирован по SIL Open Font License и подключается через next/font.",
    "Иконки Lucide лицензированы по лицензии ISC.",
    "Знаки в `public/brand/` принадлежат оператору.",
    "Демо-изображения — оригинальные заглушки Bookslot, созданные для этого продукта. Загрузки салона принадлежат салону: за эти файлы отвечает владелец салона.",
    "Next.js и React используются по их лицензиям с открытым кодом.",
  ],
});

const de = withImprint({
  privacyTitle: "Datenschutzerklärung",
  termsTitle: "Nutzungsbedingungen",
  refundTitle: "Rückerstattungsrichtlinie",
  cookiesTitle: "Cookie-Richtlinie",
  licensesTitle: "Lizenzen",
  effectiveDateLabel: "Gültig ab",
  backHome: "Zurück zu Bookslot",
  legalNavLabel: "Rechtliche Seiten",
  cookieBannerTitle: "Cookies",
  cookieBannerBody:
    "Wir nutzen notwendige Speicherung, damit Bookslot funktioniert. Google Maps Places ist optional für die Adressautovervollständigung. Analytics und Werbung werden nicht verwendet.",
  cookieNecessaryOnly: "Nur notwendige",
  cookieAcceptOptional: "Optionale akzeptieren",
  cookieCustomize: "Anpassen",
  cookieSaveChoices: "Auswahl speichern",
  cookiePolicyLink: "Cookie-Richtlinie",
  cookieMapsLabel: "Adressvorschläge",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Nicht verwendet",
  cookieNecessaryLabel: "Notwendig",
  cookieNecessaryAlways: "Immer aktiv",
  mapsDisabledHint: "Aktivieren Sie Adressvorschläge in den Cookie-Einstellungen, um die Autovervollständigung zu nutzen.",
  cookieChangeChoices: "Cookie-Einstellungen ändern",
  deleteRequestTitle: "Löschung beantragen",
  deleteRequestIntro:
    "Wenn Sie als Gast gebucht haben und kein Login besitzen, senden Sie dieses Formular. Eine Person nutzt Ihre Telefonnummer, um Bookslot-Datensätze zu finden und zu löschen. Das ist ein Antrag, keine sofortige Löschung.",
  deleteRequestHostLabel: "Salon-Website (optional)",
  deleteRequestPhone: "Telefon",
  deleteRequestName: "Name (optional)",
  deleteRequestMessage: "Nachricht (optional)",
  deleteRequestSubmit: "Löschantrag senden",
  deleteRequestSuccess: "Wir haben Ihren Antrag erhalten. Wir melden uns über die angegebene Telefonnummer.",
  reportTitle: "Inhalt melden",
  reportIntro:
    "Nutzen Sie dieses Formular für Urheberrecht, personenbezogene Daten, illegale oder andere Probleme auf einer Salon-Website. Geben Sie das Salon-Hostlabel oder die Seiten-URL an. Bookslot stellt die Software bereit; eine Person prüft Hinweise und kann nach Prüfung die Veröffentlichung aufheben.",
  reportHostLabel: "Salon-Hostlabel",
  reportUrl: "URL",
  reportKind: "Was ist falsch",
  reportKindCopyright: "Urheberrecht",
  reportKindPersonalData: "Personenbezogene Daten",
  reportKindIllegal: "Illegaler Inhalt",
  reportKindOther: "Sonstiges",
  reportEmail: "Ihre E-Mail",
  reportDetails: "Einzelheiten",
  reportSubmit: "Meldung senden",
  reportSuccess: "Wir haben Ihre Meldung erhalten. Wir schreiben an die angegebene Adresse.",
  salonOperatorLine: "Diese Website wird von {name} betrieben. Bookslot stellt die Buchungssoftware bereit.",
  formErrorRequired: "Bitte füllen Sie die Pflichtfelder aus.",
  formErrorRateLimited: "Zu viele Anfragen. Versuchen Sie es später erneut.",
  formErrorGeneric: "Senden fehlgeschlagen. Versuchen Sie es erneut oder schreiben Sie an support@bookslot.online.",
  uploadResponsibilityNote:
    "Laden Sie nur Fotos hoch, die Sie besitzen oder für die Sie eine Lizenz haben. Sie sind für diese Website verantwortlich.",
  privacyBody: [
    "Bookslot wird von Denys Panasiuk betrieben. Kontakt: support@bookslot.online. Diese Erklärung beschreibt, wie wir personenbezogene Daten für die Bookslot-Software auf bookslot.online verarbeiten. Sie ist für die DSGVO, die EU-ePrivacy-Vorschriften und die ukrainischen Datenschutzregeln als strengen Maßstab geschrieben. Sie ist keine Behauptung, Bookslot sei in jedem Land rechtskonform.",
    "Inhaber-Konten. Wenn Sie sich als Saloninhaber registrieren, erheben wir Name, E-Mail, Telefon und Passwort, um Ihr Konto zu führen. Denys Panasiuk ist der Verantwortliche für die Daten der Inhaber-Konten.",
    "Gästebuchungen. Wenn ein Gast auf einer Salon-Website bucht, speichern wir Name, Telefon, optional den Instagram-Handle und den gebuchten Slot. Der Salon ist der Verantwortliche für diese Buchungsdaten. Bookslot ist der Auftragsverarbeiter: wir speichern die Bytes, damit Kalender und Seite funktionieren.",
    "Wir verwenden keine Analyse-Pixel und keine Werbeprofile. Wir erheben keine Zahlungskartennummern auf Bookslot-Seiten.",
    "Wir verkaufen keine personenbezogenen Daten. Empfänger sind Hosting, E-Mail- und SMS-Anbieter, Google Maps nur bei Einwilligung, und Stripe, wenn die Abrechnung live ist. Gästebuchungen bleiben, bis der Salon den Klienten löscht oder das Inhaber-Konto endgültig gelöscht wird.",
    "Google Maps Places wird nur geladen, wenn der Inhaber in den Cookie-Einstellungen zustimmt. Web-Push wird nur gesendet, wenn die Person die Betriebssystem-Berechtigung erlaubt hat. Stripe-Kunden- oder Abonnement-IDs werden gespeichert, wenn die Abrechnung live ist.",
    "Sie können die Löschung über die Kontoseite (Inhaber), „Klient löschen“ im Salon (vom Salon gespeicherte Kundendaten) oder /privacy/delete-request für Gäste ohne Anmeldung verlangen. Auskunft und Berichtigung: support@bookslot.online.",
    "Wir speichern außerdem die Sprache, das Theme in localStorage, optional Web-Push-Endpunkte und Serverprotokolle mit kurzer Aufbewahrung (IP, User-Agent) zur Sicherheit. Admin-Kundendaten können optional E-Mail und eine Notiz enthalten. Konten bestehen bis zur Löschung plus 30 Tage Frist. Hosting kann in der EU liegen. Bookslot-Konten sind für volljährige Geschäftsinhaber. Salons dürfen mit dem Produkt keine Kinderdaten erheben, außer wenn ein Elternteil eine Kinderleistung auf den eigenen Namen bucht.",
  ],
  termsBody: [
    "Bookslot ist Software, mit der Saloninhaber eine Buchungsseite auf einer Subdomain von bookslot.online veröffentlichen. Gäste buchen auf dieser Salon-Website. Denys Panasiuk betreibt die Software.",
    "Der Saloninhaber ist der Herausgeber seiner Subdomain. Er ist verantwortlich für Fotos, Texte, Preise, Aussagen, Kundendaten und jeden illegalen oder sensiblen Inhalt auf dieser Website.",
    "Bookslot prüft, bearbeitet oder wählt Saloninhalte nicht vorab. Klagt ein Dritter wegen dieses Inhalts, richtet sich der Anspruch gegen den Saloninhaber. Der Inhaber stellt Denys Panasiuk / Bookslot von Anwaltskosten und Schäden für von ihm veröffentlichte Inhalte frei.",
    "Bookslot kann eine Website nach einem Hinweis auf rechtswidrige oder rechtsverletzende Inhalte aus der Veröffentlichung nehmen oder löschen, ohne Herausgeber anderer Websites zu werden.",
    "Die Haftung für die Software selbst ist auf den Betrag begrenzt, den der Inhaber in den letzten 12 Monaten an Bookslot gezahlt hat, oder auf null, solange nichts bezahlt wurde. Diese Obergrenze betrifft Ausfälle und das Werkzeug. Tod, Personenschäden und eigener Betrug von Bookslot werden nicht ausgeschlossen.",
    "Inhaber müssen Uploads besitzen oder lizenzieren und dürfen keine gefälschten Bewertungen veröffentlichen. Kein Schadsoftware, kein Abgreifen personenbezogener Daten, keine illegalen Dienste. Kontakt: support@bookslot.online. Anwendbares Recht ist der Wohnsitz des Betreibers.",
  ],
  refundBody: [
    "Heute gibt es keine Abonnementgebühren. Das Veröffentlichen einer Website belastet keine Karte. Wir senden eine E-Mail, bevor die Abrechnung beginnt.",
    "Die erste bezahlte Belastung hat eine 14-tägige Geld-zurück-Erstattung genau dieser ersten Zahlung. Danach können Sie zum Periodenende kündigen: die bezahlte Periode läuft weiter, dann endet sie. Anteilige Erstattungen gibt es nur, wo zwingendes Recht es verlangt.",
    "Gästetermine folgen den Regeln des Salons, nicht den Erstattungen von Bookslot. Nichterscheinen, Servicequalität und etwaige Anzahlungen des Salons sind Sache von Gast und Salon.",
  ],
  cookiesBody: [
    "Bookslot verwendet einen kleinen Satz notwendiger Speicherung und optional Maps. Analytics wird nicht verwendet. Ads werden nicht verwendet.",
    "`at` ist ein notwendiges Cookie für die Anmeldesitzung.",
    "`app_locale` ist ein notwendiges Cookie für die gewählte Sprache.",
    "`theme` in localStorage ist notwendig für helles, dunkles oder System-Erscheinungsbild.",
    "`bookslot_cookie_consent` in localStorage ist notwendig, um Ihre Cookie-Wahl zu speichern.",
    "OAuth-Cookies sind notwendig, wenn Sie sich mit Google oder einem anderen OAuth-Anbieter anmelden.",
    "Google Maps Places ist optionale funktionale Speicherung für die Adressautovervollständigung und wird nur nach Annahme optionaler Cookies geladen.",
    "Web-Push ist eine Betriebssystem-Berechtigung, kein Cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans ist unter der SIL Open Font License lizenziert und wird über next/font geladen.",
    "Lucide-Icons sind unter der ISC-Lizenz lizenziert.",
    "Zeichen in `public/brand/` gehören dem Betreiber.",
    "Demo-Grafiken sind originale Bookslot-Platzhalter für dieses Produkt. Salon-Uploads gehören dem Salon: der Saloninhaber ist für diese Dateien verantwortlich.",
    "Next.js und React werden unter ihren jeweiligen Open-Source-Lizenzen verwendet.",
  ],
});

const fr = withImprint({
  privacyTitle: "Politique de confidentialité",
  termsTitle: "Conditions d’utilisation",
  refundTitle: "Politique de remboursement",
  cookiesTitle: "Politique relative aux cookies",
  licensesTitle: "Licences",
  effectiveDateLabel: "Date d’entrée en vigueur",
  backHome: "Retour à Bookslot",
  legalNavLabel: "Pages juridiques",
  cookieBannerTitle: "Cookies",
  cookieBannerBody:
    "Nous utilisons un stockage nécessaire pour faire fonctionner Bookslot. Google Maps Places est optionnel pour l’autocomplétion d’adresse. L’analytics et la publicité ne sont pas utilisés.",
  cookieNecessaryOnly: "Nécessaires uniquement",
  cookieAcceptOptional: "Accepter les optionnels",
  cookieCustomize: "Personnaliser",
  cookieSaveChoices: "Enregistrer les choix",
  cookiePolicyLink: "Politique relative aux cookies",
  cookieMapsLabel: "Suggestions d’adresse",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Non utilisé",
  cookieNecessaryLabel: "Nécessaires",
  cookieNecessaryAlways: "Toujours activé",
  mapsDisabledHint: "Activez les suggestions d’adresse dans les paramètres de cookies pour utiliser l’autocomplétion.",
  cookieChangeChoices: "Modifier les paramètres de cookies",
  deleteRequestTitle: "Demander la suppression",
  deleteRequestIntro:
    "Si vous avez réservé en tant qu’invité sans compte, envoyez ce formulaire. Une personne utilisera votre numéro de téléphone pour trouver et supprimer les enregistrements Bookslot. C’est une demande, pas une suppression instantanée.",
  deleteRequestHostLabel: "Site du salon (facultatif)",
  deleteRequestPhone: "Téléphone",
  deleteRequestName: "Nom (facultatif)",
  deleteRequestMessage: "Message (facultatif)",
  deleteRequestSubmit: "Envoyer la demande de suppression",
  deleteRequestSuccess: "Nous avons reçu votre demande. Nous vous recontacterons via le numéro indiqué.",
  reportTitle: "Signaler un contenu",
  reportIntro:
    "Utilisez ce formulaire pour signaler un problème de droit d’auteur, de données personnelles, de contenu illégal ou autre sur un site de salon. Indiquez le libellé d’hôte du salon ou l’URL de la page. Bookslot fournit le logiciel ; une personne examine les notices et peut retirer la publication après examen.",
  reportHostLabel: "Libellé d’hôte du salon",
  reportUrl: "URL",
  reportKind: "Quel est le problème",
  reportKindCopyright: "Droit d’auteur",
  reportKindPersonalData: "Données personnelles",
  reportKindIllegal: "Contenu illégal",
  reportKindOther: "Autre",
  reportEmail: "Votre e-mail",
  reportDetails: "Détails",
  reportSubmit: "Envoyer le signalement",
  reportSuccess: "Nous avons reçu votre signalement. Nous vous écrirons à l’adresse indiquée.",
  salonOperatorLine: "Ce site est exploité par {name}. Bookslot fournit le logiciel de réservation.",
  formErrorRequired: "Veuillez remplir les champs obligatoires.",
  formErrorRateLimited: "Trop de demandes. Réessayez plus tard.",
  formErrorGeneric: "Envoi impossible. Réessayez ou écrivez à support@bookslot.online.",
  uploadResponsibilityNote:
    "N’importez que des photos dont vous êtes propriétaire ou pour lesquelles vous avez une licence. Vous êtes responsable de ce site.",
  privacyBody: [
    "Bookslot est exploité par Denys Panasiuk. Contact : support@bookslot.online. Cette politique décrit comment nous traitons les données personnelles du logiciel Bookslot sur bookslot.online. Elle est rédigée pour le RGPD, l’ePrivacy de l’UE et les règles ukrainiennes sur les données personnelles comme base stricte. Elle n’affirme pas que Bookslot est conforme dans chaque pays.",
    "Comptes propriétaires. Lorsque vous vous inscrivez comme propriétaire de salon, nous collectons votre nom, e-mail, téléphone et mot de passe pour gérer votre compte. Denys Panasiuk est le responsable du traitement des données des comptes propriétaires.",
    "Réservations invitées. Lorsqu’un invité réserve sur le site d’un salon, nous stockons son nom, son téléphone, éventuellement son identifiant Instagram et le créneau réservé. Le salon est le responsable du traitement de ces données de réservation. Bookslot est le sous-traitant : nous stockons les octets pour que le calendrier et la page fonctionnent.",
    "Nous n’utilisons pas de pixels d’analytics ni de profils publicitaires. Nous ne collectons pas de numéros de carte de paiement sur les pages Bookslot.",
    "Nous ne vendons pas de données personnelles. Les destinataires sont l’hébergement, les prestataires e-mail et SMS, Google Maps uniquement en cas de consentement, et Stripe lorsque la facturation est en production. Les réservations invitées sont conservées jusqu’à ce que le salon supprime le client ou que le compte propriétaire soit purgé.",
    "Google Maps Places ne se charge que si le propriétaire consent dans les paramètres de cookies. Le web push n’est envoyé que si la personne a autorisé l’invite du système d’exploitation. Les identifiants client ou d’abonnement Stripe sont stockés lorsque la facturation est en production.",
    "Vous pouvez demander la suppression via la page Compte (propriétaires), « Supprimer le client » du salon (fiches clients enregistrées par le salon) ou /privacy/delete-request pour les invités sans connexion. Accès et rectification : support@bookslot.online.",
    "Nous conservons aussi la langue, le thème dans localStorage, éventuellement des points de terminaison web push, et des journaux serveur à courte conservation (IP, user-agent) pour la sécurité. Les fiches clients de l’admin peuvent inclure un e-mail facultatif et une note. Les comptes durent jusqu’à la suppression plus un délai de 30 jours. L’hébergement peut être dans l’UE. Les comptes Bookslot sont destinés à des exploitants majeurs. Les salons ne doivent pas collecter de données d’enfants au-delà d’une réservation d’un service enfants au nom du parent.",
  ],
  termsBody: [
    "Bookslot est un logiciel permettant aux propriétaires de salon de publier un site de réservation sur un sous-domaine de bookslot.online. Les invités réservent sur ce site de salon. Denys Panasiuk exploite le logiciel.",
    "Le propriétaire du salon est l’éditeur de son sous-domaine. Il est responsable des photos, textes, prix, allégations, données clients et de tout contenu illégal ou sensible qu’il place sur ce site.",
    "Bookslot ne pré-approuve pas, n’édite pas et ne sélectionne pas éditorialement le contenu du salon. Si un tiers agit en justice pour ce contenu, la demande vise le propriétaire du salon. Le propriétaire indemnise Denys Panasiuk / Bookslot (frais juridiques et dommages) pour le contenu qu’il a publié.",
    "Bookslot peut dépublier ou supprimer un site après un avis de contenu illégal ou contrefaisant, sans devenir l’éditeur des autres sites.",
    "Pour le logiciel lui-même, la responsabilité de Bookslot est plafonnée au montant payé par le propriétaire à Bookslot au cours des 12 derniers mois, ou à zéro tant qu’aucun paiement n’a été fait. Ce plafond concerne les pannes et l’outil. Le décès, les dommages corporels et la fraude propre de Bookslot ne sont pas exclus.",
    "Les propriétaires doivent détenir ou licencier les fichiers envoyés et ne peuvent pas publier de faux avis. Pas de maliciel, pas de collecte de données personnelles, pas de services illégaux. Contact : support@bookslot.online. Le droit applicable est le lieu de résidence de l’exploitant.",
  ],
  refundBody: [
    "Il n’y a pas de frais d’abonnement aujourd’hui. Publier un site ne débite pas de carte. Nous vous enverrons un e-mail avant le début de la facturation.",
    "Le premier prélèvement payé bénéficie d’un remboursement de 14 jours de ce premier paiement. Ensuite, vous pouvez résilier en fin de période : la période payée continue, puis s’arrête. Pas de remboursement au prorata sauf si la loi l’exige.",
    "Les rendez-vous invités suivent les règles du salon, pas les remboursements Bookslot. Absences, qualité du service et acomptes éventuels du salon concernent l’invité et le salon.",
  ],
  cookiesBody: [
    "Bookslot utilise un petit ensemble de stockage nécessaire et Maps en option. Analytics n’est pas utilisé. Ads ne sont pas utilisées.",
    "`at` est un cookie nécessaire pour la session de connexion.",
    "`app_locale` est un cookie nécessaire pour la langue choisie.",
    "`theme` dans localStorage est nécessaire pour l’apparence claire, sombre ou système.",
    "`bookslot_cookie_consent` dans localStorage est nécessaire pour mémoriser votre choix de cookies.",
    "Les cookies OAuth sont nécessaires si vous vous connectez avec Google ou un autre fournisseur OAuth.",
    "Google Maps Places est un stockage fonctionnel optionnel pour l’autocomplétion d’adresse, chargé seulement après acceptation des cookies optionnels.",
    "Le web push est une permission du système d’exploitation, pas un cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans est sous licence SIL Open Font License et chargé via next/font.",
    "Les icônes Lucide sont sous licence ISC.",
    "Les marques dans `public/brand/` appartiennent à l’exploitant.",
    "Les visuels de démo sont des espaces réservés originaux Bookslot créés pour ce produit. Les envois du salon appartiennent au salon : le propriétaire du salon est responsable de ces fichiers.",
    "Next.js et React sont utilisés sous leurs licences open source respectives.",
  ],
});

const es = withImprint({
  privacyTitle: "Política de privacidad",
  termsTitle: "Condiciones de uso",
  refundTitle: "Política de reembolsos",
  cookiesTitle: "Política de cookies",
  licensesTitle: "Licencias",
  effectiveDateLabel: "Fecha de entrada en vigor",
  backHome: "Volver a Bookslot",
  legalNavLabel: "Páginas legales",
  cookieBannerTitle: "Cookies",
  cookieBannerBody:
    "Usamos almacenamiento necesario para que Bookslot funcione. Google Maps Places es opcional para autocompletar direcciones. No usamos analytics ni anuncios.",
  cookieNecessaryOnly: "Solo necesarias",
  cookieAcceptOptional: "Aceptar opcionales",
  cookieCustomize: "Personalizar",
  cookieSaveChoices: "Guardar elección",
  cookiePolicyLink: "Política de cookies",
  cookieMapsLabel: "Sugerencias de dirección",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "No se usa",
  cookieNecessaryLabel: "Necesarias",
  cookieNecessaryAlways: "Siempre activas",
  mapsDisabledHint: "Active las sugerencias de dirección en la configuración de cookies para usar el autocompletado.",
  cookieChangeChoices: "Cambiar la configuración de cookies",
  deleteRequestTitle: "Solicitar eliminación",
  deleteRequestIntro:
    "Si reservó como invitado y no tiene acceso, envíe este formulario. Una persona usará su teléfono para encontrar y borrar registros de Bookslot. Es una solicitud, no una eliminación instantánea.",
  deleteRequestHostLabel: "Sitio del salón (opcional)",
  deleteRequestPhone: "Teléfono",
  deleteRequestName: "Nombre (opcional)",
  deleteRequestMessage: "Mensaje (opcional)",
  deleteRequestSubmit: "Enviar solicitud de eliminación",
  deleteRequestSuccess: "Recibimos su solicitud. Le contactaremos con el número de teléfono que indicó.",
  reportTitle: "Denunciar contenido",
  reportIntro:
    "Use este formulario para informar de derechos de autor, datos personales, contenido ilegal u otros problemas en un sitio de salón. Indique la etiqueta de host del salón o la URL de la página. Bookslot ofrece el software; una persona revisa los avisos y puede despublicar tras la revisión.",
  reportHostLabel: "Etiqueta de host del salón",
  reportUrl: "URL",
  reportKind: "Qué está mal",
  reportKindCopyright: "Derechos de autor",
  reportKindPersonalData: "Datos personales",
  reportKindIllegal: "Contenido ilegal",
  reportKindOther: "Otro",
  reportEmail: "Su correo",
  reportDetails: "Detalles",
  reportSubmit: "Enviar denuncia",
  reportSuccess: "Recibimos su denuncia. Le escribiremos a la dirección indicada.",
  salonOperatorLine: "Este sitio web lo opera {name}. Bookslot proporciona el software de reservas.",
  formErrorRequired: "Rellene los campos obligatorios.",
  formErrorRateLimited: "Demasiadas solicitudes. Inténtelo más tarde.",
  formErrorGeneric: "No se pudo enviar. Inténtelo de nuevo o escriba a support@bookslot.online.",
  uploadResponsibilityNote:
    "Sube solo fotos que te pertenezcan o para las que tengas licencia. Eres responsable de este sitio.",
  privacyBody: [
    "Bookslot lo opera Denys Panasiuk. Contacto: support@bookslot.online. Esta política describe cómo tratamos los datos personales del software Bookslot en bookslot.online. Está redactada para el RGPD, la ePrivacy de la UE y las normas ucranianas de datos personales como base estricta. No afirma que Bookslot cumpla la ley de cada país.",
    "Cuentas de titulares. Cuando se registra como titular de un salón, recogemos nombre, correo, teléfono y contraseña para gestionar su cuenta. Denys Panasiuk es el responsable del tratamiento de los datos de las cuentas de titulares.",
    "Reservas de invitados. Cuando un invitado reserva en el sitio de un salón, guardamos nombre, teléfono, el Instagram opcional y el hueco reservado. El salón es el responsable de esos datos de reserva. Bookslot es el encargado del tratamiento: almacenamos los bytes para que funcionen el calendario y la página.",
    "No usamos píxeles de analítica ni perfiles publicitarios. No recogemos números de tarjeta de pago en las páginas de Bookslot.",
    "No vendemos datos personales. Los destinatarios son el alojamiento, proveedores de correo y SMS, Google Maps solo si hay consentimiento, y Stripe cuando la facturación está en producción. Las reservas de invitados se conservan hasta que el salón elimine al cliente o se purgue la cuenta del titular.",
    "Google Maps Places solo se carga si el titular consiente en la configuración de cookies. El web push solo se envía si la persona permitió el aviso del sistema operativo. Los identificadores de cliente o suscripción de Stripe se guardan cuando la facturación está en producción.",
    "Puede pedir la eliminación en la página Cuenta (titulares), «Eliminar cliente» del salón (fichas que guardó el salón) o /privacy/delete-request para invitados sin inicio de sesión. Acceso y rectificación: support@bookslot.online.",
    "También guardamos el idioma, el tema en localStorage, opcionalmente endpoints de web push y registros del servidor de retención corta (IP, user-agent) por seguridad. Las fichas de clientes del admin pueden incluir correo y nota opcionales. Las cuentas duran hasta la eliminación más 30 días de gracia. El alojamiento puede estar en la UE. Las cuentas Bookslot son para operadores adultos. Los salones no deben recoger datos de menores salvo que un progenitor reserve un servicio infantil a su nombre.",
  ],
  termsBody: [
    "Bookslot es software para que los titulares de salón publiquen un sitio de reservas en un subdominio de bookslot.online. Los invitados reservan en ese sitio del salón. Denys Panasiuk opera el software.",
    "El titular del salón es el editor de su subdominio. Es responsable de fotos, textos, precios, afirmaciones, datos de clientes y de cualquier contenido ilegal o sensible que ponga en ese sitio.",
    "Bookslot no preaprueba, no edita ni selecciona editorialmente el contenido del salón. Si un tercero demanda por ese contenido, la reclamación es contra el titular del salón. El titular indemniza a Denys Panasiuk / Bookslot (honorarios y daños) por el contenido que publicó.",
    "Bookslot puede despublicar o borrar un sitio tras un aviso de contenido ilegal o infractor, sin convertirse en editor de otros sitios.",
    "Para el software en sí, la responsabilidad de Bookslot se limita al importe que el titular pagó a Bookslot en los últimos 12 meses, o a cero mientras no haya pago. Este tope se refiere a caídas y a la herramienta. La muerte, las lesiones personales y el propio fraude de Bookslot no se excluyen.",
    "Los titulares deben poseer o tener licencia de los archivos subidos y no pueden publicar reseñas falsas. Nada de malware, rascado de datos personales ni servicios ilegales. Contacto: support@bookslot.online. La ley aplicable es el lugar de residencia del operador.",
  ],
  refundBody: [
    "Hoy no hay cargos de suscripción. Publicar un sitio no cobra una tarjeta. Enviaremos un correo antes de que empiece la facturación.",
    "El primer cargo pagado tiene un reembolso de 14 días de ese primer pago. Después puede cancelar al final del periodo: el periodo pagado continúa y luego termina. No hay reembolsos prorrateados salvo que la ley lo exija.",
    "Las citas de invitados siguen las reglas del salón, no los reembolsos de Bookslot. Ausencias, calidad del servicio y depósitos que cobre el salón son entre el invitado y el salón.",
  ],
  cookiesBody: [
    "Bookslot usa un conjunto pequeño de almacenamiento necesario y Maps opcional. Analytics no se usa. Ads no se usan.",
    "`at` es una cookie necesaria para la sesión de inicio de sesión.",
    "`app_locale` es una cookie necesaria para el idioma elegido.",
    "`theme` en localStorage es necesario para la apariencia clara, oscura o del sistema.",
    "`bookslot_cookie_consent` en localStorage es necesario para recordar su elección de cookies.",
    "Las cookies OAuth son necesarias si inicia sesión con Google u otro proveedor OAuth.",
    "Google Maps Places es almacenamiento funcional opcional para autocompletar direcciones; solo se carga tras aceptar cookies opcionales.",
    "El web push es un permiso del sistema operativo, no una cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans está bajo la SIL Open Font License y se carga con next/font.",
    "Los iconos Lucide están bajo la licencia ISC.",
    "Las marcas en `public/brand/` pertenecen al operador.",
    "Los visuales de demostración son marcadores originales de Bookslot creados para este producto. Las subidas del salón son del salón: el titular del salón responde de esos archivos.",
    "Next.js y React se usan bajo sus respectivas licencias de código abierto.",
  ],
});

const ptBR = withImprint({
  privacyTitle: "Política de privacidade",
  termsTitle: "Termos de uso",
  refundTitle: "Política de reembolso",
  cookiesTitle: "Política de cookies",
  licensesTitle: "Licenças",
  effectiveDateLabel: "Data de vigência",
  backHome: "Voltar ao Bookslot",
  legalNavLabel: "Páginas jurídicas",
  cookieBannerTitle: "Cookies",
  cookieBannerBody:
    "Usamos armazenamento necessário para o Bookslot funcionar. O Google Maps Places é opcional para autocompletar endereço. Analytics e anúncios não são usados.",
  cookieNecessaryOnly: "Apenas necessárias",
  cookieAcceptOptional: "Aceitar opcionais",
  cookieCustomize: "Personalizar",
  cookieSaveChoices: "Salvar escolhas",
  cookiePolicyLink: "Política de cookies",
  cookieMapsLabel: "Sugestões de endereço",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Não usado",
  cookieNecessaryLabel: "Necessárias",
  cookieNecessaryAlways: "Sempre ativas",
  mapsDisabledHint: "Ative as sugestões de endereço nas configurações de cookies para usar o preenchimento automático.",
  cookieChangeChoices: "Alterar configurações de cookies",
  deleteRequestTitle: "Pedir exclusão",
  deleteRequestIntro:
    "Se você agendou como convidado e não tem login, envie este formulário. Uma pessoa usará seu telefone para encontrar e apagar registros do Bookslot. Isto é um pedido, não uma exclusão instantânea.",
  deleteRequestHostLabel: "Site do salão (opcional)",
  deleteRequestPhone: "Telefone",
  deleteRequestName: "Nome (opcional)",
  deleteRequestMessage: "Mensagem (opcional)",
  deleteRequestSubmit: "Enviar pedido de exclusão",
  deleteRequestSuccess: "Recebemos o seu pedido. Entraremos em contato pelo telefone informado.",
  reportTitle: "Denunciar conteúdo",
  reportIntro:
    "Use este formulário para relatar direitos autorais, dados pessoais, conteúdo ilegal ou outros problemas em um site de salão. Informe o rótulo de host do salão ou a URL da página. O Bookslot fornece o software; uma pessoa analisa os avisos e pode despublicar após a revisão.",
  reportHostLabel: "Rótulo de host do salão",
  reportUrl: "URL",
  reportKind: "O que está errado",
  reportKindCopyright: "Direitos autorais",
  reportKindPersonalData: "Dados pessoais",
  reportKindIllegal: "Conteúdo ilegal",
  reportKindOther: "Outro",
  reportEmail: "Seu e-mail",
  reportDetails: "Detalhes",
  reportSubmit: "Enviar denúncia",
  reportSuccess: "Recebemos a sua denúncia. Escreveremos para o endereço informado.",
  salonOperatorLine: "Este site é operado por {name}. O Bookslot fornece o software de reservas.",
  formErrorRequired: "Preencha os campos obrigatórios.",
  formErrorRateLimited: "Muitos pedidos. Tente novamente mais tarde.",
  formErrorGeneric: "Não foi possível enviar. Tente de novo ou escreva para support@bookslot.online.",
  uploadResponsibilityNote:
    "Envie apenas fotos que você possui ou para as quais tem licença. Você é responsável por este site.",
  privacyBody: [
    "O Bookslot é operado por Denys Panasiuk. Contato: support@bookslot.online. Esta política descreve como tratamos dados pessoais do software Bookslot em bookslot.online. Foi redigida para o GDPR, a ePrivacy da UE e as regras ucranianas de dados pessoais como base rigorosa. Não afirma que o Bookslot está em conformidade em todos os países.",
    "Contas de titulares. Ao se cadastrar como dono de salão, coletamos nome, e-mail, telefone e senha para administrar sua conta. Denys Panasiuk é o controlador dos dados das contas de titulares.",
    "Reservas de convidados. Quando um convidado reserva no site de um salão, guardamos nome, telefone, o Instagram opcional e o horário reservado. O salão é o controlador desses dados de reserva. O Bookslot é o operador/processador: armazenamos os bytes para o calendário e a página funcionarem.",
    "Não usamos pixels de analytics nem perfis publicitários. Não coletamos números de cartão de pagamento nas páginas do Bookslot.",
    "Não vendemos dados pessoais. Os destinatários são a hospedagem, provedores de e-mail e SMS, Google Maps só se houver consentimento, e Stripe quando a cobrança estiver no ar. As reservas de convidados ficam guardadas até o salão excluir o cliente ou a conta do titular ser apagada em definitivo.",
    "O Google Maps Places só carrega se o titular consentir nas configurações de cookies. O web push só é enviado se a pessoa permitiu o aviso do sistema operacional. Identificadores de cliente ou assinatura Stripe são guardados quando a cobrança estiver no ar.",
    "Você pode pedir exclusão pela página Conta (titulares), «Excluir cliente» no salão (fichas que o salão salvou) ou /privacy/delete-request para convidados sem sessão. Acesso e correção: support@bookslot.online.",
    "Também guardamos o idioma, o tema no localStorage, opcionalmente endpoints de web push e logs de servidor de retenção curta (IP, user-agent) para segurança. Fichas de clientes no admin podem incluir e-mail e nota opcionais. As contas duram até a exclusão mais 30 dias de carência. A hospedagem pode ficar na UE. Contas Bookslot são para operadores adultos. Salões não devem coletar dados de crianças além de um responsável reservar um serviço infantil no próprio nome.",
  ],
  termsBody: [
    "O Bookslot é software para donos de salão publicarem um site de reservas em um subdomínio de bookslot.online. Convidados reservam nesse site do salão. Denys Panasiuk opera o software.",
    "O dono do salão é o editor do próprio subdomínio. Ele responde por fotos, textos, preços, alegações, dados de clientes e qualquer conteúdo ilegal ou sensível nesse site.",
    "O Bookslot não pré-aprova, não edita nem seleciona editorialmente o conteúdo do salão. Se um terceiro processar por esse conteúdo, a pretensão é contra o dono do salão. O dono indeniza Denys Panasiuk / Bookslot (honorários e danos) pelo conteúdo que publicou.",
    "O Bookslot pode despublicar ou apagar um site após um aviso de conteúdo ilegal ou infrator, sem se tornar editor de outros sites.",
    "Para o software em si, a responsabilidade do Bookslot fica limitada ao valor que o titular pagou ao Bookslot nos últimos 12 meses, ou zero enquanto não houver pagamento. Esse teto diz respeito a interrupções e à ferramenta. Morte, lesões corporais e fraude do próprio Bookslot não são excluídas.",
    "Os titulares devem possuir ou ter licença dos arquivos enviados e não podem publicar avaliações falsas. Sem malware, sem coleta de dados pessoais, sem serviços ilegais. Contato: support@bookslot.online. A lei aplicável é o local de residência do operador.",
  ],
  refundBody: [
    "Hoje não há cobranças de assinatura. Publicar um site não debita cartão. Enviaremos um e-mail antes de a cobrança começar.",
    "A primeira cobrança paga tem reembolso de 14 dias dessa primeira cobrança. Depois disso, você pode cancelar no fim do período: o período pago continua e então encerra. Não há reembolso proporcional, salvo quando a lei exigir.",
    "Os horários de convidados seguem as regras do salão, não os reembolsos do Bookslot. Faltas, qualidade do serviço e depósitos cobrados pelo salão são entre o convidado e o salão.",
  ],
  cookiesBody: [
    "O Bookslot usa um conjunto pequeno de armazenamento necessário e Maps opcional. Analytics não é usado. Ads não são usados.",
    "`at` é um cookie necessário para a sessão de login.",
    "`app_locale` é um cookie necessário para o idioma escolhido.",
    "`theme` no localStorage é necessário para a aparência clara, escura ou do sistema.",
    "`bookslot_cookie_consent` no localStorage é necessário para lembrar sua escolha de cookies.",
    "Cookies OAuth são necessários se você entrar com Google ou outro provedor OAuth.",
    "Google Maps Places é armazenamento funcional opcional para autocompletar endereço, carregado só depois de aceitar cookies opcionais.",
    "Web push é uma permissão do sistema operacional, não um cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans está sob a SIL Open Font License e é carregada via next/font.",
    "Os ícones Lucide estão sob a licença ISC.",
    "As marcas em `public/brand/` pertencem ao operador.",
    "Os visuais de demonstração são espaços reservados originais do Bookslot criados para este produto. Os envios do salão são do salão: o dono do salão responde por esses arquivos.",
    "Next.js e React são usados sob as respectivas licenças de código aberto.",
  ],
});

const cs = withImprint({
  privacyTitle: "Zásady ochrany soukromí",
  termsTitle: "Podmínky použití",
  refundTitle: "Zásady vrácení peněz",
  cookiesTitle: "Zásady cookies",
  licensesTitle: "Licence",
  effectiveDateLabel: "Datum účinnosti",
  backHome: "Zpět na Bookslot",
  legalNavLabel: "Právní stránky",
  cookieBannerTitle: "Cookies",
  cookieBannerBody:
    "Používáme nezbytné úložiště, aby Bookslot fungoval. Google Maps Places je volitelné pro doplňování adres. Analytics a reklamy se nepoužívají.",
  cookieNecessaryOnly: "Pouze nezbytné",
  cookieAcceptOptional: "Přijmout volitelné",
  cookieCustomize: "Přizpůsobit",
  cookieSaveChoices: "Uložit volbu",
  cookiePolicyLink: "Zásady cookies",
  cookieMapsLabel: "Návrhy adresy",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Nepoužívá se",
  cookieNecessaryLabel: "Nezbytné",
  cookieNecessaryAlways: "Vždy zapnuto",
  mapsDisabledHint: "Zapněte návrhy adresy v nastavení cookies, abyste mohli používat doplňování.",
  cookieChangeChoices: "Změnit nastavení cookies",
  deleteRequestTitle: "Žádost o výmaz",
  deleteRequestIntro:
    "Pokud jste si rezervovali jako host bez přihlášení, odešlete tento formulář. Člověk použije vaše telefonní číslo k nalezení a smazání záznamů Bookslot. Jde o žádost, ne o okamžitý výmaz.",
  deleteRequestHostLabel: "Web salonu (volitelné)",
  deleteRequestPhone: "Telefon",
  deleteRequestName: "Jméno (volitelné)",
  deleteRequestMessage: "Zpráva (volitelné)",
  deleteRequestSubmit: "Odeslat žádost o výmaz",
  deleteRequestSuccess: "Žádost jsme přijali. Ozveme se na telefonní číslo, které jste uvedli.",
  reportTitle: "Nahlásit obsah",
  reportIntro:
    "Tímto formulářem nahlaste autorská práva, osobní údaje, nezákonný nebo jiný problematický obsah na webu salonu. Uveďte hostitele salonu nebo URL stránky. Bookslot poskytuje software; člověk oznámení posoudí a po kontrole může zrušit zveřejnění.",
  reportHostLabel: "Hostitel salonu",
  reportUrl: "URL",
  reportKind: "Co je špatně",
  reportKindCopyright: "Autorská práva",
  reportKindPersonalData: "Osobní údaje",
  reportKindIllegal: "Nezákonný obsah",
  reportKindOther: "Jiné",
  reportEmail: "Váš e-mail",
  reportDetails: "Podrobnosti",
  reportSubmit: "Odeslat hlášení",
  reportSuccess: "Hlášení jsme přijali. Napíšeme na uvedenou adresu.",
  salonOperatorLine: "Tento web provozuje {name}. Bookslot poskytuje rezervační software.",
  formErrorRequired: "Vyplňte povinná pole.",
  formErrorRateLimited: "Příliš mnoho požadavků. Zkuste to později.",
  formErrorGeneric: "Odeslání se nezdařilo. Zkuste to znovu nebo napište na support@bookslot.online.",
  uploadResponsibilityNote:
    "Nahrávejte jen fotky, které vlastníte nebo k nimž máte licenci. Za tento web odpovídáte vy.",
  privacyBody: [
    "Bookslot provozuje Denys Panasiuk. Kontakt: support@bookslot.online. Tyto zásady popisují, jak zpracováváme osobní údaje softwaru Bookslot na bookslot.online. Jsou napsány pro GDPR, ePrivacy EU a ukrajinská pravidla o osobních údajích jako přísný základ. Nejde o tvrzení, že Bookslot splňuje právo každé země.",
    "Účty majitelů. Při registraci jako majitel salonu shromažďujeme jméno, e-mail, telefon a heslo, abychom vedli váš účet. Denys Panasiuk je správcem údajů účtů majitelů.",
    "Rezervace hostů. Když si host rezervuje na webu salonu, ukládáme jméno, telefon, volitelný Instagram a termín. Salon je správcem těchto rezervačních údajů. Bookslot je zpracovatel: ukládáme bajty, aby fungovaly kalendář a stránka.",
    "Nepoužíváme analytické pixely ani reklamní profily. Na stránkách Bookslot nesbíráme čísla platebních karet.",
    "Osobní údaje neprodáváme. Příjemci jsou hosting, poskytovatelé e-mailu a SMS, Google Maps jen se souhlasem a Stripe, až když je fakturace živá. Rezervace hostů se uchovávají, dokud salon nesmaže klienta nebo dokud není účet majitele trvale vymazán.",
    "Google Maps Places se načte jen pokud majitel souhlasí v nastavení cookies. Web push se odesílá jen pokud osoba povolila výzvu operačního systému. Identifikátory zákazníka nebo předplatného Stripe se ukládají, až když je fakturace živá.",
    "O výmaz můžete požádat na stránce Účet (majitelé), «Smazat klienta» v salonu (záznamy, které salon uložil) nebo /privacy/delete-request pro hosty bez přihlášení. Přístup a oprava: support@bookslot.online.",
    "Ukládáme také jazyk, motiv v localStorage, volitelně endpointy web push a krátkodobé serverové protokoly (IP, user-agent) kvůli bezpečnosti. Záznamy klientů v administraci mohou obsahovat volitelný e-mail a poznámku. Účty trvají do smazání plus 30 dní ochranné lhůty. Hosting může být v EU. Účty Bookslot jsou pro dospělé provozovatele. Salony nesmějí sbírat údaje dětí, kromě rezervace dětské služby na jméno rodiče.",
  ],
  termsBody: [
    "Bookslot je software, kterým majitelé salonů zveřejňují rezervační web na subdoméně bookslot.online. Hosté si rezervují na webu salonu. Software provozuje Denys Panasiuk.",
    "Majitel salonu je vydavatelem své subdomény. Odpovídá za fotografie, texty, ceny, tvrzení, údaje klientů a jakýkoli nezákonný nebo citlivý obsah na tomto webu.",
    "Bookslot obsah salonu předem neschvaluje, needituje ani redakčně nevybírá. Pokud se třetí strana soudí kvůli tomuto obsahu, nárok směřuje na majitele salonu. Majitel odškodní Denyse Panasiuka / Bookslot (právní náklady a škody) za obsah, který zveřejnil.",
    "Bookslot může web po oznámení o nezákonném nebo porušujícím obsahu stáhnout z publikace nebo smazat, aniž by se stal vydavatelem jiných webů.",
    "Odpovědnost za samotný software je omezena na částku, kterou majitel zaplatil Bookslotu za posledních 12 měsíců, nebo na nulu, dokud nic neplatí. Tento strop se týká výpadků a nástroje. Smrt, újma na zdraví a vlastní podvod Bookslotu se nevylučují.",
    "Majitelé musí soubory vlastnit nebo mít licenci a nesmějí zveřejňovat falešné recenze. Žádný malware, žádné stahování osobních údajů, žádné nezákonné služby. Kontakt: support@bookslot.online. Rozhodné právo je místo bydliště provozovatele.",
  ],
  refundBody: [
    "Dnes se neúčtují žádné předplatné poplatky. Zveřejnění webu nestrhává kartu. Před zahájením fakturace pošleme e-mail.",
    "První zaplacená platba má 14denní vrácení peněz právě této první platby. Poté můžete zrušit na konci období: zaplacené období pokračuje a pak skončí. Poměrné refundace nejsou, ledaže to vyžaduje kogentní právo.",
    "Návštěvy hostů se řídí pravidly salonu, ne refundacemi Bookslotu. Nedostavení, kvalita služby a případné zálohy salonu jsou mezi hostem a salonem.",
  ],
  cookiesBody: [
    "Bookslot používá malou sadu nezbytného úložiště a volitelně Maps. Analytics se nepoužívá. Ads se nepoužívají.",
    "`at` je nezbytná cookie pro přihlašovací relaci.",
    "`app_locale` je nezbytná cookie pro zvolený jazyk.",
    "`theme` v localStorage je nezbytný pro světlý, tmavý nebo systémový vzhled.",
    "`bookslot_cookie_consent` v localStorage je nezbytný, aby si pamatoval vaši volbu cookies.",
    "OAuth cookies jsou nezbytné, pokud se přihlásíte přes Google nebo jiného poskytovatele OAuth.",
    "Google Maps Places je volitelné funkční úložiště pro doplňování adres; načte se až po přijetí volitelných cookies.",
    "Web push je oprávnění operačního systému, nikoli cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans je licencován pod SIL Open Font License a načítá se přes next/font.",
    "Ikony Lucide jsou licencovány pod licencí ISC.",
    "Značky v `public/brand/` patří provozovateli.",
    "Demo vizuály jsou původní zástupné prvky Bookslot vytvořené pro tento produkt. Nahrávky salonu patří salonu: za tyto soubory odpovídá majitel salonu.",
    "Next.js a React se používají pod svými open-source licencemi.",
  ],
});

const pl = withImprint({
  privacyTitle: "Polityka prywatności",
  termsTitle: "Warunki korzystania",
  refundTitle: "Polityka zwrotów",
  cookiesTitle: "Polityka plików cookie",
  licensesTitle: "Licencje",
  effectiveDateLabel: "Data wejścia w życie",
  backHome: "Wróć do Bookslot",
  legalNavLabel: "Strony prawne",
  cookieBannerTitle: "Pliki cookie",
  cookieBannerBody:
    "Używamy niezbędnego magazynu, aby Bookslot działał. Google Maps Places jest opcjonalny do uzupełniania adresu. Analytics i reklamy nie są używane.",
  cookieNecessaryOnly: "Tylko niezbędne",
  cookieAcceptOptional: "Zaakceptuj opcjonalne",
  cookieCustomize: "Dostosuj",
  cookieSaveChoices: "Zapisz wybór",
  cookiePolicyLink: "Polityka plików cookie",
  cookieMapsLabel: "Podpowiedzi adresu",
  cookieAnalyticsLabel: "Analytics",
  cookieAdsLabel: "Ads",
  cookieNotUsed: "Nie używane",
  cookieNecessaryLabel: "Niezbędne",
  cookieNecessaryAlways: "Zawsze włączone",
  mapsDisabledHint: "Włącz podpowiedzi adresu w ustawieniach cookie, aby korzystać z autouzupełniania.",
  cookieChangeChoices: "Zmień ustawienia cookie",
  deleteRequestTitle: "Wniosek o usunięcie",
  deleteRequestIntro:
    "Jeśli rezerwowałeś jako gość bez logowania, wyślij ten formularz. Osoba użyje Twojego numeru telefonu, aby znaleźć i usunąć zapisy Bookslot. To wniosek, nie natychmiastowe usunięcie.",
  deleteRequestHostLabel: "Strona salonu (opcjonalnie)",
  deleteRequestPhone: "Telefon",
  deleteRequestName: "Imię (opcjonalnie)",
  deleteRequestMessage: "Wiadomość (opcjonalnie)",
  deleteRequestSubmit: "Wyślij wniosek o usunięcie",
  deleteRequestSuccess: "Otrzymaliśmy wniosek. Skontaktujemy się pod podanym numerem telefonu.",
  reportTitle: "Zgłoś treść",
  reportIntro:
    "Użyj tego formularza, aby zgłosić prawa autorskie, dane osobowe, nielegalną lub inną problematyczną treść na stronie salonu. Podaj etykietę hosta salonu albo URL strony. Bookslot dostarcza oprogramowanie; osoba rozpatruje zgłoszenia i może wycofać publikację po przeglądzie.",
  reportHostLabel: "Etykieta hosta salonu",
  reportUrl: "URL",
  reportKind: "Co jest nie tak",
  reportKindCopyright: "Prawa autorskie",
  reportKindPersonalData: "Dane osobowe",
  reportKindIllegal: "Nielegalna treść",
  reportKindOther: "Inne",
  reportEmail: "Twój e-mail",
  reportDetails: "Szczegóły",
  reportSubmit: "Wyślij zgłoszenie",
  reportSuccess: "Otrzymaliśmy zgłoszenie. Napiszemy na podany adres.",
  salonOperatorLine: "Tę stronę prowadzi {name}. Bookslot dostarcza oprogramowanie do rezerwacji.",
  formErrorRequired: "Wypełnij wymagane pola.",
  formErrorRateLimited: "Zbyt wiele żądań. Spróbuj później.",
  formErrorGeneric: "Nie udało się wysłać. Spróbuj ponownie lub napisz na support@bookslot.online.",
  uploadResponsibilityNote:
    "Przesyłaj tylko zdjęcia, które posiadasz lub na które masz licencję. Odpowiadasz za tę stronę.",
  privacyBody: [
    "Bookslot prowadzi Denys Panasiuk. Kontakt: support@bookslot.online. Ta polityka opisuje, jak przetwarzamy dane osobowe oprogramowania Bookslot na bookslot.online. Jest napisana pod RODO, ePrivacy UE i ukraińskie przepisy o danych osobowych jako rygorystyczną podstawę. To nie jest oświadczenie, że Bookslot jest zgodny z prawem każdego kraju.",
    "Konta właścicieli. Gdy rejestrujesz się jako właściciel salonu, zbieramy imię, e-mail, telefon i hasło, aby prowadzić konto. Denys Panasiuk jest administratorem danych kont właścicieli.",
    "Rezerwacje gości. Gdy gość rezerwuje na stronie salonu, zapisujemy imię, telefon, opcjonalny Instagram i slot. Salon jest administratorem tych danych rezerwacji. Bookslot jest podmiotem przetwarzającym: przechowujemy bajty, aby działały kalendarz i strona.",
    "Nie używamy pikseli analitycznych ani profili reklamowych. Nie zbieramy numerów kart płatniczych na stronach Bookslot.",
    "Nie sprzedajemy danych osobowych. Odbiorcami są hosting, dostawcy e-mail i SMS, Google Maps tylko za zgodą oraz Stripe, gdy rozliczenia są już włączone. Rezerwacje gości są przechowywane, dopóki salon nie usunie klienta albo konto właściciela nie zostanie trwale wyczyszczone.",
    "Google Maps Places ładuje się tylko jeśli właściciel wyrazi zgodę w ustawieniach cookie. Web push jest wysyłany tylko jeśli osoba zezwoliła na monit systemu operacyjnego. Identyfikatory klienta lub subskrypcji Stripe są zapisywane, gdy rozliczenia są już włączone.",
    "Możesz poprosić o usunięcie na stronie Konto (właściciele), «Usuń klienta» w salonie (karty zapisane przez salon) lub /privacy/delete-request dla gości bez logowania. Dostęp i sprostowanie: support@bookslot.online.",
    "Przechowujemy też język, motyw w localStorage, opcjonalnie endpointy web push oraz krótkie logi serwera (IP, user-agent) ze względów bezpieczeństwa. Karty klientów w panelu mogą zawierać opcjonalny e-mail i notatkę. Konta trwają do usunięcia plus 30 dni okresu karencji. Hosting może być w UE. Konta Bookslot są dla pełnoletnich operatorów. Salony nie powinny zbierać danych dzieci poza rezerwacją usługi dziecięcej na nazwisko rodzica.",
  ],
  termsBody: [
    "Bookslot to oprogramowanie, dzięki któremu właściciele salonów publikują stronę rezerwacji na subdomenie bookslot.online. Goście rezerwują na stronie salonu. Oprogramowanie prowadzi Denys Panasiuk.",
    "Właściciel salonu jest wydawcą swojej subdomeny. Odpowiada za zdjęcia, teksty, ceny, oświadczenia, dane klientów oraz wszelkie nielegalne lub wrażliwe treści na tej stronie.",
    "Bookslot nie wstępnie zatwierdza, nie edytuje i nie dobiera redakcyjnie treści salonu. Jeśli strona trzecia pozywa z powodu tych treści, roszczenie kieruje się do właściciela salonu. Właściciel zwalnia Denysa Panasiuka / Bookslot (koszty prawne i szkody) z odpowiedzialności za opublikowane przez siebie treści.",
    "Bookslot może wycofać publikację lub usunąć stronę po zawiadomieniu o nielegalnej lub naruszającej prawa treści, nie stając się wydawcą innych stron.",
    "Odpowiedzialność za samo oprogramowanie jest ograniczona do kwoty, którą właściciel zapłacił Bookslot w ciągu ostatnich 12 miesięcy, albo do zera, dopóki nic nie zapłacono. Ten limit dotyczy awarii i narzędzia. Śmierć, uszczerbek na zdrowiu i własne oszustwo Bookslot nie są wyłączone.",
    "Właściciele muszą posiadać pliki lub mieć licencję i nie mogą publikować fałszywych opinii. Zakazane jest złośliwe oprogramowanie, zbieranie danych osobowych i nielegalne usługi. Kontakt: support@bookslot.online. Prawem właściwym jest miejsce zamieszkania operatora.",
  ],
  refundBody: [
    "Dziś nie ma opłat abonamentowych. Opublikowanie strony nie obciąża karty. Wyślemy e-mail, zanim rozpocznie się rozliczanie.",
    "Pierwsza płatna opłata ma 14-dniowy zwrot właśnie tej pierwszej płatności. Potem można anulować na koniec okresu: opłacony okres trwa, potem się kończy. Nie ma zwrotów proporcjonalnych, chyba że wymaga tego bezwzględnie obowiązujące prawo.",
    "Wizyty gości podlegają zasadom salonu, nie zwrotom Bookslot. Niestawiennictwo, jakość usługi i zaliczki salonu są sprawą gościa i salonu.",
  ],
  cookiesBody: [
    "Bookslot używa niewielkiego zestawu niezbędnego magazynu i opcjonalnie Maps. Analytics nie jest używany. Ads nie są używane.",
    "`at` to niezbędny plik cookie sesji logowania.",
    "`app_locale` to niezbędny plik cookie wybranego języka.",
    "`theme` w localStorage jest niezbędny dla jasnego, ciemnego lub systemowego wyglądu.",
    "`bookslot_cookie_consent` w localStorage jest niezbędny, aby zapamiętać Twój wybór cookie.",
    "Pliki cookie OAuth są niezbędne, jeśli logujesz się przez Google lub innego dostawcę OAuth.",
    "Google Maps Places to opcjonalny magazyn funkcjonalny do uzupełniania adresu; ładuje się dopiero po akceptacji opcjonalnych cookie.",
    "Web push to uprawnienie systemu operacyjnego, nie plik cookie.",
  ],
  licensesBody: [
    "Plus Jakarta Sans jest na licencji SIL Open Font License i ładowany przez next/font.",
    "Ikony Lucide są na licencji ISC.",
    "Znaki w `public/brand/` należą do operatora.",
    "Materiały demo to oryginalne placeholdery Bookslot stworzone dla tego produktu. Wgrane pliki salonu należą do salonu: za te pliki odpowiada właściciel salonu.",
    "Next.js i React są używane na swoich licencjach open source.",
  ],
});

const byLocale: Record<AppLocale, LegalCopy> = {
  uk,
  ru,
  en,
  de,
  fr,
  es,
  "pt-BR": ptBR,
  cs,
  pl,
};

export function legalStrings(locale: AppLocale): LegalCopy {
  return byLocale[locale] ?? byLocale.en;
}

export const LEGAL_COPYRIGHT_YEAR = 2026;

export function salonFooterCopy(title: string, locale: AppLocale, year = LEGAL_COPYRIGHT_YEAR) {
  return {
    copyright: `© ${year} ${title}`,
    operatorLine: legalStrings(locale).salonOperatorLine.replaceAll("{name}", title),
  };
}

export function legalLocaleFromRequest(
  acceptLanguage: string | null,
  localeCookie?: string,
  authToken?: string | null,
): AppLocale {
  return detectPreferredLocale(
    acceptLanguage,
    localeCookie,
    readLocaleFromToken(authToken),
  );
}
