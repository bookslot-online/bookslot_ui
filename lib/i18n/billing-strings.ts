import type { AppLocale } from "./locales";
import type { BookslotBillingStatus } from "@/lib/bookslot/billingApi";

export type BillingCopy = {
  title: string;
  planName: string;
  statusTrial: string;
  statusActive: string;
  statusPastDue: string;
  statusUnpaid: string;
  statusCanceled: string;
  statusNone: string;
  statusComped: string;
  daysLeft: string;
  payNow: string;
  manage: string;
  checkoutMissing: string;
  publishFirst: string;
  success: string;
  cancelReturn: string;
  loadError: string;
  bannerTrial: string;
  bannerUnpaid: string;
  bannerPastDue: string;
};

const en: BillingCopy = {
  title: "Billing",
  planName: "Bookslot monthly",
  statusTrial: "Trial",
  statusActive: "Active",
  statusPastDue: "Past due",
  statusUnpaid: "Unpaid",
  statusCanceled: "Canceled",
  statusNone: "Not published",
  statusComped: "Complimentary",
  daysLeft: "{n} days left",
  payNow: "Pay now",
  manage: "Manage billing",
  checkoutMissing: "Checkout is not configured yet. Try again later.",
  publishFirst: "Publish your site first to start the trial.",
  success: "Payment confirmed.",
  cancelReturn: "Checkout canceled. You can try again.",
  loadError: "Could not load billing.",
  bannerTrial: "Trial: {n} days left to keep guest bookings.",
  bannerUnpaid: "Guest bookings are paused until you subscribe.",
  bannerPastDue: "Payment failed. Update the card to keep bookings.",
};

const uk: BillingCopy = {
  title: "Оплата",
  planName: "Bookslot щомісяця",
  statusTrial: "Пробний період",
  statusActive: "Активна",
  statusPastDue: "Прострочена оплата",
  statusUnpaid: "Не оплачено",
  statusCanceled: "Скасовано",
  statusNone: "Ще не опубліковано",
  statusComped: "Компліментарно",
  daysLeft: "Залишилось {n} дн.",
  payNow: "Оплатити",
  manage: "Керувати підпискою",
  checkoutMissing: "Оплату ще не налаштовано. Спробуйте пізніше.",
  publishFirst: "Спочатку опублікуйте сайт, щоб почати пробний період.",
  success: "Оплату підтверджено.",
  cancelReturn: "Оплату скасовано. Можна спробувати ще раз.",
  loadError: "Не вдалося завантажити оплату.",
  bannerTrial: "Пробний період: ще {n} дн., щоб гості могли записуватись.",
  bannerUnpaid: "Записи гостей зупинені, поки немає підписки.",
  bannerPastDue: "Оплата не пройшла. Оновіть картку, щоб записи лишилися.",
};

const ru: BillingCopy = {
  title: "Оплата",
  planName: "Bookslot ежемесячно",
  statusTrial: "Пробный период",
  statusActive: "Активна",
  statusPastDue: "Просрочена оплата",
  statusUnpaid: "Не оплачено",
  statusCanceled: "Отменена",
  statusNone: "Ещё не опубликовано",
  statusComped: "Комплиментарно",
  daysLeft: "Осталось {n} дн.",
  payNow: "Оплатить",
  manage: "Управлять подпиской",
  checkoutMissing: "Оплата ещё не настроена. Попробуйте позже.",
  publishFirst: "Сначала опубликуйте сайт, чтобы начать пробный период.",
  success: "Оплата подтверждена.",
  cancelReturn: "Оплата отменена. Можно попробовать ещё раз.",
  loadError: "Не удалось загрузить оплату.",
  bannerTrial: "Пробный период: ещё {n} дн., чтобы гости могли записываться.",
  bannerUnpaid: "Записи гостей остановлены, пока нет подписки.",
  bannerPastDue: "Оплата не прошла. Обновите карту, чтобы записи остались.",
};

