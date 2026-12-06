# Copy table — optional phone + booking alerts

Source of truth for Task 1 strings. Do not hardcode these in React/Java.

Push keys live on **`t.account.*`** (admin account / calendar permission prompt, never the public salon site).

UI aliases (unchanged except new onboarding keys): `es` / `pt-BR` → `en`; `pl` → `uk`. Onboarding `cs` / `de` / `fr` spread the base catalog and override the new phone keys. Server `email_*.properties` has unique `newBooking.*` for every file.

Placeholders: `{service}` `{when}` `{date}` `{time}` `{link}`.

## Onboarding (`onboarding-strings.ts`)

| Key | uk | en | cs | ru | de | fr |
| --- | --- | --- | --- | --- | --- | --- |
| `registerPhoneOptional` | Телефон (за бажанням) | Phone (optional) | Telefon (volitelně) | Телефон (по желанию) | Telefon (optional) | Téléphone (facultatif) |
| `registerPhoneHelper` | Перевіримо номер, щоб надіслати SMS, коли хтось запишеться на послугу через Bookslot. Можна пропустити — email і сповіщення в застосунку все одно працюватимуть. | We’ll check the number so we can text you when someone books a service through Bookslot. Skip if you like — email and in-app push still work. | Ověříme číslo, abychom vám mohli poslat SMS, když si někdo rezervuje službu přes Bookslot. Klidně přeskočte — e-mail a oznámení v aplikaci zůstanou. | Проверим номер, чтобы прислать SMS, когда кто-то запишется на услугу через Bookslot. Можно пропустить — письма и уведомления в приложении останутся. | Wir prüfen die Nummer, damit wir per SMS Bescheid sagen können, wenn jemand über Bookslot bucht. Überspringen ist in Ordnung — E-Mail und Push bleiben. | Nous vérifions le numéro pour vous envoyer un SMS quand quelqu’un réserve via Bookslot. Vous pouvez passer — e-mail et notifications restent. |
| `registerPhoneSkip` | Пропустити | Skip | Přeskočit | Пропустить | Überspringen | Passer |
| `phoneVerifySkip` | Пропустити | Skip | Přeskočit | Пропустить | Überspringen | Passer |
| `phoneVerifySkipHint` | Email і сповіщення в застосунку все одно працюватимуть. | You’ll still get email and in-app push. | E-mail a oznámení v aplikaci zůstanou. | Письма и уведомления в приложении всё равно будут. | E-Mail und Push funktionieren trotzdem. | L’e-mail et les notifications restent. |

## Auth (`t.auth.*`)

Keep existing `identifier` (email / phone / login). New keys:

| Key | uk | en | cs | ru | de | fr |
| --- | --- | --- | --- | --- | --- | --- |
| `identifierPlaceholder` | email або +420 555 010 404 | email or +420 555 010 404 | e-mail nebo +420 555 010 404 | email или +420 555 010 404 | E-Mail oder +420 555 010 404 | e-mail ou +420 555 010 404 |
| `identifierHint` | Увійдіть з email або телефоном. | Sign in with email or phone. | Přihlaste se e-mailem nebo telefonem. | Войдите по email или телефону. | Melden Sie sich mit E-Mail oder Telefon an. | Connectez-vous avec e-mail ou téléphone. |

## Admin calendar (`t.admin.*`)

Reuse existing `statusConfirmed`, `statusCancelled`, `statusNoShow`, `statusBlocked`, `confirm`, `cancel`. `filterNew` is the New (PENDING) chip.

| Key | uk | en | cs | ru | de | fr |
| --- | --- | --- | --- | --- | --- | --- |
| `filterNew` | Нові записи | New bookings | Nové rezervace | Новые записи | Neue Buchungen | Nouvelles réservations |
| `filterAll` | Усі | All | Vše | Все | Alle | Tout |
| `noNewReservations` | Немає нових записів. | No new bookings. | Žádné nové rezervace. | Нет новых записей. | Keine neuen Buchungen. | Aucune nouvelle réservation. |
| `cancelBookingTitle` | Скасувати запис? | Cancel this booking? | Zrušit rezervaci? | Отменить запись? | Buchung stornieren? | Annuler la réservation ? |
| `cancelBookingBody` | Запис буде скасовано. Можна також прибрати його з календаря зараз. | This booking will be cancelled. You can also remove it from the calendar now. | Rezervace se zruší. Můžete ji teď i odstranit z kalendáře. | Запись будет отменена. Можно также убрать её из календаря сейчас. | Die Buchung wird storniert. Sie können sie jetzt auch aus dem Kalender entfernen. | La réservation sera annulée. Vous pouvez aussi la retirer du calendrier maintenant. |
| `cancelBookingKeep` | Назад | Back | Zpět | Назад | Zurück | Retour |
| `cancelBookingOnly` | Скасувати запис | Cancel booking | Zrušit rezervaci | Отменить запись | Buchung stornieren | Annuler la réservation |
| `cancelAndRemove` | Скасувати й прибрати | Cancel and remove | Zrušit a odstranit | Отменить и убрать | Stornieren und entfernen | Annuler et retirer |

## Account push (`t.account.*`)

