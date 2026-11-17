# Повний звіт фіч застосунку SushiBoss (новий стек)

**Дата огляду:** 16 серпня 2026  
**Джерело:** код `sushiboss_ui` (Next.js) і `sushiboss_server` (Spring Boot), а не legacy-сайт OpenCart.  
**Що це:** онлайн-замовлення суші з доставкою / самовивозом, касою закладу, кур’єрською панеллю, аналітикою, адмінкою та інтеграціями (Stripe, iiko, Twilio, Google Maps, OAuth).

Окремий звіт по **старому** продакшен-сайту Праги: [`sushiboss-praha-legacy-features.md`](./sushiboss-praha-legacy-features.md).

---

## 0. Короткий профіль продукту

SushiBoss — мережа суші з вітриною для **Чехії (Прага)** і **багатьох міст України**. Гість обирає місто, каталог, спосіб отримання (доставка або самовивіз), слот часу, промокод і оплату (картка онлайн, готівка кур’єру, термінал на доставці). Персонал веде зміну, кухню, кур’єрів і телефонні замовлення.

| Шар | Технологія |
|---|---|
| Вітрина | Next.js (App Router), React, Tailwind, i18n, middleware JWT |
| API | Spring Boot, JWT, MongoDB, Redis (бронювання / сесії) |
| Платежі | Stripe Checkout + webhooks + refunds |
| POS / кухня | **iiko Cloud API** (`deliveries/create`) |
| SMS | Twilio Messages / Twilio Verify |
| Пошта | SMTP (верифікація, MFA, скидання пароля, видалення акаунта) |
| Карти | Google Places Autocomplete + Geocoder |
| OAuth | Google, Apple |

**Ролі:** `USER`, `VENUE`, `KITCHEN`, `COURIER`, `ANALYST`, `ADMIN`, `SUPERADMIN`.

**Валюти:** Прага — CZK; міста UA — UAH. Stripe Checkout зараз конфігурується **одним** `shop.stripe.currency` (дефолт `czk`), не per-city.

---

## 1. Міста, філії, мови, тема

### 1.1. Міста (`SHOP_CITY_IDS`)

- **Чехія:** `cz_praha` (дефолт). Філії: Holešovice, Vršovice.
- **Україна:** avantgarda, bila_tserkva, vinnytsia, dnipro, zhytomyr, ivano_frankivsk, izmail, irpin, kyiv, kropyvnytskyi, lutsk, lviv, mykolaiv, odesa, ternopil, kharkiv, khmelnytskyi, chornomorsk.

Аліаси: `praha` / `prague` → `cz_praha`; старі id празьких філій згортаються до міста; `uk_*` → `ua_*`.

Збереження: `localStorage` (`sushiboss_city`, `sushiboss_branch`). Перемикач міста в навігації / рейлі категорій.

Часові пояси: `cz_*` → `Europe/Prague`; інакше `Europe/Kyiv`.

### 1.2. Мови (8 локалей)