const cs: BillingCopy = {
  title: "Fakturace",
  planName: "Bookslot měsíčně",
  statusTrial: "Zkušební období",
  statusActive: "Aktivní",
  statusPastDue: "Po splatnosti",
  statusUnpaid: "Nezaplaceno",
  statusCanceled: "Zrušeno",
  statusNone: "Ještě nepublikováno",
  statusComped: "Kompliment",
  daysLeft: "Zbývá {n} dní",
  payNow: "Zaplatit",
  manage: "Spravovat předplatné",
  checkoutMissing: "Platba ještě není nastavená. Zkuste to později.",
  publishFirst: "Nejdřív publikujte web, aby začalo zkušební období.",
  success: "Platba potvrzena.",
  cancelReturn: "Platba zrušena. Můžete to zkusit znovu.",
  loadError: "Fakturaci se nepodařilo načíst.",
  bannerTrial: "Zkušební období: zbývá {n} dní, aby hosté mohli rezervovat.",
  bannerUnpaid: "Rezervace hostů jsou pozastaveny, dokud se nepředplatíte.",
  bannerPastDue: "Platba selhala. Aktualizujte kartu, aby rezervace zůstaly.",
};

const de: BillingCopy = {
  title: "Abrechnung",
  planName: "Bookslot monatlich",
  statusTrial: "Testzeitraum",
  statusActive: "Aktiv",
  statusPastDue: "Überfällig",
  statusUnpaid: "Unbezahlt",
  statusCanceled: "Gekündigt",
  statusNone: "Noch nicht veröffentlicht",
  statusComped: "Demo, nicht berechnet",
  daysLeft: "Noch {n} Tage",
  payNow: "Jetzt bezahlen",
  manage: "Abo verwalten",
  checkoutMissing: "Checkout ist noch nicht eingerichtet. Bitte später erneut versuchen.",
  publishFirst: "Veröffentlichen Sie zuerst Ihre Seite, um die Testphase zu starten.",
  success: "Zahlung bestätigt.",
  cancelReturn: "Checkout abgebrochen. Sie können es erneut versuchen.",
  loadError: "Abrechnung konnte nicht geladen werden.",
  bannerTrial: "Testzeitraum: noch {n} Tage, damit Gäste buchen können.",
  bannerUnpaid: "Gästebuchungen sind pausiert, bis Sie ein Abo abschließen.",
  bannerPastDue: "Zahlung fehlgeschlagen. Karte aktualisieren, damit Buchungen bleiben.",
};

const fr: BillingCopy = {
  title: "Facturation",
  planName: "Bookslot mensuel",
  statusTrial: "Essai",
  statusActive: "Actif",
  statusPastDue: "En retard",
  statusUnpaid: "Impayé",
  statusCanceled: "Annulé",
  statusNone: "Pas encore publié",
  statusComped: "Offert",
  daysLeft: "{n} jours restants",
  payNow: "Payer maintenant",
  manage: "Gérer l’abonnement",
  checkoutMissing: "Le paiement n’est pas encore configuré. Réessayez plus tard.",
  publishFirst: "Publiez d’abord votre site pour démarrer l’essai.",
  success: "Paiement confirmé.",
  cancelReturn: "Paiement annulé. Vous pouvez réessayer.",
  loadError: "Impossible de charger la facturation.",
  bannerTrial: "Essai : {n} jours restants pour garder les réservations.",
  bannerUnpaid: "Les réservations clients sont en pause jusqu’à l’abonnement.",
  bannerPastDue: "Paiement échoué. Mettez à jour la carte pour garder les réservations.",
};

const byLocale: Partial<Record<AppLocale, BillingCopy>> = {
  en,
  uk,
  ru,
  de,
  fr,
  es: en,
  "pt-BR": en,
  cs,
  pl: uk,
};

export function billingStrings(locale: AppLocale): BillingCopy {
  return byLocale[locale] ?? byLocale.uk ?? byLocale.en ?? en;
}

export function billingStatusLabel(status: BookslotBillingStatus, copy: BillingCopy): string {
  switch (status) {
    case "TRIAL":
      return copy.statusTrial;
    case "ACTIVE":
      return copy.statusActive;
    case "PAST_DUE":
      return copy.statusPastDue;
    case "UNPAID":
      return copy.statusUnpaid;
    case "CANCELED":
      return copy.statusCanceled;
    case "NONE":
      return copy.statusNone;
    case "COMPED":
      return copy.statusComped;
    default:
      return status;
  }
}

export function formatDaysLeft(template: string, n: number): string {
  return template.replace("{n}", String(n));
}
