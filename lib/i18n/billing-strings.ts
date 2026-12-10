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
  updatePayment: string;
  manage: string;
  checkoutMissing: string;
  publishFirst: string;
  success: string;
  cancelReturn: string;
  loadError: string;
  bannerTrial: string;
  bannerUnpaid: string;
  bannerPastDue: string;
  pastDueHelp: string;
  bookingsPaused: string;
  freeNowTitle: string;
  freeNowBody: string;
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
  statusComped: "Free for now",
  daysLeft: "{n} days left",
  payNow: "Pay now",
  updatePayment: "Update payment",
  manage: "Manage billing",
  checkoutMissing: "Checkout is not configured yet. Try again later.",
  publishFirst: "Publish your site first to start the trial.",
  success: "Payment confirmed.",
  cancelReturn: "Checkout canceled. You can try again.",
  loadError: "Could not load billing.",
  bannerTrial: "Trial: {n} days left to keep guest bookings.",
  bannerUnpaid: "Guest bookings are paused until you subscribe.",
  bannerPastDue: "Payment failed. Update the card to keep bookings.",
  pastDueHelp: "Payment failed. Update the card during the grace period to keep guest bookings.",
  bookingsPaused: "Guest bookings are paused until you subscribe.",
  freeNowTitle: "Bookslot is free for now",
  freeNowBody:
    "The live product is your site, services, calendar, and bookings. We will let you know in advance before anything is charged.",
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
  statusComped: "Поки безкоштовно",
  daysLeft: "Залишилось {n} дн.",
  payNow: "Оплатити",
  updatePayment: "Оновити оплату",
  manage: "Керувати підпискою",
  checkoutMissing: "Оплату ще не налаштовано. Спробуйте пізніше.",
  publishFirst: "Спочатку опублікуйте сайт, щоб почати пробний період.",
  success: "Оплату підтверджено.",
  cancelReturn: "Оплату скасовано. Можна спробувати ще раз.",
  loadError: "Не вдалося завантажити оплату.",
  bannerTrial: "Пробний період: ще {n} дн., щоб гості могли записуватись.",
  bannerUnpaid: "Записи гостей зупинені, поки немає підписки.",
  bannerPastDue: "Оплата не пройшла. Оновіть картку, щоб записи лишилися.",
  pastDueHelp: "Оплата не пройшла. Оновіть картку в пільговий період, щоб гості могли записуватись.",
  bookingsPaused: "Записи гостей зупинені, поки немає підписки.",
  freeNowTitle: "Bookslot зараз безкоштовний",
  freeNowBody:
    "Живий продукт — це ваш сайт, послуги, календар і записи. Попередимо заздалегідь, перш ніж з’являться платежі.",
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
  statusComped: "Пока бесплатно",
  daysLeft: "Осталось {n} дн.",
  payNow: "Оплатить",
  updatePayment: "Обновить оплату",
  manage: "Управлять подпиской",
  checkoutMissing: "Оплата ещё не настроена. Попробуйте позже.",
  publishFirst: "Сначала опубликуйте сайт, чтобы начать пробный период.",
  success: "Оплата подтверждена.",
  cancelReturn: "Оплата отменена. Можно попробовать ещё раз.",
  loadError: "Не удалось загрузить оплату.",
  bannerTrial: "Пробный период: ещё {n} дн., чтобы гости могли записываться.",
  bannerUnpaid: "Записи гостей остановлены, пока нет подписки.",
  bannerPastDue: "Оплата не прошла. Обновите карту, чтобы записи остались.",
  pastDueHelp: "Оплата не прошла. Обновите карту в льготный период, чтобы гости могли записываться.",
  bookingsPaused: "Записи гостей остановлены, пока нет подписки.",
  freeNowTitle: "Bookslot сейчас бесплатный",
  freeNowBody:
    "Живой продукт — это ваш сайт, услуги, календарь и записи. Заранее сообщим, когда появятся способы оплаты.",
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
  statusComped: "Zatím zdarma",
  daysLeft: "Zbývá {n} dní",
  payNow: "Zaplatit",
  updatePayment: "Aktualizovat platbu",
  manage: "Spravovat předplatné",
  checkoutMissing: "Platba ještě není nastavená. Zkuste to později.",
  publishFirst: "Nejdřív publikujte web, aby začalo zkušební období.",
  success: "Platba potvrzena.",
  cancelReturn: "Platba zrušena. Můžete to zkusit znovu.",
  loadError: "Fakturaci se nepodařilo načíst.",
  bannerTrial: "Zkušební období: zbývá {n} dní, aby hosté mohli rezervovat.",
  bannerUnpaid: "Rezervace hostů jsou pozastaveny, dokud se nepředplatíte.",
  bannerPastDue: "Platba selhala. Aktualizujte kartu, aby rezervace zůstaly.",
  pastDueHelp: "Platba selhala. Aktualizujte kartu v odkladné lhůtě, aby hosté mohli rezervovat.",
  bookingsPaused: "Rezervace hostů jsou pozastaveny, dokud se nepředplatíte.",
  freeNowTitle: "Bookslot je zatím zdarma",
  freeNowBody:
    "Živý produkt je váš web, služby, kalendář a rezervace. Dáme vám vědět předem, než se objeví účtování.",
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
  statusComped: "Vorerst kostenlos",
  daysLeft: "Noch {n} Tage",
  payNow: "Jetzt bezahlen",
  updatePayment: "Zahlung aktualisieren",
  manage: "Abo verwalten",
  checkoutMissing: "Checkout ist noch nicht eingerichtet. Bitte später erneut versuchen.",
  publishFirst: "Veröffentlichen Sie zuerst Ihre Seite, um die Testphase zu starten.",
  success: "Zahlung bestätigt.",
  cancelReturn: "Checkout abgebrochen. Sie können es erneut versuchen.",
  loadError: "Abrechnung konnte nicht geladen werden.",
  bannerTrial: "Testzeitraum: noch {n} Tage, damit Gäste buchen können.",
  bannerUnpaid: "Gästebuchungen sind pausiert, bis Sie ein Abo abschließen.",
  bannerPastDue: "Zahlung fehlgeschlagen. Karte aktualisieren, damit Buchungen bleiben.",
  pastDueHelp: "Zahlung fehlgeschlagen. Karte in der Nachfrist aktualisieren, damit Gäste buchen können.",
  bookingsPaused: "Gästebuchungen sind pausiert, bis Sie ein Abo abschließen.",
  freeNowTitle: "Bookslot ist derzeit kostenlos",
  freeNowBody:
    "Das Live-Produkt ist Ihre Website, Leistungen, Kalender und Buchungen. Wir informieren Sie rechtzeitig, bevor etwas kostet.",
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
  statusComped: "Gratuit pour l’instant",
  daysLeft: "{n} jours restants",
  payNow: "Payer maintenant",
  updatePayment: "Mettre à jour le paiement",
  manage: "Gérer l’abonnement",
  checkoutMissing: "Le paiement n’est pas encore configuré. Réessayez plus tard.",
  publishFirst: "Publiez d’abord votre site pour démarrer l’essai.",
  success: "Paiement confirmé.",
  cancelReturn: "Paiement annulé. Vous pouvez réessayer.",
  loadError: "Impossible de charger la facturation.",
  bannerTrial: "Essai : {n} jours restants pour garder les réservations.",
  bannerUnpaid: "Les réservations clients sont en pause jusqu’à l’abonnement.",
  bannerPastDue: "Paiement échoué. Mettez à jour la carte pour garder les réservations.",
  pastDueHelp: "Paiement échoué. Mettez à jour la carte pendant le délai de grâce pour garder les réservations.",
  bookingsPaused: "Les réservations clients sont en pause jusqu’à l’abonnement.",
  freeNowTitle: "Bookslot est gratuit pour l’instant",
  freeNowBody:
    "Le produit en ligne, c’est votre site, vos prestations, le calendrier et les réservations. Nous vous préviendrons avant toute facturation.",
};

