# Промпт: sales-led prebuilt site → claim account

Скопіюй **весь** файл новому агенту. Це бриф на **продукт + UX/UI** (адмін платформи і проспект), не на одразу кодити.

Дата рішень: 2026-11-28. Репозиторії: `bookslot_ui` (Next.js) і `bookslot_server` (Spring Boot).

---

## ОБОВ’ЯЗКОВО: модель усіх субагентів

**Кожен** sub-agent / Task / explore / generalPurpose, який ти викликаєш у цій роботі, має бути **лише**:

- у UI Cursor: **Grok 4.6 Medium**
- у параметрі `model` інструмента Task: **`cursor-grok-4.6-medium`**

Заборонено: інші моделі (Opus, Sonnet, GPT, Gemini, Composer, Grok 4.7, High, Fast, тощо). Не опускай `model` — тоді субагент успадкує батька; **завжди передавай `model: "cursor-grok-4.6-medium"` явно.**

Якщо інструмент не приймає цю модель — **зупинись** і напиши людині. Не підміняй «найближчою».

Спочатку (обов’язково, паралельно, обидва на `cursor-grok-4.6-medium`):

1. **UX/UI senior engineer** — екрани, ієрархія, порожні/помилкові стани, мобайл WhatsApp, apex vs subdomain.
2. **Sales / GTM спеціаліст** — що саме кидати клієнту в чат, тон, тертя claim, що адмін готує за 10 салонів.

Після їх відповідей — ти зводить один UX-спек. Код / PR / міграції **не** писати, поки людина не скаже «роби».

---

Ти ведеш фічу Bookslot: **спочатку готовий сайт під конкретного покупця, потім він створює акаунт і сайт стає його**. Це інверсія поточного self-serve (`/` → `/onboarding` → реєстрація → wizard hostLabel → publish).

Мова відповіді: **українська**. Ідентифікатори, URL, API, ролі — **English**.

---

## Рішення, які вже прийняті (не перевідкривати без причини)

### GTM

1. Засновник (Sam) — platform admin. Збирає ~10 сайтів салонів **наперед**, один під проспекта.
2. Клієнту в чат кидає **дві окремі ссилки** (не код «вставте в поле»):
   - вітрина: `https://{hostLabel}.bookslot.online`
   - claim: `https://bookslot.online/claim/{token}`
3. Вітрина — щоб подивитись. Claim — щоб забрати собі. Claim **не** класти в Instagram / сторіз.
4. На вітрині банер «Це ваш сайт — створити акаунт», але кнопка веде на **apex claim-лінк**, не «хто відкрив піддомен — той власник».
5. **Rename `hostLabel` після claim — не в цій фічі.** Адмін одразу ставить нормальний бренд (`marianails`, не `prospect-7`).
6. Не чіпати demo `velvetnails` / `ws_oksananails` / comped billing.

### Claim-токен

- Одноразовий секрет у URL. У БД лише **hash**, не raw.
- **TTL = 14 днів** з моменту видачі (`expiresAt`). Потім лінк мертвий; сайт **не** зникає. Адмін видає новий токен (rotate), старий revoke.
- First successful claim wins. Email-lock **не** в v1.
- Невалідний / expired / consumed / вже CLAIMED → зрозумілий екран, без 500.

### Ownership і адмін

- Сьогодні власник — на **User** (`parameters.workspaceId` + `hostLabel`), не поле на `BookslotWorkspace`. JWT копіює bind.
- Один salon workspace на non-admin user: повторний onboarding create з іншим label → `409 workspace_already_exists`.
- `ROLE_ADMIN` / `SUPERADMIN` обходить `BookslotWorkspaceGuard`, але **onboarding create біндить current user**. Адмін **не** створює 10 сайтів через поточний wizard — зламає свій акаунт.
- Provision **не** пише `parameters.workspaceId` адміна. Адмін лишається platform admin (підтримка), **не** salon owner для білінгу.
- Заборонено: bind-by-subdomain; віддати пароль адміна; transfer з bind Сама.

