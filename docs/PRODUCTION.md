# Production — bookslot.online

One Next.js app (`bookslot_ui`) serves the **apex SaaS landing** and every **salon subdomain**. The Spring API (`bookslot_server`, default port `9999`) holds workspaces in Mongo (`bookslot_*`). There is no tenant JSON in the UI repo.

## Apex vs subdomain

| Host | Role |
|------|------|
| `bookslot.online`, `www.bookslot.online` | Platform: marketing, login, register, `/onboarding`. Never a salon storefront. |
| `{hostLabel}.bookslot.online` | Published salon storefront (`/salon` rewrite). Public `GET .../workspaces/by-host/{hostLabel}` returns **published** workspaces only. |
| `localhost:3000` / `127.0.0.1:3000` | Same as apex: platform. |
| `{hostLabel}.localhost:3000` | Local salon (e.g. demo `http://velvetnails.localhost:3000`). |

Do **not** set `DEV_HOST_LABEL` on apex. That variable is ignored for `localhost`, `127.0.0.1`, `bookslot.online`, and `www.bookslot.online`. Demo data is the seeded `velvetnails` workspace, opened on its **subdomain**, not as the hero of the platform.

`PLATFORM_ROOT_DOMAIN` must be `bookslot.online` in production so middleware can parse `{hostLabel}` from the Host header.

## Wildcard DNS and TLS

Point a wildcard at the Next deployment:

- `A`/`AAAA` or `CNAME`: `bookslot.online` → app
- `CNAME` (or ALB rule): `*.bookslot.online` → **same** app
- Certificate: `bookslot.online` **and** `*.bookslot.online` (wildcard TLS)

New salons do not need a new DNS record. After publish, `https://{hostLabel}.bookslot.online` is enough.

Reserved labels (cannot onboard): `www`, `api`, `admin`, `app`, `mail`, `static`, `assets`, `auth`, `onboarding`, `localhost`, `bookslot`.

Put the API on a separate host (for example `api.bookslot.online`) or keep it internal and set `NEXT_PUBLIC_API_BASE_URL` to the public API origin. CORS on the API already allows `https://bookslot.online` and `https://*.bookslot.online`.

## Environment (UI)

Copy `.env.example` and set production values. Do not commit secrets.

| Variable | Production |
|----------|------------|
| `NEXT_PUBLIC_API_BASE_URL` | Public bookslot_server origin (HTTPS) |
| `PLATFORM_ROOT_DOMAIN` | `bookslot.online` |
| `DEV_HOST_LABEL` | **Unset.** Never rewrite apex into a salon. |

Optional Node `NODE_ENV=production` (Next `next start` / host default). Demo link on the landing becomes `https://velvetnails.bookslot.online`.

## Environment (API)

Profile `prod`. Typical vars (see `bookslot_server` `application-prod.yml`):

- `SPRING_PROFILES_ACTIVE=prod`
- `MONGODB_URI`, `MONGODB_DATABASE` (default `bookslot` if unset)
- Redis host/password
- Strong `JWT_SECRET`
- `FRONTEND_URL=https://bookslot.online` (OAuth / redirects)
- CORS origins include apex + wildcard subdomains (already in `SecurityConfig`)

Do **not** run `BookslotStaffSeedRunner` in prod. Seed user `bookslot_owner` / `demo123` is **dev-only**.

### Bookslot SaaS Stripe prices

Monthly SaaS Checkout uses Stripe Price IDs from the API process environment (not live IDs in git). Set the matching currency; leave unused currencies empty so checkout returns `checkout_not_configured` for that workspace:

| Variable | Currency |
|----------|----------|
| `BOOKSLOT_STRIPE_PRICE_USD` | USD |
| `BOOKSLOT_STRIPE_PRICE_EUR` | EUR |
| `BOOKSLOT_STRIPE_PRICE_CZK` | CZK |
| `BOOKSLOT_STRIPE_PRICE_UAH` | UAH |

Also set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` on the API. Create the prices in Stripe Dashboard (test vs live) and paste the `price_…` IDs into these vars.

## Onboarding in production

1. Visitor opens `https://bookslot.online` (SaaS landing, CTA **Create a site** → `/onboarding`).
2. If unauthenticated: `/auth/register?next=/onboarding` (or login), cookie `at`.
3. Wizard (authenticated):
   - `GET /api/v1/bookslot/public/host-labels/{label}/available`
   - `POST /api/v1/bookslot/onboarding/workspaces` `{ hostLabel }` — unpublished workspace, bind `user.parameters.workspaceId`, **new JWT**
   - `PATCH /api/v1/bookslot/admin/workspaces/{id}` brand, city, tagline, photos, hours
   - `PUT /api/v1/bookslot/onboarding/workspaces/{id}/treatments`
   - `POST /api/v1/bookslot/onboarding/workspaces/{id}:publish` (requires at least one treatment)
4. Live URL: `https://{hostLabel}.bookslot.online`.
5. Owner uses `/admin/calendar` on the **platform** host (or salon host if routed); JWT `workspaceId` must match. There is **no** fallback to `ws_oksananails`.

After publish, a 14-day trial then a monthly subscription; guest bookings freeze if unpaid.

## Demo salon vs new sites

| | Demo `velvetnails` | New workspace |
|--|-------------------|---------------|
| How | Seed (`BookslotSeedRunner`) | Onboarding wizard |
| Local | `http://velvetnails.localhost:3000` | `http://{hostLabel}.localhost:3000` |
| Prod | `https://velvetnails.bookslot.online` | `https://{hostLabel}.bookslot.online` |
| Apex `/` | Must **not** render this salon as the product hero | N/A |

Smoke (`scripts/prod-smoke.sh`) still calls public **by-host** for `velvetnails` as demo API data, and asserts `GET /` is the SaaS landing (create-site / onboarding), not the demo salon as the platform hero.

## Smoke and verify

Servers: API `:9999` (or prod URLs via `API=` / `WEB=`), UI `:3000`.

```bash
# from bookslot_ui
API=https://api.example WEB=https://bookslot.online npm run smoke
npm run verify   # lint + vitest + build + smoke; needs both ports (or API/WEB) up
```

`GET /` must be HTTP 200 and look like the platform (CTA / `/onboarding` / bookslot), not a salon homepage.

## Ops follow-ups

- Wildcard TLS, Atlas, Redis HA
- Real SMS/email for MFA and reminders
- Stripe / deposits (out of MVP)