const es: BillingCopy = {
  title: "Facturación",
  planName: "Bookslot mensual",
  statusTrial: "Prueba",
  statusActive: "Activo",
  statusPastDue: "Vencido",
  statusUnpaid: "Impago",
  statusCanceled: "Cancelado",
  statusNone: "Aún no publicado",
  statusComped: "Gratis por ahora",
  daysLeft: "Quedan {n} días",
  payNow: "Pagar ahora",
  updatePayment: "Actualizar pago",
  manage: "Gestionar suscripción",
  checkoutMissing: "El pago aún no está configurado. Inténtalo más tarde.",
  publishFirst: "Publica primero tu sitio para empezar la prueba.",
  success: "Pago confirmado.",
  cancelReturn: "Pago cancelado. Puedes intentarlo de nuevo.",
  loadError: "No se pudo cargar la facturación.",
  bannerTrial: "Prueba: quedan {n} días para mantener las reservas.",
  bannerUnpaid: "Las reservas de clientes están en pausa hasta que te suscribas.",
  bannerPastDue: "El pago falló. Actualiza la tarjeta para mantener las reservas.",
  pastDueHelp: "El pago falló. Actualiza la tarjeta en el periodo de gracia para mantener las reservas.",
  bookingsPaused: "Las reservas de clientes están en pausa hasta que te suscribas.",
  freeNowTitle: "Bookslot es gratis por ahora",
  freeNowBody:
    "El producto en vivo es tu sitio, servicios, calendario y reservas. Te avisaremos antes de cobrar nada.",
};