### Хости (критично для UX)

| Host | Що |
|------|-----|
| `bookslot.online` (apex) | лендинг, `/auth/*`, `/onboarding`, `/admin`, **`/claim/{token}`** |
| `{hostLabel}.bookslot.online` | публічна вітрина |

Cookie `at` **не** шариться між apex і subdomain. Middleware **блокує `/auth` і `/onboarding` на salon host** (редірект на `/` салону). Тому реєстрація/логін/claim — **тільки apex**. Адмінка салону теж розрахована на apex.

### Білінг (уже в проді, не вигадуй інше)

- Підписка **на workspace** (`BookslotSubscription.workspaceId`), не на User. Stripe customer на підписці, Checkout metadata = `workspaceId`.
- Зараз 14-денний trial стартує на **publish** (`startTrialIfAbsent`) і ще може стартувати як side effect `getOrCreateForWorkspace` / `bookingsEnabled` на published без рядка. Для unclaimed це **дірка** — закрити.
- Unpaid / кінець trial → гостьові бронювання **freeze** (HTTP 402 `subscription_required`). Сайт **залишається опублікованим**. Staff reservation billing не чекає.
- Нагадування: `BillingBanner` в `AdminShell` + `/admin/billing`. Окремого dunning-листа на сервері немає (не блокер v1).

### Життєвий цикл сайту (узгоджено)

**Unclaimed (адмін зібрав, клієнт ще не забрав):**

- Сайт видно за публічним URL (щоб «вау»).
- Гості **не бронюють**.
- Trial **не** йде. 14 днів claim-токена ≠ 14 днів trial.
- Stripe **не** чіпає адміна.
- Сайт **не** автодеактивується, коли токен expired.

**Після claim:**

- Bind на User проспекта, новий JWT, `SALON_OWNER`.
- Skip wizard «обери hostLabel + створи workspace». Контент уже є.
- **Тоді** стартує звичний 14-денний trial.
- Далі як прод: нагадування оплатити; не заплатив — вітрина жива, записи гостей стоп.

Self-serve `/onboarding` **залишається** паралельно.

Google OAuth у `bookslot_ui` **немає** (на сервері pidkati є `oauth_next`). v1 = email/password. `next=` має переживати register/login. Login сьогодні **слабший** за `safeNextPath` (open redirect) — у спеку закласти виправлення, без цього claim-лінки небезпечні.

---

## Що має вийти з UX/UI + Sales субагентів

Не абстрактний SaaS. Конкретні екрани Bookslot, українською копірайтом (плюс en-рядки в i18n-стилі проєкту).

### A. Адмін платформи (Sam) — зручно готувати 10 клієнтів

Продумати:

- Де живе список provisioned сайтів (окремо від salon `/admin/calendar`). `AdminShell` зараз **редіректить на `/onboarding`, якщо в JWT немає `workspaceId`** — для `ROLE_ADMIN` це треба зняти, інакше адмін не зайде.
- Створення: `hostLabel`, валюта, мінімум щоб виглядало як салон (hero, 3 послуги з ціною, години, місто). Редагування існуючими admin API (guard уже пускає admin на будь-який id). Контекст workspace — URL або заголовок, **не** bind JWT адміна.
- Одна кнопка: «Показати клієнту» / «Скопіювати лінки» → буфер: вітрина + claim URL. Видно TTL (14 днів), статус `UNCLAIMED | CLAIMED | token expired`.
- Rotate/resend токена, якщо клієнт загубив або 14 днів минуло.
- Не показати адміну «Оплатити» за чужий unclaimed сайт (checkout з його email).
- Після claim: сайт зникає з «черги проспектів» або позначається claimed; адмін може відкрити для підтримки, не як owner.

### B. Проспект — зручно активувати і прив’язати сайт

Happy path:

1. Відкрив вітрину на subdomain → бачить готовий сайт + спокійний банер (не watermark на всю сторінку).
2. CTA → apex `/claim/{token}`.
3. Немає акаунта → `/auth/register?next=/claim/{token}`. Є → `/auth/login?next=/claim/{token}`.
4. Після auth автоматичний (або одна кнопка) claim → `/admin/calendar` на **apex**, сайт уже його.
5. Далі billing-банер як у звичайного власника.

Продумати стани: expired, already claimed, already has another workspace, два люди з одним лінком, відкрив claim на телефоні в Instagram in-app browser, повернувся після bounce, адмін підкрутив сайт між переглядом і claim.

**Не робити:** поле «введіть код активації» як основний шлях.

### C. Sales-пакет «що кидати в WhatsApp»

Короткий шаблон повідомлення (uk), що копіювати з адмінки одним кліком. Пояснити клієнту двома реченнями: перший лінк — сайт, другий — «стане вашим, діє 14 днів».

---

## Технічний каркас (для узгодження з UX, не імплементація)

Приклади API (імена можна уточнити, поведінка — ні):

```
POST /api/v1/bookslot/platform/workspaces
     AUTH ROLE_ADMIN | SUPERADMIN
     BODY { hostLabel, defaultCurrency }
     → workspace; НЕ bind caller; НЕ owner JWT

GET  /api/v1/bookslot/platform/workspaces

POST /api/v1/bookslot/platform/workspaces/{id}/claim-tokens
     BODY { }  → { token, expiresAt, claimUrl, storefrontUrl }
     expiresAt = now + 14 days

POST .../claim-tokens:revoke

GET  /api/v1/bookslot/public/claim/{token}
     public metadata: hostLabel, title, status, expiresAt

POST /api/v1/bookslot/public/workspaces:claim
     AUTH user, BODY { token }
     → { workspace, accessToken } як onboarding create
```

Дані (орієнтир):

- Workspace: `ownerUserId?`, `provisionedByUserId`, `claimStatus`, `claimedAt`, `published`
- `BookslotWorkspaceClaim`: `workspaceId`, `tokenHash`, `expiresAt`, `consumedAt`, `provisionedByUserId`
- Dual-write: на claim і `ownerUserId`, і `user.parameters.workspaceId` + `hostLabel`. Не мігрувати SoT в v1.
- `startTrialIfAbsent` / lazy insert **тільки якщо CLAIMED**. Unclaimed published не створює TRIAL.
- Публічний `by-host`: self-serve unpublished drafts лишаються 404. Unclaimed sales-сайт — видимий, `bookingsEnabled=false`.
- `GET /api/v1/bookslot/admin/billing` сьогодні бере workspace **з User** — не ламати owner path; platform admin не checkout-ить unclaimed.

Reserved labels: `www`, `api`, `admin`, `app`, `mail`, `static`, `assets`, `auth`, `onboarding`, `localhost`, `bookslot`.

Досліди код, не вір цьому файлу сліпо, якщо він розійшовся з репо — цитуй файли.

Почати читати: `docs/PRODUCTION.md`; `BookslotOnboardingService`, `BookslotWorkspace`, `BookslotWorkspaceGuard`; `BookslotBillingService`; `AuthServiceImpl.register`; UI `/onboarding`, `/auth/register`, `AdminShell`, `middleware.ts`, storefront `app/salon`.

---

## Поза v1

Rename `hostLabel`; email-lock токена; preview-піддомен; Google OAuth claim; dunning email; поле активаційного коду; hijack demo; видалення сайту через 14 днів unclaimed.

---

## Формат відповіді головного агента

1. Коротко as-is (обмеження коду, які б’ють UX).
2. Висновки субагентів UX/UI і Sales (зведені, не два есе).
3. Екрани адміна: список, створення, «скопіювати лінки», expired/claimed.
4. Екрани проспекта: вітрина, `/claim/{token}`, auth `next=`, успіх, помилки.
5. Текст WhatsApp + що саме копіює кнопка.
6. Як 14 днів токена vs 14 днів trial не плутати в UI (підписи).
7. Відкриті питання (макс. 5), лише якщо блокують макети.

Не імплементуй. Після затвердження UX — окремий план коду.
