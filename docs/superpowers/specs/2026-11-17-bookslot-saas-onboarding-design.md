# bookslot.online SaaS onboarding — design

Date: 2026-11-17  
Repos: `bookslot_ui` (Next.js 16), `bookslot_server` (Spring Boot :9999)

## Problem

Apex `localhost:3000` / `bookslot.online` currently reads as a **demo salon teaser** (glass card, “Salon demo”, staff login, copy about Mongo/Spring). `DEV_HOST_LABEL` can rewrite **bare localhost** into the Oksana Nails storefront. Register is a Czech instruction sheet, not a form. There is no self-serve workspace creation; staff JWT without `workspaceId` falls back to `ws_oksananails`. Admin nav exposes mock cashier/deposits/group-events.

The product the visitor must understand in 10 seconds: **make your own site in minutes, with your photos and prices, at `{name}.bookslot.online`.**

## Goals

1. Apex is the **bookslot SaaS landing** (uk + en copy; other locales fallback uk/en). One primary CTA: create a site.
2. New user registers, walks a linear wizard, publishes a unique `hostLabel`, and lands on `{label}.localhost:3000` (prod `{label}.bookslot.online`).
3. Subdomain storefront shows onboarding data; booking CTA stays wired to `POST .../reservations:request`.
4. Owner admin is a **trusted MVP** (hide or “soon” mocks). No tenant JSON in git.

## Non-goals (this sprint)

- Stripe, deposits, SMS/email verification gates, drag-reorder of treatments, file-upload service (URLs only), multi-staff onboarding, custom domains.

## Approach (chosen)

**Reserve-on-step-1.** Authenticated `POST /onboarding/workspaces` creates an **unpublished** workspace, unique `hostLabel`, binds `user.parameters.workspaceId`, grants `SALON_OWNER`, returns a **fresh JWT**. Later steps PATCH workspace + upsert treatments. Publish sets `published=true`.

Rejected:

- LocalStorage-only draft (cannot reserve slug; lost uniqueness).
- Keep `DEV_HOST_LABEL` on bare localhost (violates “apex is the platform”).

## Routing

| Host | Result |
|------|--------|
| `localhost`, `127.0.0.1`, `bookslot.online`, `www.bookslot.online` | Platform (landing, `/auth/*`, `/onboarding`, `/admin` if JWT) |
| `{label}.localhost`, `{label}.bookslot.online` | Rewrite `/` → `/salon` |
| `DEV_HOST_LABEL` | **Ignored for apex.** Optional only for docs; demo URL is always `{label}.localhost:3000` |

Reserved labels (never available): `www`, `api`, `admin`, `app`, `mail`, `static`, `assets`, `auth`, `onboarding`, `localhost`, `bookslot`.

`hostLabel` rules: lowercase, 3–32 chars, `^[a-z0-9]([a-z0-9-]*[a-z0-9])$`.

Middleware must **not** rewrite `/onboarding` on a salon host (redirect to apex `/onboarding` is acceptable).

## Auth (WF2)

Use existing `POST /api/auth/register` + `POST /api/auth/login`, cookie `at`.

MVP: `bookslot.register.verification-required=false` (dev + default application). Phone still **collected** (E.164-ish), not SMS-verified. Password min 8. New user roles: `USER` and `SALON_OWNER` (so `/admin` middleware accepts them). Workspace bind happens on first onboarding POST.

UI: real register form (uk/en), `?next=/onboarding`. Login already exists; default `next` after register is `/onboarding`, after login remains `/admin/calendar` unless `next` query.

## Onboarding API

Public:

- `GET /api/v1/bookslot/public/host-labels/{label}/available` → `{ "available": boolean, "reason": "ok"|"invalid"|"reserved"|"taken" }`
- Existing by-host / storefront / treatments / `reservations:request` unchanged (by-host still **published only**).

Authenticated (`isAuthenticated()`, then workspace guard after bind):