const ptBR: BillingCopy = {
  title: "Cobrança",
  planName: "Bookslot mensal",
  statusTrial: "Teste",
  statusActive: "Ativo",
  statusPastDue: "Atrasado",
  statusUnpaid: "Não pago",
  statusCanceled: "Cancelado",
  statusNone: "Ainda não publicado",
  statusComped: "Grátis por enquanto",
  daysLeft: "Restam {n} dias",
  payNow: "Pagar agora",
  updatePayment: "Atualizar pagamento",
  manage: "Gerenciar assinatura",
  checkoutMissing: "O pagamento ainda não está configurado. Tente mais tarde.",
  publishFirst: "Publique o site primeiro para começar o período de teste.",
  success: "Pagamento confirmado.",
  cancelReturn: "Pagamento cancelado. Você pode tentar de novo.",
  loadError: "Não foi possível carregar a cobrança.",
  bannerTrial: "Teste: restam {n} dias para manter os agendamentos.",
  bannerUnpaid: "Os agendamentos de clientes estão pausados até você assinar.",
  bannerPastDue: "O pagamento falhou. Atualize o cartão para manter os agendamentos.",
  pastDueHelp: "O pagamento falhou. Atualize o cartão no período de carência para manter os agendamentos.",
  bookingsPaused: "Os agendamentos de clientes estão pausados até você assinar.",
  freeNowTitle: "O Bookslot está grátis por enquanto",
  freeNowBody:
    "O produto ao vivo é o seu site, serviços, calendário e agendamentos. Avisaremos antes de qualquer cobrança.",
};

const pl: BillingCopy = {
  title: "Płatności",
  planName: "Bookslot miesięcznie",
  statusTrial: "Okres próbny",
  statusActive: "Aktywna",
  statusPastDue: "Po terminie",
  statusUnpaid: "Nieopłacona",
  statusCanceled: "Anulowana",
  statusNone: "Jeszcze nie opublikowano",
  statusComped: "Na razie za darmo",
  daysLeft: "Zostało {n} dni",
  payNow: "Zapłać",
  updatePayment: "Zaktualizuj płatność",
  manage: "Zarządzaj subskrypcją",
  checkoutMissing: "Płatność nie jest jeszcze skonfigurowana. Spróbuj później.",
  publishFirst: "Najpierw opublikuj stronę, żeby zacząć okres próbny.",
  success: "Płatność potwierdzona.",
  cancelReturn: "Płatność anulowana. Możesz spróbować ponownie.",
  loadError: "Nie udało się wczytać płatności.",
  bannerTrial: "Okres próbny: zostało {n} dni, żeby goście mogli rezerwować.",
  bannerUnpaid: "Rezerwacje gości są wstrzymane, dopóki nie będzie subskrypcji.",
  bannerPastDue: "Płatność nie przeszła. Zaktualizuj kartę, żeby rezerwacje zostały.",
  pastDueHelp: "Płatność nie przeszła. Zaktualizuj kartę w okresie karencji, żeby goście mogli rezerwować.",
  bookingsPaused: "Rezerwacje gości są wstrzymane, dopóki nie będzie subskrypcji.",
  freeNowTitle: "Bookslot jest na razie darmowy",
  freeNowBody:
    "Żywy produkt to Twoja strona, usługi, kalendarz i rezerwacje. Dam znać z wyprzedzeniem, zanim pojawią się opłaty.",
};

const byLocale: Record<AppLocale, BillingCopy> = {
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

export function billingStrings(locale: AppLocale): BillingCopy {
  return byLocale[locale] ?? en;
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
