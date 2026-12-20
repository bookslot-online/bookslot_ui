# Покроковий гайд: зібрати Bookslot у продакшн (домен GoDaddy + 2 репозиторії + MongoDB)

Цей документ пояснює **один конкретний і найзручніший для новачка шлях**: мінімум серверної адмінки, оплата лише за те, що реально крутиться, підтримка **wildcard-піддоменів** для салонів (`velvetnails.твійдомен.online`).

> **Уяви, що збираєш LEGO:** є **коробка сайту** (`bookslot_ui`), **коробка API** (`bookslot_server`), **склад даних** (MongoDB), **швидка пам’ять** (Redis), і **табличка з адресою** (твій домен на GoDaddy). Нижче — номери кроків у правильному порядку.

---

## Що вийде в кінці

| Адреса | Що там |
|--------|--------|
| `https://твійдомен.online` | Платформа Bookslot (лендінг, реєстрація, онбординг) |
| `https://www.твійдомен.online` | Те саме (редирект або дзеркало) |
| `https://будь-який-лейбл.твійдомен.online` | Сайт салону після публікації в онбордингу |
| `https://api.твійдомен.online` | Spring Boot API (користувачі напряму сюди не заходять) |

Далі в тексті **приклад домену** — `bookslot.online`. Якщо купив інший — скрізь підстав **свій** домен і зміни `PLATFORM_ROOT_DOMAIN` (див. крок 8). Якщо домен не `bookslot.online`, треба ще оновити CORS у `bookslot_server` (кінець документа).

---

## Скільки це коштує (орієнтовно, 2026)

