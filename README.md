# bookslot_ui

Next.js 16 storefront + admin for **bookslot.online**. One deployment: **apex SaaS landing** + `{hostLabel}.bookslot.online` salon sites. Business data lives in **MongoDB** via **bookslot_server** (Spring Boot API on port `9999`). No tenant JSON in this repo.

Sibling API: `/Users/s4mdeveloper/git/bookslot_server` (not `beauty_server`).

## Prerequisites

- Node 20+
- MongoDB + Redis (see bookslot_server)
- **bookslot_server** running on port `9999`

## Run locally

1. Start Mongo + Redis, then start **bookslot_server**:

   ```bash
   cd /Users/s4mdeveloper/git/bookslot_server
   SPRING_PROFILES_ACTIVE=dev MONGODB_DATABASE=bookslot ./scripts/mvn.sh spring-boot:run -DskipTests
   ```

   If `scripts/mvn.sh` has no unpacked Maven, use IntelliJ’s Maven:  
   `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn`

2. Copy `.env.example` → `.env.local` in this repo.
3. `npm install && npm run dev`

| What | URL |
|------|-----|
| **SaaS landing** | `http://localhost:3000` — platform marketing, **Create a site** CTA |
| **Onboarding** | `http://localhost:3000/onboarding` (unauthenticated visitors go through register first) |
| **Register + wizard** | `/auth/register?next=/onboarding` then the 6-step wizard (address, brand, visual, contact, services, publish) |
| **Demo salon** | `http://velvetnails.localhost:3000` — middleware rewrites that **subdomain** to `/salon`. Seeded demo data, not the platform. |
| **Admin** | `http://localhost:3000/admin/calendar` — login (`/auth/login`, cookie `at`). Dev seed: `bookslot_owner` / `demo123` (`SPRING_PROFILES_ACTIVE=dev`). |

Apex `localhost:3000` is the **platform**. Do **not** set `DEV_HOST_LABEL` to turn apex into a salon. The demo is always `{label}.localhost:3000`.

Staff users need `parameters.workspaceId` (or `bookslotWorkspaceId`) matching their workspace. Platform `ADMIN` is not bound to the demo salon. After onboarding, the API returns a JWT with `workspaceId`.

Smoke: `bash scripts/prod-smoke.sh` (API on `:9999`, web on `:3000`).

Full gate: `npm run verify` (lint + test + build + smoke). Manual QA: [docs/qa-salon.md](docs/qa-salon.md). Production: [docs/PRODUCTION.md](docs/PRODUCTION.md).

## Feature parity (admin routes)

| Route | Data source |
|-------|-------------|
| `/admin/calendar`, `/admin/services`, `/admin/gallery`, `/admin/settings/site`, `/admin/opening-hours` | Spring bookslot API |
| `/admin/clients`, `/admin/analytics`, `/admin/settings/security` | Spring / MFA API |
| `/admin/staff` | `GET /api/v1/bookslot/admin/staff` |
| `/admin/booking-settings`, channels, vouchers, hot-slots, win-back, loyalty, no-show, reminders, notifications, marketing | `bookslot_workspace_settings` Mongo |
| `/admin/integrations` | workspace host + QR; Google/Meta placeholders |

Cashier, deposits, and group-events pages may exist as UI stubs; they are **not** in MVP admin navigation.

## Environment

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Spring API (default `http://localhost:9999`) |
| `PLATFORM_ROOT_DOMAIN` | Apex domain for subdomain parsing (`bookslot.online`) |
| `DEV_HOST_LABEL` | **Do not use for apex.** Ignored on `localhost` / `127.0.0.1` / `bookslot.online`. Demo: `{label}.localhost:3000` |

See `.env.example`. Production values: [docs/PRODUCTION.md](docs/PRODUCTION.md).

## API surface (web)

Public: `GET /api/v1/bookslot/public/host-labels/{label}/available`, `GET .../workspaces/by-host/{hostLabel}` (published only), `storefront`, `treatments`, `POST .../reservations:request`.

Onboarding (JWT): `POST /api/v1/bookslot/onboarding/workspaces`, `PUT .../{id}/treatments`, `POST .../{id}:publish`. Brand/hours: `PATCH /api/v1/bookslot/admin/workspaces/{id}`.

Admin (JWT): treatments/portfolio CRUD, workspace GET/PATCH, reservations list.

## Tests & build

```bash
npx vitest run
npm run lint
npm run build
```

## Docs

- Production onboarding + DNS: [docs/PRODUCTION.md](docs/PRODUCTION.md)
- SaaS spec: `docs/superpowers/specs/2026-11-17-bookslot-saas-onboarding-design.md`
- SaaS plan: `docs/superpowers/plans/2026-11-17-bookslot-saas-onboarding.md`

## Onboard a new salon (self-serve)

1. Open the apex landing → **Create a site** (`/onboarding`).
2. Register (`/auth/register?next=/onboarding`) if needed.
3. Wizard: unique `hostLabel` → brand/photos → services → **publish**.
4. Live site: `https://{hostLabel}.bookslot.online` (local: `http://{hostLabel}.localhost:3000`).
5. Production DNS: wildcard `*.bookslot.online` on this Next deployment (see [docs/PRODUCTION.md](docs/PRODUCTION.md)).

Seeded demo `velvetnails` remains for QA; new salons do not copy that workspace.

## Production

Full runbook: [docs/PRODUCTION.md](docs/PRODUCTION.md) · env: `.env.example` · smoke: `npm run smoke`

**Dev staff login** (Mongo seed, profile `dev` only): `bookslot_owner` / `demo123` → `/admin/calendar`. **Never use in prod.**

## Next steps (ops)

- Wildcard TLS for `*.bookslot.online`
- Atlas / prod Mongo, Redis HA
- Real SMS/email providers for MFA and reminders
- Stripe / deposits (out of MVP scope)
- Expand locale catalogs in `lib/i18n`
- Remove unused `shop_*` routes from bookslot_server fork when safe