| Key | uk | en | cs | ru | de | fr |
| --- | --- | --- | --- | --- | --- | --- |
| `pushEnableTitle` | Нові записи в браузері | New bookings in the browser | Nové rezervace v prohlížeči | Новые записи в браузере | Neue Buchungen im Browser | Nouvelles réservations dans le navigateur |
| `pushEnableBody` | Просимо дозвіл, щоб одразу бачити, коли клієнт бронює послугу. | We ask permission so you see it here when a client books a service. | Žádáme o povolení, abyste hned viděli, když si klient rezervuje službu. | Просим разрешение, чтобы сразу видеть, когда клиент бронирует услугу. | Wir fragen nach der Erlaubnis, damit Sie es hier sehen, wenn ein Kunde bucht. | Nous demandons l’autorisation pour vous prévenir ici quand un client réserve. |
| `pushEnableQuiet` | Інших сповіщень не надсилаємо. | We won’t send unrelated alerts. | Jiné zprávy neposíláme. | Других уведомлений не будет. | Andere Hinweise schicken wir nicht. | Pas d’autres notifications. |
| `pushEnableAllow` | Дозволити | Allow | Povolit | Разрешить | Erlauben | Autoriser |
| `pushEnableLater` | Пізніше | Later | Později | Позже | Später | Plus tard |
| `pushEnabled` | Сповіщення увімкнено | Notifications on | Oznámení zapnuta | Уведомления включены | Benachrichtigungen an | Notifications activées |

## Server email / SMS / push (`email_{locale}.properties`)

SMS template (all locales): `{service} {date} {time}. {link}`

| Key | uk | en | cs | ru | de | fr |
| --- | --- | --- | --- | --- | --- | --- |
| `newBooking.subject` | Новий запис: {service} · {when} | New booking: {service} · {when} | Nová rezervace: {service} · {when} | Новая запись: {service} · {when} | Neue Buchung: {service} · {when} | Nouvelle réservation : {service} · {when} |
| `newBooking.greeting` | Привіт, | Hello, | Dobrý den, | Здравствуйте, | Hallo, | Bonjour, |
| `newBooking.intro` | Хтось записався через Bookslot. | Someone booked through Bookslot. | Někdo si rezervoval službu přes Bookslot. | Кто-то записался через Bookslot. | Jemand hat über Bookslot gebucht. | Quelqu’un a réservé via Bookslot. |
| `newBooking.serviceLabel` | Послуга | Service | Služba | Услуга | Leistung | Prestation |
| `newBooking.whenLabel` | Коли | When | Kdy | Когда | Wann | Quand |
| `newBooking.guestLabel` | Гість | Guest | Host | Гость | Gast | Invité |
| `newBooking.guestPhoneLabel` | Телефон гостя | Guest phone | Telefon hosta | Телефон гостя | Telefon des Gastes | Téléphone de l’invité |
| `newBooking.workspaceLabel` | Студія | Studio | Studio | Студия | Studio | Studio |
| `newBooking.button` | Відкрити в календарі | Open in calendar | Otevřít v kalendáři | Открыть в календаре | Im Kalender öffnen | Ouvrir dans le calendrier |
| `newBooking.sms` | `{service} {date} {time}. {link}` | same | same | same | same | same |
| `newBooking.pushTitle` | Новий запис | New booking | Nová rezervace | Новая запись | Neue Buchung | Nouvelle réservation |
| `newBooking.pushBody` | Відкрийте календар, щоб підтвердити. | Open the calendar to confirm. | Otevřete kalendář a potvrďte. | Откройте календарь, чтобы подтвердить. | Kalender öffnen und bestätigen. | Ouvrez le calendrier pour confirmer. |

Also in `email_es.properties`, `email_pt-BR.properties`, `email_pl.properties` (unique, not aliased):

| Key | es | pt-BR | pl |
| --- | --- | --- | --- |
| `newBooking.subject` | Nueva reserva: {service} · {when} | Nova reserva: {service} · {when} | Nowa rezerwacja: {service} · {when} |
| `newBooking.greeting` | Hola, | Olá, | Cześć, |
| `newBooking.intro` | Alguien ha reservado a través de Bookslot. | Alguém reservou pelo Bookslot. | Ktoś zarezerwował przez Bookslot. |
| `newBooking.serviceLabel` | Servicio | Serviço | Usługa |
| `newBooking.whenLabel` | Cuándo | Quando | Kiedy |
| `newBooking.guestLabel` | Cliente | Cliente | Gość |
| `newBooking.guestPhoneLabel` | Teléfono del cliente | Telefone do cliente | Telefon gościa |
| `newBooking.workspaceLabel` | Estudio | Estúdio | Studio |
| `newBooking.button` | Abrir en el calendario | Abrir no calendário | Otwórz w kalendarzu |
| `newBooking.sms` | `{service} {date} {time}. {link}` | same | same |
| `newBooking.pushTitle` | Nueva reserva | Nova reserva | Nowa rezerwacja |
| `newBooking.pushBody` | Abra el calendario para confirmar. | Abra o calendário para confirmar. | Otwórz kalendarz, aby potwierdzić. |
