import type { AppLocale } from "./locales";

export type PlatformClaimCopy = {
  listTitle: string;
  listSubtitle: string;
  newCta: string;
  tabQueue: string;
  tabClaimed: string;
  statusDraft: string;
  statusWaiting: string;
  statusExpired: string;
  statusClaimed: string;
  linkValidUntil: string;
  linkExpiredOn: string;
  copyPack: string;
  openStorefront: string;
  editSite: string;
  rotate: string;
  actionFinish: string;
  actionCopy: string;
  actionRenew: string;
  actionOpen: string;
  backToList: string;
  loadingList: string;
  closePack: string;
  emptyTitle: string;
  emptyBody: string;
  emptyClaimed: string;
  loadError: string;
  retry: string;
  hostLabel: string;
  hostHint: string;
  hostTaken: string;
  hostFree: string;
  hostChecking: string;
  displayName: string;
  city: string;
  createSubmit: string;
  copyTitle: string;
  copySubtitle: string;
  storefrontLinkLabel: string;
  claimLinkLabel: string;
  claimLinkHint: string;
  copyWhatsApp: string;
  copied: string;
  rotateConfirm: string;
  rotateSubmit: string;
  navProspects: string;
  noSalonTitle: string;
  noSalonCta: string;
  supportBanner: string;
  supportBack: string;
  publishCta: string;
  actionPublish: string;
  publishFailed: string;
  publishNeedServices: string;
  unpublishedBanner: string;
  servicesTitle: string;
  serviceName: string;
  servicePrice: string;
  save: string;
  bookingConfirmBlockedHint: string;
  claimTitle: string;
  claimSubtitle: string;
  tokenDeadline: string;
  registerCta: string;
  loginCta: string;
  claiming: string;
  success: string;
  registerTitle: string;
  registerSubtitle: string;
  expiredTitle: string;
  expiredBody: string;
  claimedTitle: string;
  claimedBody: string;
  alreadyOwnedTitle: string;
  alreadyOwnedBody: string;
  invalidTitle: string;
  invalidBody: string;
  inAppBrowserTitle: string;
  inAppBrowserBody: string;
  openAdmin: string;
  whatsappPack: string;
};

const bookingConfirmBlockedHintByLocale: Record<AppLocale, string> = {
  uk: "Це лише демо — запис нікуди не потрапить, доки ви не активуєте сайт.",
  ru: "Это только демо — запись никуда не попадёт, пока вы не активируете сайт.",
  en: "Demo only — nothing is saved until you activate the site.",
  de: "Nur eine Demo — der Termin wird nicht gespeichert, bis Sie die Website aktivieren.",
  fr: "Démo uniquement — la réservation n'est enregistrée nulle part tant que vous n'activez pas le site.",
  es: "Solo es una demo: la reserva no se guarda hasta que actives el sitio.",
  "pt-BR": "É só uma demonstração — a reserva não é salva até você ativar o site.",
  cs: "Jen ukázka — rezervace se nikam neuloží, dokud web neaktivujete.",
  pl: "To tylko demo — wizyta nigdzie się nie zapisze, dopóki nie aktywujesz strony.",
};