| Сервіс | Навіщо | Ціна |
|--------|--------|------|
| [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) M0 | Продакшн-база | **$0** (малий трафік; потім апгрейд) |
| [Upstash Redis](https://upstash.com/) | Сесії / кеш API | **$0** на free tier |
| [Railway](https://railway.app/) | Docker з `bookslot_server` | **~$5–15/міс** (за фактичне використання) |
| [Vercel](https://vercel.com/) Pro | Next.js + **wildcard** `*.домен` | **~$20/міс** (Hobby **не** дає wildcard — для Bookslot потрібен Pro) |
| GoDaddy | Домен уже куплений | Раз на рік |
| Cloudflare DNS | Безкоштовні DNS + простіше wildcard | **$0** (рекомендовано) |

**Разом на старті:** орієнтовно **$25–35/міс** + домен. Дешевший варіант «один VPS» можливий, але він складніший; цей гайд свідомо простий.

---

## Що підготувати на комп’ютері (один раз)

1. Акаунт **GitHub** і обидва репозиторії вже запушені:
   - `bookslot_ui` (Next.js)
   - `bookslot_server` (Spring Boot, є `Dockerfile`)
2. Електронна пошта для реєстрацій на Atlas / Railway / Vercel.
3. Доступ до **GoDaddy** → твій домен → DNS.
4. Блокнот для **секретів** (паролі, ключі). **Ніколи** не коміть їх у git.

---

## Крок 1. MongoDB Atlas (продакшн база)

### 1.1 Створити кластер

1. Зайди на https://cloud.mongodb.com/ → **Sign up** / **Log in**.
2. **Create** → **Deployment** → **M0 FREE** (Shared).
3. Хмарний провайдер і регіон — ближче до користувачів (наприклад **Frankfurt** для ЄС).
4. Ім’я кластера — будь-яке, напр. `bookslot-prod`.
5. Натисни **Create Deployment**.

### 1.2 Користувач бази

1. **Database Access** → **Add New Database User**.
2. Метод: **Password**.
3. Ім’я, напр. `bookslot_api_user`.
4. Пароль — **згенеруй довгий** (збережи в блокнот).
5. Privileges: **Read and write to any database** (для M0 цього достатньо).
6. **Add User**.

### 1.3 Доступ з інтернету (IP)

1. **Network Access** → **Add IP Address**.
2. Для Railway спочатку: **Allow Access from Anywhere** (`0.0.0.0/0`).  
   *(Пізніше можна звузити; без цього API часто не підключиться.)*
3. **Confirm**.

### 1.4 Connection string

1. **Database** → **Connect** → **Drivers** → **Java**.
2. Скопіюй рядок на кшталт:

```
mongodb+srv://bookslot_api_user:<PASSWORD>@bookslot-prod.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

3. Заміни `<PASSWORD>` на реальний пароль (спецсимволи в URL треба **percent-encode**, напр. `@` → `%40`).
4. Це твій **`MONGODB_URI`**. Збережи.

### 1.5 Ім’я бази

У проєкті за замовчуванням: **`MONGODB_DATABASE=bookslot`**.  
Atlas створить базу автоматично при першому записі — окремо «створювати БД» не треба.

### 1.6 Перевірка (необов’язково)

Через **MongoDB Compass** встав той самий URI → **Connect**. Якщо підключилось — Atlas готовий.

---

## Крок 2. Redis (Upstash)

1. https://console.upstash.com/ → **Create database**.
2. Регіон — той самий, що й API (Європа).
3. **TLS** увімкнено (за замовчуванням на Upstash).
4. На вкладці **Details** скопіюй **`REDIS_URL`** (`rediss://…`, TLS).

> Spring у **prod** читає саме **`REDIS_URL`** (`spring.data.redis.url` у `application-prod.yml`), а **не** окремі `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD`.

Один інстанс API на Railway достатній. Лічильники auth/hourly уже в Redis — готові до **двох** реплік, коли знадобляться.

Помаранчева хмара на `api` і `APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS=true` уже зроблені в ops. Далі — [docs/CLOUDFLARE-ABUSE-PROTECTION.md](CLOUDFLARE-ABUSE-PROTECTION.md) (WAF 2 POST / 10s / IP, Managed Challenge на платних POST, **не** на login, Skip First для Stripe).

---

## Крок 3. Задеплоїти API (`bookslot_server`) на Railway

### 3.1 Новий проєкт

1. https://railway.app/ → **New Project** → **Deploy from GitHub repo**.
2. Обери репозиторій **`bookslot_server`**.
3. Railway побачить `Dockerfile` — залиш **Dockerfile** як спосіб білду.

### 3.2 Домен API

1. Сервіс → **Settings** → **Networking** → **Generate Domain** (тимчасовий `*.up.railway.app`).
2. Потім **Custom Domain** → додай **`api.твійдомен.online`** (DNS налаштуємо в кроці 7).
3. Railway покаже **CNAME** — запиши його (напр. `xxxx.up.railway.app`).

### 3.3 Порт

У `application.yml` порт: `${PORT:9999}`. Railway **сам** задає змінну `PORT` — **нічого міняти в коді не треба**.

### 3.4 Змінні середовища (API)

Відкрий сервіс → **Variables** і додай **усі** з таблиці нижче.  
Значення в колонці «Приклад» — **шаблони**, підстав свої.

#### Обов’язкові для старту `prod`

| Змінна | Що вписати |
|--------|------------|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `MONGODB_URI` | рядок з кроку 1.4 |
| `MONGODB_DATABASE` | `bookslot` |
| `REDIS_URL` | `rediss://…` з Upstash (крок 2). Не підставляй окремо host/port/password — prod їх не читає. |
| `JWT_SECRET` | довга випадкова строка **≥ 32 символів** (напр. згенеруй: `openssl rand -base64 48`) |
| `ADMIN_USERNAME` | технічний логін (не для клієнтів), напр. `ops_admin` |
| `ADMIN_PASSWORD` | довгий пароль |
| `FRONTEND_URL` | `https://твійдомен.online` (без слеша в кінці) |
| `EMAIL_FROM` | `noreply@твійдомен.online` |
| `EMAIL_FROM_NAME` | `Bookslot` |
| `SMTP_HOST` | SMTP твого поштового сервісу (див. крок 9) |
| `SMTP_PORT` | зазвичай `587` |
| `SMTP_USERNAME` | логін SMTP |
| `SMTP_PASSWORD` | пароль SMTP |
| `STRIPE_SECRET_KEY` | `sk_live_...` або `sk_test_...` на тесті |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` після створення webhook (крок 10) |
| `OPENAI_API_KEY` | ключ OpenAI (якщо фіча AI увімкнена) |
| `GEMINI_API_KEY` | ключ Google Gemini (переклади / копірайт у адмінці) |
| `GOOGLE_OAUTH_CLIENT_ID` | з Google Cloud Console |
| `GOOGLE_OAUTH_CLIENT_SECRET` | з Google Cloud Console |
| `GOOGLE_OAUTH_REDIRECT_URI` | `https://api.твійдомен.online/api/auth/oauth/google/callback` |

#### Apple Sign-In (якщо не використовуєш)

Spring у `prod` очікує змінні. Якщо Apple **не** потрібен — постав **тимчасові** значення-заглушки (будь-які непорожні рядки), доки не налаштуєш Apple Developer:

| Змінна | Заглушка |
|--------|----------|
| `APPLE_OAUTH_CLIENT_ID` | `disabled` |
| `APPLE_OAUTH_TEAM_ID` | `disabled` |
| `APPLE_OAUTH_KEY_ID` | `disabled` |
| `APPLE_OAUTH_PRIVATE_KEY` | `disabled` |
| `APPLE_OAUTH_REDIRECT_URI` | `https://твійдомен.online` |

#### Bookslot Stripe (підписка SaaS)

| Змінна | Що це |
|--------|--------|
| `BOOKSLOT_STRIPE_PRICE_USD` | `price_...` з Stripe Dashboard |
| `BOOKSLOT_STRIPE_PRICE_EUR` | те саме для EUR |
| `BOOKSLOT_STRIPE_PRICE_CZK` | те саме для CZK |
| `BOOKSLOT_STRIPE_PRICE_UAH` | те саме для UAH |
| `BOOKSLOT_BILLING_PAYMENTS_ENABLED` | `true` коли готовий брати гроші в проді |

Валюти, якими не користуєшся — **залиш порожніми**.

Детальніше: `bookslot_server/STRIPE_SETUP.md`.

#### Опційно (можна не чіпати на старті)

| Змінна | За замовчуванням |
|--------|------------------|
| `JWT_TTL_SECONDS` | `36000` (10 годин; дефолт у коді **36000**) |
| `APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS` | `true` (**уже** в ops після orange-cloud на `api`; не вимикай) |
| `CAPTCHA_ENABLED` | `true` після того як `CAPTCHA_SECRET` стоїть у Railway (секрет не коміть і не вставляй у чат) |
| `CAPTCHA_SECRET` | секрет віджета Turnstile (Railway Variables, не git) |
| `CAPTCHA_HOSTNAMES` | `bookslot.online,www.bookslot.online` (без localhost у проді) |
| `BOOKSLOT_REGISTER_VERIFICATION_REQUIRED` | `true` |
| `PHONE_SMS_PROVIDER` | `logging` (SMS не відправляє, лише лог) |

### 3.5 Деплой і health check

1. **Deploy** → дочекайся зеленого статусу.
2. Відкрий `https://ТИМЧАСОВИЙ.up.railway.app/actuator/health` — має бути `{"status":"UP"}` або 200.
3. Якщо **crash loop** — **Deployments** → **View Logs**. Типові причини: забули `MONGODB_URI`, Redis, `JWT_SECRET`, SMTP.

> **Важливо:** у **prod** **не** використовуй демо-користувача `bookslot_owner` / `demo123` — він лише для `dev` (`BookslotStaffSeedRunner`). Реєструй звичайних користувачів через сайт.

---

## Крок 4. Задеплоїти сайт (`bookslot_ui`) на Vercel

### 4.1 Імпорт проєкту

1. https://vercel.com/ → **Add New** → **Project** → імпорт **`bookslot_ui`** з GitHub.
2. Framework: **Next.js** (визначиться автоматично).
3. **Root Directory** — корінь репо.
4. Build command: `npm run build` (за замовчуванням).
5. **Deploy** (перший раз можна без усіх env — потім додаси).

### 4.2 Environment Variables (Vercel)

**Project → Settings → Environment Variables** → для **Production**:

| Змінна | Значення |
|--------|----------|
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.твійдомен.online` **(HTTPS, без слеша в кінці)** |
| `PLATFORM_ROOT_DOMAIN` | `твійдомен.online` (лише домен, **без** `https://`) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | ключ Google Maps (адреса салону в онбордингу) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | `0x4AAAAAAG5VZKueL_nlhK-p` (публічний site key існуючого віджета) |

**НЕ виставляй у проді:**

- `DEV_HOST_LABEL` — інакше головна сторінка може поводитись як салон.

Після зміни змінних: **Deployments** → останній деплой → **Redeploy**.

### 4.3 Домени на Vercel (потрібен Pro для wildcard)

1. **Settings → Domains**.
2. Додай:
   - `твійдомен.online`
   - `www.твійдомен.online`
   - `*.твійдомен.online` ← **обов’язково** для салонів
3. Vercel покаже, **які DNS-записи** створити (часто CNAME / A). **Не закривай** цей екран — він знадобиться в кроці 7.

---

## Крок 5. DNS: поєднати GoDaddy + Cloudflare (рекомендовано)

Wildcard і TLS простіше, якщо DNS керує **Cloudflare** (безкоштовно), а домен лишається купленим на GoDaddy.

### 5.1 Додати сайт у Cloudflare

1. https://dash.cloudflare.com/ → **Add a site** → введи `твійдомен.online`.
2. План **Free**.
3. Cloudflare покаже **2 nameserver** (напр. `ada.ns.cloudflare.com`).

### 5.2 Переключити nameservers на GoDaddy

1. GoDaddy → **My Products** → домен → **DNS** або **Manage**.
2. **Nameservers** → **Change** → **Custom**.
3. Встав **обидва** NS від Cloudflare → зберегти.
4. Чекай від **15 хвилин до 24 год** (часто швидше). У Cloudflare статус стане **Active**.

### 5.3 DNS-записи в Cloudflare

У **DNS → Records** створи (Vercel і Railway дадуть точні значення — нижче логіка):

| Тип | Ім’я | Значення | Проксі |
|-----|------|----------|--------|
| CNAME | `@` | те, що дав Vercel для apex *(або A-записи Vercel)* | **DNS only** (сіра хмара) для Vercel apex |
| CNAME | `www` | `cname.vercel-dns.com` (або з інструкції Vercel) | DNS only |
| CNAME | `*` | `cname.vercel-dns.com` (wildcard для UI) | DNS only |
| CNAME | `api` | `xxxx.up.railway.app` (з Railway Custom Domain) | **Proxied** (помаранчева хмара) — **вже** в ops |

> **Сіра хмара (DNS only)** для Vercel `@` / `www` / `*` — інакше wildcard TLS на Vercel ламається. **`api`** має бути **помаранчева** (WAF / Bot Fight). Не оранж-клауди Vercel apex і wildcard.

Кліки WAF, Stripe Skip First, Turnstile-флаг: [docs/CLOUDFLARE-ABUSE-PROTECTION.md](CLOUDFLARE-ABUSE-PROTECTION.md). `APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS=true` уже виставлено.

### 5.4 Якщо хочеш лишити DNS тільки в GoDaddy

Можна **без Cloudflare**: у GoDaddy **DNS Management** створи ті самі CNAME/A, які показали Vercel і Railway. Wildcard `*` теж CNAME на Vercel. Перевага Cloudflare — зручніша панель і менше плутанини з wildcard.

---

## Крок 6. Перевір, що «все з’єдналось»

Чеклист (галочки став собі в блокноті):

- [ ] `https://api.твійдомен.online/actuator/health` → UP
- [ ] `https://твійдомен.online` → лендінг Bookslot (не салон)
- [ ] `https://velvetnails.твійдомен.online` → демо-салон (seed при першому старті API)
- [ ] Реєстрація нового акаунта → лист на пошту (якщо SMTP правильний)
- [ ] Онбординг → публікація → `https://твій-лейбл.твійдомен.online` відкривається

### Smoke з ноутбука

У папці `bookslot_ui`:

```bash
cd /шлях/до/bookslot_ui
API=https://api.твійдомен.online WEB=https://твійдомен.online npm run smoke
```

Успіх — скрипт завершився без помилок.

---

## Крок 7. Google Maps (адреса в онбордингу)

1. https://console.cloud.google.com/ → **APIs & Services** → **Credentials**.
2. **Create credentials** → **API key**.
3. Обмеж ключ:
   - **Application restrictions** → **HTTP referrers**
   - Додай: `https://твійдомен.online/*`, `https://*.твійдомен.online/*`
4. **API restrictions** → увімкни **Places API** (і те, що просить консоль для Autocomplete).
5. Ключ у Vercel: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

---

## Крок 8. Google OAuth (вхід через Google)

1. Google Cloud Console → **OAuth consent screen** → налаштуй (External / Internal).
2. **Credentials** → **OAuth client ID** → **Web application**.
3. **Authorized JavaScript origins:**
   - `https://твійдомен.online`
   - `https://www.твійдомен.online`
4. **Authorized redirect URIs:**
   - `https://api.твійдомен.online/api/auth/oauth/google/callback` (той самий рядок, що в `GOOGLE_OAUTH_REDIRECT_URI` на Railway).
5. Client ID / Secret → у змінні Railway.

`FRONTEND_URL` на API має збігатися з тим, куди редіректить UI після логіну.

---

## Крок 9. Пошта (SMTP)

Без SMTP не працюють: підтвердження email, MFA на пошту, скидання пароля.

Підійде:

- [Resend](https://resend.com/), [SendGrid](https://sendgrid.com/), [Mailgun](https://www.mailgun.com/), пошта хостингу.

Приклад для Resend SMTP:

| Змінна | Значення |
|--------|----------|
| `SMTP_HOST` | `smtp.resend.com` |
| `SMTP_PORT` | `465` або `587` |
| `SMTP_USERNAME` | `resend` |
| `SMTP_PASSWORD` | API key з Resend |
| `EMAIL_FROM` | верифікований відправник, напр. `noreply@твійдомен.online` |

У Resend додай домен і **DNS-записи** (TXT/MX) — їх теж у Cloudflare або GoDaddy.

---

## Крок 10. Stripe (платна підписка Bookslot)

1. [Stripe Dashboard](https://dashboard.stripe.com/) → **Products** → створи продукт «Bookslot Monthly» з цінами (USD/EUR/…).
2. Скопіюй кожен **Price ID** (`price_...`) у `BOOKSLOT_STRIPE_PRICE_*` на Railway.
3. **Developers → Webhooks → Add endpoint**  
   URL: `https://api.твійдомен.online/api/v1/stripe/webhook`  
   Події (мінімум для billing):  
   `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.payment_failed`
4. **Signing secret** → `STRIPE_WEBHOOK_SECRET`.
5. Live keys → `STRIPE_SECRET_KEY`. На тесті — `sk_test_...`.

Повна інструкція: `bookslot_server/STRIPE_SETUP.md`.

---

## Крок 11. Як це все працює разом (схема)

```text
Користувач
    │
    ▼
https://твійдомен.online  ──►  Vercel (bookslot_ui, Next.js)
    │                              │
    │                              │  NEXT_PUBLIC_API_BASE_URL
    ▼                              ▼
https://salon.твійдомен.online     https://api.твійдомен.online
 (той самий Vercel, інший Host) ──► Railway (bookslot_server)
                                         │
                                         ├──► MongoDB Atlas (bookslot)
                                         └──► Upstash Redis
```

1. Браузер відкриває **UI** на Vercel.
2. UI ходить на **API** з `NEXT_PUBLIC_API_BASE_URL`.
3. API читає/пише **MongoDB**; сесії — **Redis**.
4. Host `salon.твійдомен.online` → middleware UI визначає `hostLabel=salon` → показує вітрину салону.
5. Домен куплений на GoDaddy, але **адреси в інтернеті** вказують через DNS (краще Cloudflare) на Vercel і Railway.

Технічні деталі apex/subdomain: `docs/PRODUCTION.md`.

---

## Крок 12. Після запуску (безпека та гігієна)

1. **Ротація секретів:** `JWT_SECRET`, паролі SMTP, Stripe — нікому не показуй.
2. **MongoDB Atlas:** увімкни **backup** на платному плані, коли з’являться реальні клієнти.
3. **Не коміть** `.env.local` — лише `.env.example` у git.
4. Демо `bookslot_owner` / `demo123` — **тільки локально в dev**.
5. Оновлення коду: push у `main` → Vercel і Railway **самі** перезбирають (якщо увімкнено auto-deploy).

---

## Якщо домен НЕ `bookslot.online`

1. UI: `PLATFORM_ROOT_DOMAIN=твійдомен.online`.
2. API: `FRONTEND_URL`, CORS у коді зараз жорстко для `bookslot.online`:

   Файл `bookslot_server/src/main/java/.../SecurityConfig.java` — додай свій apex і `https://*.твійдомен.online` у `setAllowedOriginPatterns`, за аналогією з існуючими рядками.

3. Листи / бренд: `EMAIL_FROM`, шаблони згадують `bookslot.online` — за потреби зміни в коді або env.

Після зміни Java — новий деплой на Railway.

---

## Часті помилки (швидкі відповіді)

| Симптом | Що зробити |
|---------|------------|
| API падає при старті | Переглянь логи Railway; перевір `MONGODB_URI`, Redis, усі обов’язкові змінні з кроку 3.4 |
| `CORS error` у браузері | `NEXT_PUBLIC_API_BASE_URL` має бути **https** і збігатися з доменом API; CORS у `SecurityConfig` має містити твій домен |
| Головна показує салон замість платформи | Прибери `DEV_HOST_LABEL` на Vercel; перевір `PLATFORM_ROOT_DOMAIN` |
| `*.домен` не відкривається | Wildcard DNS `*` → Vercel; потрібен **Vercel Pro**; сертифікат wildcard у Vercel Domains — active |
| `api.домен` SSL помилка | CNAME `api` → Railway; SSL/TLS **Full (strict)**; зачекай 10–30 хв; Vercel записи лишай DNS only, `api` — orange-cloud |
| Mongo `Authentication failed` | Перевір пароль у URI; IP whitelist `0.0.0.0/0` |
| Листи не йдуть | SMTP, `EMAIL_FROM`, верифікація домену у поштовому провайдері |
| Stripe checkout не працює | Price IDs, `BOOKSLOT_BILLING_PAYMENTS_ENABLED=true`, webhook secret |

---

## Де що лежить у репозиторіях

| Файл | Навіщо |
|------|--------|
| `bookslot_ui/.env.example` | зразок env для UI |
| `bookslot_ui/docs/PRODUCTION.md` | англомовна prod-довідка (архітектура) |
| `bookslot_ui/docs/CLOUDFLARE-ABUSE-PROTECTION.md` | orange-cloud `api`, WAF 2 POST / 10s / IP, Stripe Skip First, Turnstile-флаг |
| `bookslot_server/Dockerfile` | білд для Railway |
| `bookslot_server/src/main/resources/application-prod.yml` | повний список prod env для API |
| `bookslot_server/STRIPE_SETUP.md` | Stripe |
| `bookslot_server/README.md` | запуск локально |

---

## Фінальний порядок дій (коротко, як у грі)

1. Atlas → `MONGODB_URI`
2. Upstash → Redis
3. Railway → API + всі env + `api.домен`
4. Vercel → UI + env + домени включно з `*`
5. GoDaddy NS → Cloudflare (або DNS записи)
6. SMTP, Google OAuth, Maps, Stripe
7. Smoke + реєстрація + онбординг

Якщо пройшов усі кроки по порядку — **Bookslot у проді зібраний**: домен на GoDaddy, два репозиторії на хостингу, MongoDB Atlas підключена.