`uk`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`.

- Пікер у профільному меню.
- Назви / описи / склад / контент сетів — карти локалей у каталозі.
- Для залогінених: `PUT /me` з debounce; ліміт **5 змін / 5 хвилин**.
- Листи / SMS беруть локаль запиту → юзера → дефолт `uk`.

### 1.3. Тема

Системна / світла / темна (`ThemePickerModal`, `next-themes`). CSS-перехід. Окремі логотипи light/dark.

---

## 2. Вітрина: головна, каталог, товар

### 2.1. Головна `/`

- Hero-карусель (окремі слайди CZ і UA), автопрокрутка ~6.5 с, свайп, пауза на hover / hidden tab.
- Вітрина категорій: **sets, fishDogs, rolls, sushi, burgers** (напої й extras на головній не показуються).
- Картки: фото, локалізована назва, вага, ціна / стара ціна, бейджі знижки та «новинка», кількість у кошику.
- Рейка категорій (desktop + mobile drawer), місто / мова / тема.
- Плаваюча кнопка кошика (FAB).
- Фон: орнамент, хмари, «падаючі» суші-меми (`FallingMemes`; на мобільному менше).

### 2.2. Категорії `/shop/[category]`

Категорії: **sets, fishDogs, rolls, sushi, burgers, drinks, extras**.

- Завантаження з `GET /api/v1/shop/products?city=&category=`.
- Пошук (токени по назві / fullText / id; евристика локалі з кирилиці / діакритики).
- Сортування: featured (спочатку новинки), ціна ↑↓, рейтинг ↓.
- Швидкі фільтри (переважно **sets** і **rolls**): вагові класи (0.5 / 1 / 1.5–2 кг), печені, philadelphia, california, tempura, maki, futomaki.
- Тулбар + мобільний drawer.

### 2.3. Картка товару `/shop/product/[id]`

- `GET /api/v1/shop/products/{id}?city=`
- Назва, опис, **склад (ingredients)**, вага, фото.
- Ціна + `compareAt` (відсоток знижки), бейдж `newProduct`.
- Для сетів: склад комплекту (`SetProductContent` — роли, гарніри, палички).
- **Опції / extras:** `GET .../{id}/options` — окремі товари з кількістю; лінія кошика ідентифікується як продукт + набір опцій.
- Відгуки (див. §2.5).

**Немає** структурованих полів алергенів і калорій у каталозі — лише вільний текст складу + статичні інфосторінки.

### 2.4. Бейджі

- Відсоток знижки (`compareAtCents > priceCents`).
- «Новинка» (`newProduct`).
- «Verified purchase» на відгуках.

### 2.5. Відгуки

Публічно: `GET /api/v1/shop/reviews?productId=`  
Авторизовано: POST / PATCH / DELETE власного відгуку.

- 1–5 зірок, ім’я, текст.
- **Один активний відгук** на пару (товар, автор) — повторний сабміт оновлює існуючий.
- Verified purchase, якщо користувач коли-небудь замовляв цей `productId` (не обов’язково статус DELIVERED).
- На картках каталогу: `averageRating`, `reviewCount`.

---

## 3. Кошик і оформлення замовлення

Маршрут: `/shop/cart`. Кошик у `localStorage` (`sushiboss_cart_v1`).

### 3.1. Кошик

- Зміна кількості, видалення, окремі лінії для різних наборів опцій.
- Рейка пропозицій (пріоритет drinks / extras).
- Збережені: адреса, канал отримання, поле промокоду.
- Після успішного checkout кошик очищується.

**Гейти:** потрібен логін і **підтверджений телефон**. Інакше діалоги логіну / верифікації телефону.

### 3.2. Доставка vs самовивіз

| | Доставка | Самовивіз (PICKUP) |
|---|---|---|
| Адреса | обов’язкова (line1, city, postalCode) | адреса філії |
| Комісія | клієнтська зональна логіка + `deliveryFeeCents` на сервер | примусово **0** |
| Слот | остання година за правилами міста | для CZ останній слот пізніше, ніж доставка |

Адресна книга: CRUD до **100** адрес, primary, lastUsed, lat/lng, placeId, note. Автокомпліт Google Places + геокодування. Країна за замовчуванням CZ; bias мови карт під локаль.

### 3.3. Розклад (ASAP або слот)

- ASAP: `desiredReadyAt = null`.
- Сітка **15 хв**, мінімальний lead **120 хв**, максимум **7 днів**.
- Години:
  - **CZ:** відкриття 11:00; остання доставка 22:00, останній самовивіз 22:30 (`Europe/Prague`).
  - **UA:** 10:00–22:00 (`Europe/Kyiv`).
- Помилки: не кратний слоту, поза годинами, занадто рано / пізно, немає адреси.

Реалізація: `ShopFulfillmentScheduleService` + дзеркало UI `shopFulfillmentSchedule.ts`.

### 3.4. Промокоди

Валідація: `POST /api/v1/shop/promo-codes/validate`.

Типи: `FIXED_CENTS`, `PERCENT` (від subtotal), `FREE_DELIVERY`.

Правила: місто (+ опційно філія), active, validFrom/Until, maxTotalUses (атомарно), maxUsesPerCustomer, minSubtotalCents. Код без урахування регістру.

UI: застосувати / зняти, рядок знижки в totals.

### 3.5. Підсумок вартості

Subtotal, доставка, промо, total. Підказки по комісії доставки. Для COD — прев’ю решти з `cashTenderedCents`.

---

## 4. Оплата

Три методи: `CARD`, `CASH_ON_DELIVERY`, `TERMINAL_ON_DELIVERY`.

Статуси платежу: `UNPAID` | `PAID` | `FAILED` | `REFUNDED`.

### 4.1. Картка онлайн (Stripe)

Потік: `POST /api/v1/shop/bookings:checkout` + заголовок `Idempotency-Key` + `returnOrigin`.

- Режим Stripe Checkout `PAYMENT`.
- Один pending booking на користувача (Mongo unique partial index + Redis).
- TTL pending **30 хв**; sweeper щохвилини; той самий кошик → той самий URL сесії; інший fingerprint → expire старого.
- Успіх: `/shop/order-complete?session_id=…`
- Webhook (публічний, підпис Stripe):
  - `checkout.session.completed` → markPaid → живе замовлення, iiko для картки.
  - `checkout.session.expired` → expire + звільнення промокоду.
  - `payment_intent.succeeded` — запасний markPaid.
  - `refund.created` — запис рефанду на замовленні.
- Ідемпотентність івентів: `ProcessedStripeEvent`.
- Рефанди: `ShopStripeRefundService` (наприклад, повернення комісії доставки при перемиканні на pickup).
- Локаль Checkout з мови застосунку / пристрою; allowlist return origin (frontend URL, localhost, `*.vercel.app`, `*.trycloudflare.com`, `*.ngrok-free.dev`).

**Важливо:** бронювання **не зменшує склад**. Це холд слота unpaid-замовлення, не inventory.

### 4.2. Готівка / термінал на доставці

Пряме `POST /api/v1/shop/orders` (без Stripe booking).

Розблокування на сайті (`GET /api/v1/shop/orders/checkout-options`):

- лише після **першого успішно DELIVERED** замовлення;
- блокування unpaid-delivery ban і ліміту «висячих» collect-on-delivery.

**Готівка:** обов’язково `cashTenderedCents ≥ total`; решта = tendered − total; рядок у коментарі iiko для каси («скільки дає клієнт / скільки видати з каси»).

**Термінал на доставці:** ті самі правила доступу, що й готівка; в iiko мапиться як Card payment type.

### 4.3. Ліміти зловживань collect-on-delivery

Конфіг `shop.venue.collect-on-delivery`:

- Бани **30 / 180 / 365** днів за лічильником збитків (доставлено й не оплачено + скасування з вини клієнта після реальної кухні).
- Вікно **72 год** outstanding unpaid COD/terminal; репутаційні пороги 3 і 11 delivered+paid → caps **1 / 2 / 3**.
- Окремий блок за legacy-причиною `PAYMENT_ISSUE`.
- Staff override: `UserVenueOrderEligibility.hasOverride`.

### 4.4. Перерахунок комісії після змін (`ShopDeliveryFeeSettlement`)

Якщо заклад змінює канал / адресу / fee після карткової оплати:

- overpay → cash credit (повернути готівкою);
- underpay → доплата при отриманні (surcharge due at delivery);
- клієнт бачить це в «Моїх замовленнях».

Venue може додавати позиції після оплати карткою — вони позначаються як додані після оплати.

---

## 5. Статус замовлення для гостя

`/shop/order-complete` — різні тексти для картки / COD / pickup.

`/protected/account/orders` — `GET /api/v1/shop/orders/me`:

- фільтри дат: сьогодні / 7 / 30 / 90 днів;
- картка: id, час, місто, метод і статус оплати, канал, слот, адреса, totals, лінії з опціями, кур’єр (login);
- панель «що ще взяти при доставці»: решта, COD, surcharge.

**Фулфілмент:**  
`NEW` → `PREPARING` → `READY_FOR_PICKUP` → (`OUT_FOR_DELIVERY` → `DELIVERED` для доставки) або `DELIVERED` для самовивозу. Також `CANCELLED`.

**Немає:** живої карти кур’єра, GPS-трекінгу, самостійного скасування гостем (скасовує заклад).

---

## 6. Акаунт гостя, автентифікація, безпека

### 6.1. Реєстрація / логін

- Реєстрація: login, email, password, ім’я, **верифікований телефон + токени email і phone OTP**.
- Унікальність login / email / phone (E.164).
- Логін: email **або** login + пароль.
- Throttle: **8 невдач → 900 с** lockout по IP.
- Pending deletion: логін **автоматично відновлює** акаунт.
- Політика пароля (реєстрація / set-password): ≥8, велика літера, цифра, спецсимвол. Confirm reset на сервері — лише ≥8.

Перевірка зайнятості: `GET /api/auth/check-availability`.

### 6.2. OAuth Google і Apple

Старт / callback / session. CSRF cookies `oauth_state`, `oauth_nonce`, `oauth_next` (10 хв).

Новий юзер: login з email local-part, placeholder-пароль, `passwordCredentialsEnabled=false`. Повний доступ лише після **пароля + телефону**. UI: `/auth/set-password`, `/auth/profile-setup`.

### 6.3. JWT і сесії

- Stateless JWT ~10 год; claims: login, email, roles, active, імена, `deviceId`, flags онбордингу.
- Сесія прив’язана до `deviceId` (Mongo + Redis); self-heal «Recovered Session».
- Cookie `at` + `localStorage.auth_token`.
- API сесій: список, відкликати одну / усі, touch activity.
- Неповний профіль: JWT пускає лише вузький набір ендпоінтів онбордингу.
- `NEXT_PUBLIC_APP_ENV=pre-release` блокує `/auth/*` і редіректить незалогінених на `/`.

### 6.4. MFA

Методи: **TOTP**, **EMAIL**, **SMS**. Recovery codes для TOTP.

- Челендж на логіні / OAuth.
- Enrollment на сторінці Security.
- Cooldown невдалих спроб; можливий lock до support unlock.

### 6.5. Email OTP

Цілі: `REGISTER`, `OAUTH_ONBOARDING`, `CHANGE_EMAIL`, `COMPLETE_ACCOUNT`.  
TTL коду 600 с, токена 900 с, 5 спроб, resend 15 с, max 20/год/email.

### 6.6. Phone OTP (Twilio)

Цілі: `REGISTER`, `OAUTH_ONBOARDING`, `CHANGE_PHONE`.  
Провайдери: `logging` | Twilio SMS | **Twilio Verify**. Sender ID `SushiBoss`. Resend 60 с, max 5 SMS/год/номер.

### 6.7. Скидання пароля

Request завжди `{accepted:true}` (без enumeration), 5/год/email, TTL 3600 с, інвалідація старих токенів, лист з лінком. Confirm вимикає всі сесії.

### 6.8. Сторінки акаунта

Таби: кошик, профіль, замовлення, безпека, скарги (не для admin), фідбек, кур’єр (якщо `COURIER`).

- Профіль: ім’я, мова, зміна email/телефону через OTP, primary адреса.
- Security: MFA, видалення акаунта.
- Complaints / feedback — §11.

### 6.9. Видалення акаунта

- Soft-delete: `PENDING_DELETION`, grace **30 днів**, UUID cancel-токен, усі сесії вбиті, лист з лінком.
- Скасування: публічний `POST /api/auth/account-deletion/cancel` або логін.
- Purge щодня ~03:30: для чистого `USER` — замовлення, адресна книга, челенджі; фідбек анонімізується; операційні / review-посилання зберігаються.

### 6.10. Phone-order invite

Заклад створює phone-only юзера (без email/пароля, login `phone{digits}`). SMS-інвайт (TTL **7 днів**). Гість на `/auth/complete-account` ставить email + пароль після email OTP і входить у систему.

---

## 7. Інформаційні сторінки та футер

Публічні сторінки (футер, окрім FAQ):

| Маршрут | Зміст |
|---|---|
| `/stores` | Філії, карти Google |
| `/delivery` | Зони / правила доставки (копія залежить від міста) |
| `/payment` | Способи оплати |
| `/about` | Про мережу |
| `/product-use` | Як їсти / застереження (сира риба, алергени, діти) |
| `/shelf-life` | Термін зберігання |
| `/public-offer` | Публічна оферта |
| `/returns-exchange` | Повернення / обмін |
| `/calories` | Калорійність (загальний текст, не per-SKU) |
| `/franchise` | Франшиза + Google Form |
| `/privacy` | Політика конфіденційності |
| `/faq` | FAQ (є сторінка, у списку футера info **немає**) |

Футер також: години філії, Instagram, App Store, Google Play (`com.ithinkers.sushiboss`), контакти / call-center. Вбудована / зовнішня Google My Maps зона доставки (`deliveryMapConfig`).

Бренд: динамічний favicon, BIMI SVG, email-лого.

---

## 8. Панель закладу (venue / каса / кухня)

Маршрут `/protected/venue`. Ролі: `VENUE` | `ADMIN` | `SUPERADMIN`.  
Більшість дій **заблоковані без активної зміни**.

### 8.1. Зміна (`ShopVenueShiftService`)

Одна активна зміна на місто.

- Старт зі списком співробітників ролей `COURIER` | `VENUE` | `KITCHEN`.
- Додати / зняти / **замінити** учасника (історія tenure через івенти).
- Завершити зміну (усі позначені removed).
- Івенти: `START`, `ADD`, `REMOVE`, `REPLACE`, `END`.

Окремої сторінки кухні немає: кухар працює через packing на дошці замовлень; аналітика атрибутить `KITCHEN` по перетину зміни і статусів.

### 8.2. Дошка замовлень

- Список non-draft, місто staff, newest first, polling, звук нового замовлення.
- Таби: ALL / NEW / IN_PROGRESS / DELIVERY / DONE / CANCELLED.
- Дати: 24H / 7D / 30D / custom.

**Створення телефонного замовлення:**

- lookup клієнта по телефону (`NONE | PHONE_ONLY | COMPLETE`);
- блокери eligibility (unpaid, ban, outstanding COD);
- ім’я, party size, локаль касира;
- DELIVERY/PICKUP, ASAP/слот, адреса + Maps;
- лінії каталогу + опції, промокод;
- лише `CASH_ON_DELIVERY` або `TERMINAL_ON_DELIVERY` + tendered;
- автостворення phone-only акаунта + SMS-інвайт;
- старт `NEW` / `UNPAID`, `phoneConfirmedByStaff=true`.

**Редагування (NEW / PREPARING):** додати / зняти лінії; addons; packed лінії в PREPARING не знімаються.

**План фулфілменту** (до READY включно): канал, час, адреса, fee → settlement / можливий Stripe refund комісії.

**Пакування:** чекліст у PREPARING; усі packed → авто `READY_FOR_PICKUP`.

**Переходи venue:**

- Accept: `NEW` → `PREPARING`
- Ready: після packing
- Handoff доставки: `READY` → `OUT_FOR_DELIVERY` (обов’язковий кур’єр, phone confirm для веб-замовлень, підтвердження cash change / cash credit)
- Самовивіз: `READY` → `DELIVERED` (+ авто PAID для COD)
- Скасування з причини (`CUSTOMER_REQUEST`, `OUT_OF_STOCK`, `ADDRESS_ISSUE`, `PAYMENT_ISSUE`, `DUPLICATE_ORDER`, `OTHER`) + опційно `customerAtFault`
- Restore з `CANCELLED` у попередній/обраний статус (не в DELIVERED)

Кур’єри: `GET /api/v1/shop/venue/couriers` + combobox.

API workflow-events є; **UI таймлайну немає**.

### 8.3. Промокоди закладу

`/protected/venue/promo-codes` — CRUD. Фільтри ACTIVE / INACTIVE / SCHEDULED / EXPIRED / EXHAUSTED, пошук, копіювання коду.  
`SUPERADMIN` вільно обирає філію; інші — scoped своїм містом/філією.

---

## 9. Панель кур’єра

`/protected/courier`. Ролі: `COURIER` | admin-like.

- Свої `OUT_FOR_DELIVERY`; адмін бачить усі в місті.
- Сортування: час створення vs час handoff (зберігається).
- Деталі: адреса, оплата, cash credit, checkbox surcharge collected, COD collected.
- Лінки навігації: Google Maps, Apple Maps, Waze.
- Єдиний перехід кур’єра: `OUT_FOR_DELIVERY` → `DELIVERED` (потрібно закрити cash-credit).
- Admin-like може скасувати out-for-delivery з цієї панелі.

---

## 10. Аналітика

`/protected/analytics`. Ролі: `ANALYST` | `ADMIN` | `SUPERADMIN`.

- Період (пресети + custom), фільтр по співробітнику.
- Глобально: виручка, delivered/cancelled, середні часи переходів NEW→PREP→READY→OUT→DELIVERED, виручка по днях, канал website vs venue-quick-order, лідерборд (групи VENUE / KITCHEN / COURIER).
- Scoped:
  - каса: accepted / ready / cancelled / addons після створення, час прийняття;
  - кухня: accepted/ready через tenure зміни, час приготування;
  - кур’єр: assigned / delivered / виручка, час доставки.

---

## 11. Фідбек і скарги

Категорії: `WEBSITE`, `STAFF`, `ORDER`, `OTHER`.  
Статуси: `OPEN` → `IN_PROGRESS` → `RESOLVED` | `DISMISSED` (термінальні, без reopen у звичайному PATCH).

**Гість** (`/protected/account/security/feedback` → список `/protected/account/complaints`):

- multipart create, message ≥ 20 символів;
- опційний `orderId` зі своїх замовлень, city/branch з вітрини;
- до **5** скріншотів, ≤ **2 MB**, png/jpeg/webp/gif, ImageIO-валідація;
- фільтр статусу і дат (OPEN/IN_PROGRESS завжди видно поза діапазоном);
- галерея скріншотів через auth URL.

**Адмін:** `GET/PATCH /api/v1/admin/shop/feedback` — статус, staffNotes, scope city/branch (`SUPERADMIN` ширше). Той самий UI фідбеку з triage.

---

## 12. Адмінка сутностей і superadmin

`/protected/admin` — `ADMIN` | `SUPERADMIN`.  
`/protected/superadmin` — лише `SUPERADMIN`, **той самий UI** (у ProfileMenu окремого лінка немає).

Generic CRUD через discovery `GET /api/v1/admin/get-entities`:

- `ShopProduct`
- `ShopOrder`
- `User`

Schema-driven форми, enums, JSON, пошук.

Альтернативне API продуктів `/api/v1/shop/admin/products` **у UI не використовується**.

---

## 13. Інтеграція iiko (детально)

Це **експорт доставок у iiko Cloud**, не двосторонній обмін меню.

### 13.1. Конфіг `shop.iiko` (`ShopIikoProperties`)

| Ключ | Зміст |
|---|---|
| `enabled` | дефолт `false`; якщо вимкнено — no-op |
| `strict` | дефолт `true`: фейл експорту **валює створення замовлення** |
| `base-url` | дефолт `https://api-ru.iiko.services` |
| `api-login` | логін Cloud API |
| `organization-id` | обов’язково якщо enabled |
| `terminal-group-id` | обов’язково якщо enabled |
| `order-type-id` | опційно |
| `menu-id` | опційно (external menu) |
| `cash-payment-type-id` | COD → iiko kind Cash |
| `card-payment-type-id` | онлайн CARD → Card |
| `terminal-payment-type-id` | термінал на доставці → Card |

Прод: змінні `SHOP_IIKO_*`. Клас сервісу: `ShopIikoSyncService`.

### 13.2. Протокол

1. `POST /api/1/access_token` з `{ apiLogin }`.
2. `POST /api/1/deliveries/create` з organization + terminalGroup + order.
3. Зберегти `iikoCorrelationId`, `iikoOrderId`; очистити або записати `iikoSyncError`.

### 13.3. Payload замовлення

- `externalNumber` = id замовлення в Mongo.
- `orderServiceType` **завжди** `DeliveryByCourier` (навіть для pickup).
- Клієнт: `name` = first+last, `type` = `regular`; телефон обов’язковий.
- Позиції: кожен рядок потребує `ShopProduct.iikoProductId`; `amount` = qty; `price` = cents/100.
- Адреса: мінімально street.name з `deliveryAddress.line1`.
- Коментар: note адреси + рядок cash change.
- Платіж: один payment за методом замовлення.

Каталог **не підтягується з iiko**. SKU мають бути замаплені вручну / міграціями (`iikoProductId`). Опції магазину не йдуть як iiko modifiers, лише як окремі товари, якщо в них теж є iiko id.

### 13.4. Коли синк викликається (`ShopOrderService`)

- **COD / термінал** (сайт, каса, правки ліній): одразу при create/mutate.
- **CARD:** лише після успішної оплати (`syncCardOrderToIikoAfterPayment`), якщо iiko-ідентифікаторів ще немає.

Немає: callback статусів з iiko назад у магазин, окремого pickup service type, pull номенклатури.

---

## 14. Каталог: сіди, фільтри, міграції з legacy

- `ShopCatalogSeedRunner`: порожня база → seed; інакше upsert drinks/extras, прибрати placeholder, злити `shop-product-names.json`, перебудувати fullText / фільтри.
- `ShopCatalogFilterDefinitions` — теги з історичних категорій Praha.
- Python + mongosh скрипти `scripts/sync-legacy-{rolls,sets,sushi,burgers,fish-dogs}-catalog.py` і `scripts/migrations/*` — синк з `praha.sushiboss.cz` у Mongo + картинки UI.

Публічні GET продуктів без JWT.

---

## 15. Безпека платформи, CORS, origin

- JWT filter, CSRF off, CORS: localhost:3000, Vercel, Cloudflare tunnels, ngrok; credentials; заголовок `Idempotency-Key`.
- Публічно: `/api/auth/**`, health, Stripe webhook, GET products, GET reviews.
- Решта `/api/v1/**` — Bearer.
- `FrontendOriginResolver` для лінків у листах (скасування видалення тощо) з тим самим allowlist.
- BCrypt паролі. Inactive / pending deletion не автентифікуються JWT (окрім restore через login).

---

## 16. Карта маршрутів UI

### Публічні

`/`, `/shop/[category]`, `/shop/product/[id]`, `/shop/cart`, `/shop/order-complete`, інфосторінки §7, `/faq`.

### Автентифікація

`/auth/login`, `/register`, `/forgot`, `/reset`, `/oauth/callback`, `/set-password`, `/profile-setup`, `/complete-account`, `/cancel-account-deletion`.

### Protected

| Шлях | Хто |
|---|---|
| `/protected/account` | будь-який повний JWT |
| `/protected/account/orders` | гість |
| `/protected/account/security` | гість |
| `/protected/account/security/feedback` | гість (адмін — triage) |
| `/protected/account/complaints` | гість |
| `/protected/venue` | VENUE / admin |
| `/protected/venue/promo-codes` | VENUE / admin |
| `/protected/courier` | COURIER / admin |
| `/protected/analytics` | ANALYST / admin |
| `/protected/admin` | ADMIN / SUPERADMIN |
| `/protected/superadmin` | SUPERADMIN |

---

## 17. Карта основних API

### Магазин (гість)

- `GET /api/v1/shop/products`, `/{id}`, `/{id}/options`
- `GET/POST/PATCH/DELETE /api/v1/shop/reviews`
- `POST /api/v1/shop/promo-codes/validate`
- `POST /api/v1/shop/bookings:checkout`
- `POST /api/v1/shop/orders`, `GET /me`, `GET /checkout-options`
- `POST/GET /api/v1/shop/feedback`, скріншоти

### Заклад / кур’єр / аналітика / адмін

- `/api/v1/shop/venue/orders` (+ lines, options, fulfillment, status, phone-confirmed, workflow-events)
- `GET /api/v1/shop/venue/customers:lookup`
- `GET /api/v1/shop/venue/couriers`
- `/api/v1/shop/venue/shift` (start/end/members/replace)
- `/api/v1/shop/courier/orders` (+ PATCH status)
- `/api/v1/shop/analytics/summary`, `/staff`
- `/api/v1/admin/shop/promo-codes`
- `/api/v1/admin/shop/feedback`
- `/api/v1/admin/get-entities` + `/api/v1/crud/{shop-product,shop-order,users}`
- `/api/v1/shop/admin/products` (без UI)
- `/api/v1/stripe/webhook`

### Юзер / auth

- `/api/auth/register|login|check-availability`
- `/api/auth/oauth/{provider}/…`
- `/api/auth/mfa/…`, `/api/v1/mfa/…`
- `/api/auth/email-verification/*`, `/api/auth/phone-verification/*`
- `/api/auth/password-reset/*`
- `/api/auth/phone-order-invite/validate|complete`
- `/api/auth/account-deletion/cancel`
- `/api/v1/users/me` (+ password, refresh-session, DELETE)
- `/api/v1/users/sessions`
- `/api/v1/users/me/delivery-address-book`

---

## 18. UX-дрібниці, які теж є фічами

- Safe-area insets у хедері (мобільні notch).
- `DynamicFavicon`.
- `LocaleInitializer` + подію `locale:changed` / `sushiboss:city-changed`.
- `EmailVerificationDialog`, `PhoneVerificationDialog`.
- `ViewportAnchoredTooltip`, `InfoTooltip`, `FeatureTooltip`.
- `VerifiedPurchaseBadge`.
- Блокування скролу під модалками (`useModalScrollLock`).
- DatePicker / TimePicker / OptionSelect.
- Звук нового замовлення на venue.
- Pre-release режим middleware.

---

## 19. Чого в цьому стеку немає (свідомо / ще не зроблено)

Це не баги, а межі поточного коду — корисно, щоб звіт був повним:

1. Немає pull меню / стоку з iiko; немає зворотного статусу з iiko.
2. Pickup у iiko все одно йде як `DeliveryByCourier`.
3. Немає складського холду SKU (тільки pending booking).
4. Немає GPS-трекінгу кур’єра для гостя.
5. Немає клієнтського self-cancel.
6. Немає структурованих алергенів / калорій на SKU.
7. Stripe currency не перемикається по місту (дефолт CZK).
8. Сервер не рахує distance-based delivery fee — приймає `deliveryFeeCents` з клієнта (pickup обнуляє).
9. Немає окремого UI кухні; немає UI таймлайну workflow-events.
10. Немає UI менеджера сесій на Security (API є).
11. Ліміт одночасних сесій у конфігу фактично знятий (`Integer.MAX_VALUE`).
12. Сторінка superadmin не винесена в ProfileMenu.
13. Категорії legacy OpenCart (піца, «сети −40%») у цьому застосунку **немає**.

---

## 20. Зведення бізнес-правил (чеклист)

1. Замовлення з сайту — лише з логіном і телефоном.
2. Картка = booking → Stripe → webhook → iiko; готівка/термінал = одразу order → iiko.
3. COD/термінал на сайті після першого DELIVERED + антиабуз ліміти.
4. Готівка вимагає tendered ≥ total; решта для каси/iiko-коментаря.
5. Pickup обнуляє доставку; delivery потребує повну адресу.
6. Слоти: 15 хв / 2 год lead / 7 днів / години CZ vs UA.
7. Промо: місто/філія, caps, min subtotal, три типи знижки.
8. Відгук: один на товар на юзера; verified якщо товар колись був у замовленні.
9. Soft-delete 30 днів; логін або cancel-лінк відновлює.
10. Venue-дії переважно лише під час зміни; кур’єр тільки DELIVERED з OUT_FOR_DELIVERY.
11. iiko: outbound delivery, `iikoProductId` обов’язковий на позиціях, `strict` ламає checkout при фейлі.

---

*Звіт зібрано з контролерів, сервісів і сторінок актуального репозиторію, не з маркетингових текстів.*