const en: PlatformClaimCopy = {
  listTitle: "Client sites",
  listSubtitle: "Build the site, send two links. The client claims it.",
  newCta: "New site",
  tabQueue: "Queue",
  tabClaimed: "Handed over",
  statusDraft: "Draft",
  statusWaiting: "Waiting for client",
  statusExpired: "Link expired",
  statusClaimed: "Claimed",
  linkValidUntil: "Link valid until {date}",
  linkExpiredOn: "Link expired {date}",
  copyPack: "Show to client",
  openStorefront: "Open storefront",
  editSite: "Configure site",
  rotate: "New link",
  actionFinish: "Continue",
  actionCopy: "Copy message",
  actionRenew: "New link",
  actionOpen: "Open site",
  backToList: "All sites",
  loadingList: "Loading sites…",
  closePack: "Close",
  emptyTitle: "No client sites yet.",
  emptyBody: "Create the first site, then send the client two links: one to view it, one to claim it.",
  emptyClaimed: "No claimed sites.",
  loadError: "Could not load the queue.",
  retry: "Try again",
  hostLabel: "Site address",
  hostHint: "Use the real brand, e.g. marianails. The address cannot be renamed after claim.",
  hostTaken: "{label}.bookslot.online is already taken. Pick another address.",
  hostFree: "{label}.bookslot.online is free.",
  hostChecking: "Checking address…",
  displayName: "Studio name",
  city: "City",
  createSubmit: "Create draft",
  copyTitle: "Two links for chat",
  copySubtitle: "First is to view the site. Second is to claim it. Do not put the second link on Instagram.",
  storefrontLinkLabel: "Site",
  claimLinkLabel: "Claim site",
  claimLinkHint: "Link valid until {date} (14 days). The site will not disappear after that.",
  copyWhatsApp: "Copy message",
  copied: "Copied",
  rotateConfirm: "The old link will stop working. Copy the new one into chat.",
  rotateSubmit: "Issue a new link",
  navProspects: "Prospects",
  noSalonTitle: "This is the studio admin. Your account has no salon.",
  noSalonCta: "Go to prospect queue",
  supportBanner: "You are building {host}.bookslot.online. The client has not claimed it.",
  supportBack: "Client sites",
  publishCta: "Put the storefront online",
  actionPublish: "Publish",
  publishFailed: "Could not publish. Try again.",
  publishNeedServices: "Add at least one service with a name and price (Services), then publish.",
  unpublishedBanner: "The client cannot see this URL until you publish it.",
  servicesTitle: "Three services with prices",
  serviceName: "Service",
  servicePrice: "Price",
  save: "Save",
  bookingConfirmBlockedHint: bookingConfirmBlockedHintByLocale.en,
  claimTitle: "Claim {title}",
  claimSubtitle: "{host}.bookslot.online is ready. Create an account and the admin becomes yours.",
  tokenDeadline: "You can claim this site until {date}. This is not the paid trial.",
  registerCta: "Create account",
  loginCta: "I already have an account",
  claiming: "Linking the site to your account…",
  success: "The site is yours. Opening admin.",
  registerTitle: "An account to claim your site",
  registerSubtitle: "The site is already built. Just name, email, and password.",
  expiredTitle: "This link has expired",
  expiredBody: "The site is still online, but the link was valid for 14 days. Message us in chat for a new one.",
  claimedTitle: "This site is already claimed",
  claimedBody: "Someone already linked this site to an account. If it was you, just log in.",
  alreadyOwnedTitle: "This account already has a site",
  alreadyOwnedBody: "Bookslot is one salon per account. Sign in with another email, or message us.",
  invalidTitle: "This link is incomplete",
  invalidBody: "Open the full link from chat. You do not type a code.",
  inAppBrowserTitle: "You are inside Instagram",
  inAppBrowserBody: "Sign-in and email often break here. Tap ⋯ and Open in Safari (or Chrome).",
  openAdmin: "Open admin",
  whatsappPack:
    "Hello.\n\nI built a site for you — and yes, it's completely free.\n\nI know my account has 0 followers, but I promise this isn't a scam or anything like that.\n\nThe site is here:\n{storefrontUrl}\n\nYour clients can pick and book the services you offer. In the admin panel you'll see a calendar with bookings, and more from there.\n\nAdmin access, then you can tailor the site to you:\n{claimUrl}\n\nIf you have questions or find a bug, just message me.",
};

