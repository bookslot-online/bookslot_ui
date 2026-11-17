# beautyWeb (bookslot)

Next.js 16 storefront + admin for **bookslot.online**. One deployment: apex landing + `{hostLabel}.bookslot.online` salon sites. Business data lives in **MongoDB** via **beauty_server** (Spring Boot API). No tenant JSON in this repo.

## Prerequisites

- Node 20+
- MongoDB + Redis (see beauty_server dev setup)
- **beauty_server** running on port `9999` (`/Users/s4mdeveloper/git/beauty_server`)

## IDE run configurations

Open **`bookslot.code-workspace`** (File → Open Workspace) for both repos.

**Run and Debug:** compound **`bookslot: Full stack (Java + Next)`** (VS Code Java debugger + Next) or **`bookslot: Full stack (Maven + Next, workspace)`** (uses `beauty_server/scripts/mvn.sh` — no global `mvn` required).

Single-folder **beautyWeb** only: **`bookslot: Full stack (Maven + Next, single folder)`** (backend in `../beauty_server`).

**Tasks:** `bookslot: Full stack (workspace)` or `bookslot: Full stack (single folder)` — parallel terminals without debugger.

Backend Maven wrapper: in **beauty_server**, run once if needed (see `scripts/mvn.sh`; unpacks Apache Maven under `.tools/`).

## Run locally

1. Start Mongo + Redis, then start **beauty_server** (`cd ../beauty_server && SPRING_PROFILES_ACTIVE=dev MONGODB_DATABASE=beauty ./scripts/mvn.sh spring-boot:run -DskipTests` or an IDE config above).
2. Copy `.env.example` → `.env.local` in this repo.
3. `npm install && npm run dev`
4. **Platform:** `http://localhost:3000`
5. **Salon demo:** open `http://oksananails.localhost:3000` (middleware rewrites that **subdomain** to `/salon`). Apex `localhost:3000` is the platform — do **not** use `DEV_HOST_LABEL` to turn apex into a salon.
6. **Admin:** `http://localhost:3000/admin/calendar` — login against real API (`/auth/login`, cookie `at`). Dev seed user: `bookslot_owner` / `demo123` (`SPRING_PROFILES_ACTIVE=dev`).

Staff users need `parameters.workspaceId` (or `bookslotWorkspaceId`) = `ws_oksananails` in Mongo unless they are platform `ADMIN`.

Smoke: `bash scripts/prod-smoke.sh` (API on `:9999`, web on `:3000`).

Full gate: `npm run verify` (lint + test + build + smoke). Manual QA: [docs/qa-salon.md](docs/qa-salon.md).

## Feature parity (admin routes)

| Route | Data source |
|-------|-------------|
| `/admin/calendar`, `/admin/services`, `/admin/gallery`, `/admin/settings/site`, `/admin/opening-hours` | Spring bookslot API |
| `/admin/clients`, `/admin/analytics`, `/admin/settings/security` | Spring / MFA API |
| `/admin/staff` | `GET /api/v1/bookslot/admin/staff` |
| `/admin/booking-settings`, channels, vouchers, hot-slots, win-back, loyalty, no-show, reminders, notifications, marketing | `bookslot_workspace_settings` Mongo |
| `/admin/integrations` | workspace host + QR; Google/Meta placeholders |
| `/admin/cashier`, `/admin/deposits`, `/admin/group-events` | UI mock (no billing in MVP) |

## Environment

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Spring API (default `http://localhost:9999`) |
| `PLATFORM_ROOT_DOMAIN` | Apex domain for subdomain parsing (`bookslot.online`) |
| `DEV_HOST_LABEL` | **Deprecated for apex.** Ignored on `localhost` / `127.0.0.1`; demo is `{label}.localhost:3000` |

## API surface (web)

Public: `GET /api/v1/bookslot/public/workspaces/by-host/{hostLabel}`, `storefront`, `treatments`, `POST .../reservations:request`

Admin (JWT): treatments/portfolio CRUD, workspace GET/PATCH, reservations list.

Canonical names: [`docs/superpowers/specs/2026-11-14-bookslot-data-model.md`](docs/superpowers/specs/2026-11-14-bookslot-data-model.md)

## Tests & build

```bash
npm test
npm run build
```

## Docs

- MVP plan: `docs/superpowers/plans/2026-11-14-beautyweb-mvp.md`
- Design: `docs/superpowers/specs/2026-11-14-beautyweb-design.md`
- UI direction: `docs/design-direction.md`

## Onboard a new salon

1. Insert `bookslot_workspaces` + treatments/portfolio per schema v1 (or extend **BookslotSeedRunner**).
2. Point DNS `newlabel.bookslot.online` to this Next deployment (wildcard).
3. Create staff user with `parameters.workspaceId` matching workspace `id`.

## Production

Full runbook: [docs/PRODUCTION.md](docs/PRODUCTION.md) · env template: `.env.production.example` · smoke: `npm run smoke`

**Dev staff login** (after Mongo seed, profile `dev`): `bookslot_owner` / `demo123` → `/admin/calendar`

## Next steps (ops)

- Wildcard TLS for `*.bookslot.online`
- Atlas / prod Mongo, Redis HA
- Real SMS/email providers for MFA and reminders
- Stripe / deposits (out of MVP scope)
- Expand locale catalogs in `lib/i18n`
- Remove unused `shop_*` routes from beauty_server fork when safe