- `POST /api/v1/bookslot/onboarding/workspaces` body `{ "hostLabel": "..." }` — if user already bound, return existing workspace (409 if they try a **different** label).
- `PUT /api/v1/bookslot/onboarding/workspaces/{id}/treatments` body `{ "treatments": TreatmentAdminDto[] }` — replace unpublished set for wizard (ids optional; assign if missing).
- `POST /api/v1/bookslot/onboarding/workspaces/{id}:publish` — requires ≥1 treatment with title+price; sets `published=true`.
- Reuse `PATCH /api/v1/bookslot/admin/workspaces/{id}` for brand/contacts/hours/visuals.

On create: persist `taglineByLocale` and `city` on `BookslotWorkspace` (new fields; public DTO includes them). Visuals: `logoAssetPath`, `heroAssetPath` as **https URL or same-origin path**; accent presets from existing salon theme hex list.

Publish response includes `hostLabel` so the UI can `window.location = http://{label}.localhost:3000` (dev) or `https://{label}.bookslot.online` (prod). After publish, also send owner to `/admin/calendar` via a “Керувати сайтом” link on success screen (redirect primary = public site).

## Wizard UI (WF3)

Route: `app/(onboarding)/onboarding/page.tsx` — **no salon theme**. Progress 6 steps:

1. Address (`hostLabel` + live availability + preview URL)
2. Name / tagline / about
3. Visual (logo URL, cover URL, accent preset)
4. Services (1+ : name, price major units in UI → `priceMinorUnits`, duration, description, optional photo URL)
5. Contacts / hours (phone, city, instagram; weekly hours simplified 7-row editor)
6. Summary + Publish

Back/Next, draft = already on server after step 1. Errors: taken slug, weak password, network. Empty services: “додай першу послугу”.

Unauthenticated `/onboarding` → `/auth/register?next=/onboarding`.

## Landing (WF1)

Premium, mobile-first, max-width ~1120px, 8px spacing, Lucide icons (not ✓-only), one primary CTA per viewport. Sections: hero, 3 steps, niches, pricing honesty (“MVP, без оплати”), secondary “Подивитись демо” → `http://oksananails.localhost:3000` in development (absolute), production `https://oksananails.bookslot.online`. No fake metrics. Staff login is tertiary in header.

## Storefront (WF4)

Keep current public salon; show tagline + city if present. Booking button remains `SalonBookingMount`. Do not mount admin chrome on `/salon`.

## Admin (WF5)

Hide from MVP nav (or `soon: true` and non-clickable): cashier, deposits, group-events. Keep calendar, services, gallery, opening hours, site settings, staff, clients if API-backed.

**Stop** `resolveAdminWorkspaceId` falling back to `ws_oksananails`. If no JWT workspaceId, send owner to `/onboarding`.

## i18n / CSS

`lib/i18n/platform-strings.ts` is SaaS copy (uk + en required; cs can mirror uk or keep Czech as extra). Buttons: `.btn-primary`/`.btn-secondary` add `:focus-visible` (reuse `.focus-ring` or nest), `[aria-busy="true"]` loading (opacity + pointer-events + spinner via `::after` or child).

## Security

Sanitize hostLabel before DB. Unique index already on `hostLabel`. Rate-limit availability GET if a throttle helper exists; otherwise skip rather than invent Redis infra. Public reservation POST already public.

## Tests

UI: hostLabel parser (apex never demo), platform copy keys, wizard validators, host availability helper. `npm run verify` when servers up; at minimum `npm test` + lint + build.

Server: `BookslotHostLabelServiceTest` (available/reserved/invalid/taken), `BookslotOnboardingServiceTest` (create unique, second label 409, publish needs treatment, bind workspaceId + SALON_OWNER), keep storefront + reservation tests.

## Docs

Update both READMEs: apex vs subdomain, onboarding, wildcard DNS, env (`DEV_HOST_LABEL` deprecated for apex), demo credentials remain seed-only.