const uk: PlatformClaimCopy = {
  listTitle: "Сайти для клієнтів",
  listSubtitle: "Зберіть сайт, надішліть дві ссилки. Клієнт забирає його собі.",
  newCta: "Новий сайт",
  tabQueue: "Черга",
  tabClaimed: "Передані",
  statusDraft: "Чернетка",
  statusWaiting: "Чекає клієнта",
  statusExpired: "Лінк скінчився",
  statusClaimed: "Забрано",
  linkValidUntil: "Лінк діє до {date}",
  linkExpiredOn: "Лінк скінчився {date}",
  copyPack: "Показати клієнту",
  openStorefront: "Відкрити вітрину",
  editSite: "Налаштувати сайт",
  rotate: "Новий лінк",
  actionFinish: "Продовжити",
  actionCopy: "Скопіювати повідомлення",
  actionRenew: "Новий лінк",
  actionOpen: "Відкрити сайт",
  backToList: "Усі сайти",
  loadingList: "Завантаження сайтів…",
  closePack: "Закрити",
  emptyTitle: "Ще немає сайтів для клієнтів.",
  emptyBody: "Створіть перший сайт, потім надішліть клієнту дві ссилки: одну подивитись, другу забрати собі.",

  emptyClaimed: "Немає забраних сайтів.",
  loadError: "Не вдалося завантажити чергу.",
  retry: "Спробувати ще",
  hostLabel: "Адреса сайту",
  hostHint: "Одразу нормальна назва бренду, наприклад marianails. Після передачі адресу не змінюємо.",
  hostTaken: "{label}.bookslot.online вже зайнята. Оберіть іншу адресу.",
  hostFree: "{label}.bookslot.online вільна.",
  hostChecking: "Перевіряємо адресу…",
  displayName: "Назва студії",
  city: "Місто",
  createSubmit: "Створити чернетку",
  copyTitle: "Дві ссилки для чату",
  copySubtitle: "Перша — подивитись сайт. Друга — забрати собі. Не кидайте другу в Instagram.",
  storefrontLinkLabel: "Сайт",
  claimLinkLabel: "Забрати сайт",
  claimLinkHint: "Лінк діє до {date} (14 днів). Сайт після цього не зникне.",
  copyWhatsApp: "Скопіювати повідомлення",
  copied: "Скопійовано",
  rotateConfirm: "Старий лінк перестане працювати. Скопіюєте новий у чат.",
  rotateSubmit: "Видати новий лінк",
  navProspects: "Проспекти",
  noSalonTitle: "Це кабінет студії. У вашому акаунті немає салону.",
  noSalonCta: "До черги проспектів",
  supportBanner: "Ви збираєте {host}.bookslot.online. Клієнт ще не забрав сайт.",
  supportBack: "Сайти для клієнтів",
  publishCta: "Відкрити вітрину в інтернеті",
  actionPublish: "Опублікувати",
  publishFailed: "Не вдалося опублікувати. Спробуйте ще раз.",
  publishNeedServices: "Додайте хоча б одну послугу з назвою та ціною (розділ «Послуги»), потім опублікуйте.",
  unpublishedBanner: "Клієнт ще не побачить цей URL — спочатку опублікуйте сайт.",
  servicesTitle: "Три послуги з ціною",
  serviceName: "Послуга",
  servicePrice: "Ціна",
  save: "Зберегти",
  bookingConfirmBlockedHint: bookingConfirmBlockedHintByLocale.uk,
  claimTitle: "Забрати {title}",
  claimSubtitle: "{host}.bookslot.online уже зібраний. Створіть акаунт — і кабінет стане вашим.",
  tokenDeadline: "Забрати цей сайт можна до {date}. Це не пробний період оплати.",
  registerCta: "Створити акаунт",
  loginCta: "У мене вже є акаунт",
  claiming: "Прив’язуємо сайт до акаунта…",
  success: "Сайт ваш. Відкриваємо кабінет.",
  registerTitle: "Акаунт, щоб забрати сайт",
  registerSubtitle: "Сайт уже готовий. Лише ім’я, пошта і пароль.",
  expiredTitle: "Це посилання вже не діє",
  expiredBody: "Сайт на місці, але лінк був дійсний 14 днів. Напишіть нам у чат — надішлемо новий.",
  claimedTitle: "Сайт уже забрали",
  claimedBody: "Хтось уже прив’язав цей сайт до акаунта. Якщо це ви — просто увійдіть.",
  alreadyOwnedTitle: "У цьому акаунті вже є сайт",
  alreadyOwnedBody: "Bookslot зараз — один салон на акаунт. Увійдіть з іншої пошти або напишіть нам.",
  invalidTitle: "Посилання неповне",
  invalidBody: "Відкрийте лінк саме з чату, цілком. Не вводьте нічого вручну.",
  inAppBrowserTitle: "Ви всередині Instagram",
  inAppBrowserBody: "Так часто ламається пошта і вхід. Натисніть ⋯ і «Відкрити в Safari» (або Chrome).",
  openAdmin: "Відкрити кабінет",
  whatsappPack:
    "Доброго дня\n\nЯ зробив для вас сайт — і так, це абсолютно безкоштовно\n\nРозумію, що в мене на акаунті 0 підписників, але обіцяю: це не скам і нічого подібного\n\nСайт тут:\n{storefrontUrl}\n\nЧерез нього клієнти зможуть вибирати й бронювати послуги, які ви надаєте. А ви в адмін-панелі бачитимете календар з бронюваннями і далі зможете користуватись іншими функціями\n\nДоступ до адмін-панелі і можливість підлаштувати сайт під себе:\n{claimUrl}\n\nЯкщо будуть питання або знайдете баг — можете одразу писати мені",
};

const byLocale: Partial<Record<AppLocale, PlatformClaimCopy>> = {
  en,
  uk,
  ru: uk,
};

export function platformClaimStrings(locale: AppLocale): PlatformClaimCopy {
  const base = byLocale[locale] ?? uk;
  return {
    ...base,
    bookingConfirmBlockedHint:
      bookingConfirmBlockedHintByLocale[locale] ?? bookingConfirmBlockedHintByLocale.en,
  };
}

export function formatClaimDate(template: string, date: string): string {
  return template.replace("{date}", date);
}

export function whatsappPack(template: string, storefrontUrl: string, claimUrl: string): string {
  return template.replace("{storefrontUrl}", storefrontUrl).replace("{claimUrl}", claimUrl);
}
