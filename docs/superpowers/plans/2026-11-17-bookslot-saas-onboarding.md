# bookslot.online SaaS onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn bookslot.online into a self-serve SaaS: apex marketing site, register + 6-step wizard, unique `{hostLabel}` storefront, honest MVP admin.

**Architecture:** Apex host never resolves a salon label. Authenticated onboarding creates an unpublished workspace (unique `hostLabel`), binds `user.parameters.workspaceId`, issues a JWT with that claim, then PATCH brand + PUT treatments, then publish. Subdomains rewrite to `/salon` and load `GET .../workspaces/by-host/{hostLabel}` (published only).

**Tech Stack:** Next.js 16 (`bookslot_ui`), Spring Boot Mongo (`bookslot_server` port 9999), Vitest, JUnit, Lucide, existing `btn-primary` / cookie `at`.

## Global Constraints

- Work in `/Users/s4mdeveloper/git/bookslot_ui` and `/Users/s4mdeveloper/git/bookslot_server` (no extra worktrees).
- Tenant data only in Mongo `bookslot_*` — never JSON fixtures in the UI repo.
- No Stripe / deposits this sprint; copy must say MVP is free / unpaid.
- Ukrainian + English strings for every new UI surface; do not default platform copy to Czech.
- `hostLabel`: 3–32 chars, `^[a-z0-9]([a-z0-9-]*[a-z0-9])$`; reserved: `www,api,admin,app,mail,static,assets,auth,onboarding,localhost,bookslot`.
- Apex (`localhost`, `127.0.0.1`, `bookslot.online`, `www.bookslot.online`) is the platform — **never** apply `DEV_HOST_LABEL` to apex.
- Demo salon URL is `http://oksananails.localhost:3000` (prod `https://oksananails.bookslot.online`), never `/salon` from apex.
- Visual assets in wizard: URL fields, not file upload.
- Public by-host returns **published** workspaces only.
- After workspace bind, return a **new access token** so JWT `workspaceId` is set; UI must `applyAuthSessionForToken`.
- `resolveAdminWorkspaceId` must **not** fall back to `ws_oksananails`.
- TDD for validators, hostLabel routing, and Java onboarding/hostLabel services.
- Commits per task; do not skip hooks.
- Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` or `bookslot_server/scripts/mvn.sh`.
- Polished UI: 8px grid, Lucide icons, hover/focus/disabled/loading on buttons, empty/error states, mobile-first.

**Spec:** `docs/superpowers/specs/2026-11-17-bookslot-saas-onboarding-design.md`

---

### Task 1: Product copy + landing redesign

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/platform-strings.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/platform-strings.test.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/demoSalonUrl.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/demoSalonUrl.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/(platform)/page.tsx`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/components/platform/PlatformLanding.tsx`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/app/onboarding/page.tsx` (stub redirect so CTA is not dead)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/globals.css` (btn loading + focus-visible)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/middleware.ts` — allow `/onboarding` without salon rewrite

**Interfaces:**
- Consumes: `platformStrings(locale)`, `normalizeAppLocale`, Lucide icons
- Produces: `PlatformCopy` with keys below; `demoSalonAbsoluteUrl()`; stub `/onboarding` → `/auth/register?next=/onboarding`; landing primary CTA `/onboarding`

`PlatformCopy` **must** include at least: `brandLabel`, `navCta`, `navLogin`, `title`, `subtitle`, `heroCta`, `heroSecondary`, `howTitle`, `howSteps: {title, body}[3]`, `nichesTitle`, `niches: string[]`, `priceTitle`, `priceBody`, `qaNote` (optional, not fake metrics). Fallback locale for missing catalogs: **uk** then **en**, never **cs** as default.

- [ ] **Step 1: Write failing tests**

```ts
// lib/i18n/platform-strings.test.ts
import { describe, expect, it } from "vitest";
import { platformStrings } from "./platform-strings";

describe("platformStrings", () => {
  it("uk hero is SaaS not a single salon", () => {
    const c = platformStrings("uk");
    expect(c.heroCta.toLowerCase()).toMatch(/сайт|створ/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
    expect(c.priceBody.toLowerCase()).toMatch(/mvp|без оплат|безкоштов/);
  });
  it("en CTA creates a site", () => {
    const c = platformStrings("en");
    expect(c.heroCta.toLowerCase()).toMatch(/create|site|website/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
  });
});
```

```ts
// lib/bookslot/demoSalonUrl.test.ts
import { describe, expect, it } from "vitest";
import { demoSalonAbsoluteUrl } from "./demoSalonUrl";

describe("demoSalonAbsoluteUrl", () => {
  it("uses subdomain localhost in development", () => {
    expect(demoSalonAbsoluteUrl("development", "http://localhost:3000")).toBe(
      "http://oksananails.localhost:3000",
    );
  });
  it("uses bookslot.online in production", () => {
    expect(demoSalonAbsoluteUrl("production", "https://bookslot.online")).toBe(
      "https://oksananails.bookslot.online",
    );
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/i18n/platform-strings.test.ts lib/bookslot/demoSalonUrl.test.ts`
Expected: FAIL (missing exports / keys)

- [ ] **Step 3: Implement copy, helper, landing, CSS, stub, middleware**

`demoSalonAbsoluteUrl(nodeEnv, origin)`: if `nodeEnv === "production"` or origin hostname is `bookslot.online` / `www.bookslot.online` → `https://oksananails.bookslot.online`; else `http://oksananails.localhost:3000`.

Landing (`PlatformLanding` client or server with copy): header (logo bookslot, login tertiary, primary «Створити сайт»), hero, 3 steps with Lucide (`Link2`, `Images`, `Share2` or similar), niches row (manicure, brows, massage, photo, tutor — icons), pricing honesty, footer. **Do not** link primary CTA to `/salon`. Secondary demo uses `demoSalonAbsoluteUrl`. Max-width ~70rem, py/px multiples of 8px.

Stub `app/onboarding/page.tsx`:

```tsx
import { redirect } from "next/navigation";
export default function OnboardingStubPage() {
  redirect("/auth/register?next=/onboarding");
}
```

Middleware: treat pathname `/onboarding` like `/auth` (no salon rewrite).

CSS: `.btn-primary:focus-visible, .btn-secondary:focus-visible` use same shadow as `.focus-ring`. `.btn-primary[aria-busy="true"], .btn-secondary[aria-busy="true"] { pointer-events: none; opacity: 0.7; }`.

- [ ] **Step 4: Run tests**

`npx vitest run lib/i18n/platform-strings.test.ts lib/bookslot/demoSalonUrl.test.ts` → PASS  
`npx vitest run` → PASS existing suite

- [ ] **Step 5: Commit**

```bash
git -C /Users/s4mdeveloper/git/bookslot_ui add -A
git -C /Users/s4mdeveloper/git/bookslot_ui commit -m "$(cat <<'EOF'
feat: premium SaaS landing for bookslot.online apex

EOF
)"
```

---

### Task 2: hostLabel API + register without verification + workspace fields

**Files:**
- Create: `bookslot_server/.../service/bookslot/BookslotHostLabelService.java`
- Create: `bookslot_server/.../service/bookslot/BookslotOnboardingService.java`
- Create: `bookslot_server/.../controller/bookslot/BookslotOnboardingRestController.java`
- Create: `bookslot_server/.../dto/bookslot/HostLabelAvailabilityDto.java`
- Create: `bookslot_server/.../dto/bookslot/CreateOnboardingWorkspaceRequest.java`
- Create: `bookslot_server/.../dto/bookslot/TreatmentsBatchDto.java`
- Create: `bookslot_server/.../dto/bookslot/OnboardingPublishResponse.java`
- Modify: `BookslotWorkspace.java`, `WorkspaceAdminDto.java`, `WorkspacePublicDto.java` (+ mappers) — add `taglineByLocale`, `city`
- Modify: `BookslotPublicRestController.java` — availability GET
- Modify: `SecurityConfig.java` — permit GET host-labels available
- Modify: `AuthServiceImpl.java` — `bookslot.register.verification-required` (default false); roles include `SALON_OWNER`; still require phone string
- Modify: `application.yml` / `application-dev.yml` — property
- Test: `src/test/java/.../BookslotHostLabelServiceTest.java`
- Test: `src/test/java/.../BookslotOnboardingServiceTest.java`
- Test: update `AuthServiceImplTest` if phone-only cases change (phone still required)

**Interfaces:**
- Produces:
  - `BookslotHostLabelService.normalize(String): String`
  - `BookslotHostLabelService.availability(String): HostLabelAvailabilityDto` fields `available:boolean`, `reason:String` in `{ok,invalid,reserved,taken}`
  - `GET /api/v1/bookslot/public/host-labels/{label}/available`
  - `POST /api/v1/bookslot/onboarding/workspaces` → `WorkspaceAdminDto` + `AuthResponseDTO` wrapper **or** `{ workspace, accessToken }` named `OnboardingWorkspaceResponse`
  - `PUT /api/v1/bookslot/onboarding/workspaces/{id}/treatments`
  - `POST /api/v1/bookslot/onboarding/workspaces/{id}:publish` → `{ hostLabel, workspaceId, published: true }`
  - User `parameters.workspaceId` set; JWT regenerated with claim
  - Duplicate hostLabel → 409 `host_label_taken`
  - User already bound to different label → 409 `workspace_already_exists`

Use a response type `OnboardingWorkspaceResponse { WorkspaceAdminDto workspace; String accessToken; }` for POST create so the UI can set cookie without a second login.

- [ ] **Step 1: Write failing Java tests** (plain JUnit, mock repositories)

Cover: invalid `Ab`, reserved `admin`, taken `oksananails` via `existsByHostLabel`, available `marianails`; create binds workspaceId; second create returns same workspace if same user; publish without treatments → 400 `treatments_required`.

- [ ] **Step 2: Run tests, expect FAIL**

`cd /Users/s4mdeveloper/git/bookslot_server && ./scripts/mvn.sh -o -DskipTests=false test -Dtest=BookslotHostLabelServiceTest,BookslotOnboardingServiceTest`

- [ ] **Step 3: Implement services, DTOs, controllers, workspace fields, register flag, security permitAll GET availability**

Onboarding `@PreAuthorize("isAuthenticated()")`. After create, save user roles if missing `SALON_OWNER`, put `workspaceId` in parameters, `authSessionService.createSession` for new token.

`PATCH` workspace already exists — extend it to copy `taglineByLocale` and `city` when non-null.

- [ ] **Step 4: Run tests PASS** including `BookslotStorefrontServiceTest,BookslotReservationServiceTest,BookslotHostLabelServiceTest,BookslotOnboardingServiceTest`

- [ ] **Step 5: Commit in bookslot_server**

```bash
git -C /Users/s4mdeveloper/git/bookslot_server add -A
git -C /Users/s4mdeveloper/git/bookslot_server commit -m "$(cat <<'EOF'
feat: onboarding workspace API and hostLabel availability

EOF
)"
```

---

### Task 3: Onboarding wizard UI (auth + steps 1–3)

**Files:**
- Create: `bookslot_ui/lib/bookslot/hostLabel.ts` + `hostLabel.test.ts` (mirror server regex/reserved list)
- Create: `bookslot_ui/lib/bookslot/onboardingApi.ts`
- Create: `bookslot_ui/components/auth/RegisterForm.tsx`
- Modify: `bookslot_ui/app/auth/register/page.tsx` — real form
- Create: `bookslot_ui/app/onboarding/layout.tsx` — platform chrome, not salon
- Replace: `bookslot_ui/app/onboarding/page.tsx` — wizard (no redirect if cookie `at` present)
- Create: `bookslot_ui/components/onboarding/OnboardingWizard.tsx` and step components `StepHost.tsx`, `StepBrand.tsx`, `StepVisual.tsx`
- Create: `bookslot_ui/lib/i18n/onboarding-strings.ts`
- Middleware: unauthenticated `/onboarding` may stay client-side redirect; optional middleware redirect to register

**Interfaces:**
- Consumes: Task 2 APIs, `applyAuthSessionForToken`
- Produces: wizard steps 1–3 persist; `localStorage` key `bookslot.onboarding.step` only for UI step index, **not** tenant data

Register body: `{ login, email, password, firstName, lastName, phone }` — login can default to email local-part sanitized. After success, `next` query or `/onboarding`.

Step 1: debounce 400ms GET availability; preview `{label}.bookslot.online` and local `{label}.localhost:3000`. Next calls POST workspaces, stores token.

Step 2: display name → `titlesByLocale.uk` and `.en` same string if one field; tagline; about; PATCH.

Step 3: logo URL, hero URL, 5 accent swatches including `#c9a27a`; PATCH.

Progress bar 6 segments; Back/Next; `aria-busy` on Next.

- [ ] **Step 1: Failing tests for `sanitizeHostLabel` / `isValidHostLabel`**

```ts
expect(isValidHostLabel("ab")).toBe(false);
expect(isValidHostLabel("admin")).toBe(false);
expect(isValidHostLabel("maria-nails")).toBe(true);
```

- [ ] **Step 2: Run fail, then implement, then PASS `npx vitest run lib/bookslot/hostLabel.test.ts`**
- [ ] **Step 3: Register + wizard 1–3**
- [ ] **Step 4: `npx vitest run` + `npm run lint`**
- [ ] **Step 5: Commit UI**

```
feat: onboarding wizard address, brand, and visual steps
```

---

### Task 4: Onboarding wizard (services + contacts + publish)

**Files:**
- Create: `components/onboarding/StepServices.tsx`, `StepContact.tsx`, `StepPublish.tsx`
- Modify: `OnboardingWizard.tsx` to include steps 4–6
- Modify: `onboardingApi.ts` — PUT treatments, POST publish, PATCH hours
- Create: `lib/bookslot/onboardingTreatments.ts` + test (major→minor units: `Math.round(Number(price) * 100)` assuming CZK/UAH minor 1/100 — **use 100** as minor factor; UI label “ціна у грн/валюті, цілі або з копійками”)
- Modify public types for `taglineByLocale`, `city` if storefront needs them this task

**Interfaces:**
- Step 4: list of treatments; empty state “Додай першу послугу”; require ≥1 to continue
- Step 5: phone, city, instagram, 7-day hours (reuse `weeklyHours` helpers if present)
- Step 6: summary; Publish → POST `:publish`; on success redirect `window.location.assign` to `http://{hostLabel}.localhost:3000` when hostname is localhost, else `https://{hostLabel}.bookslot.online`
- Loading/error toast: if a toast component exists use it; else inline `role="alert"`

- [ ] **Step 1: Test price conversion + publish URL helper**
- [ ] **Step 2: Fail then implement**
- [ ] **Step 3: Wire steps 4–6**
- [ ] **Step 4: vitest + lint**
- [ ] **Step 5: Commit** `feat: publish onboarding treatments, hours, and live site`

Also PATCH `WorkspacePublicDto` / storefront UI to show tagline + city if fields exist (small change in `StorefrontView` / hero).

---

### Task 5: Subdomain routing QA + demo link + admin workspace resolution

**Files:**
- Modify: `lib/bookslot/resolveHostLabel.ts` — **remove** apex `DEV_HOST_LABEL` behavior
- Modify: `lib/bookslot/resolveHostLabel.test.ts` — apex localhost with third arg still **null**
- Modify: `lib/auth/jwtWorkspace.ts` + test: no `ws_oksananails` fallback; return `""` if missing
- Modify: admin layout or calendar page: if `!currentAdminWorkspaceId()` redirect `/onboarding`
- Modify: `middleware.ts` confirm apex + `/onboarding`
- Modify: `README.md` (ui), `docs/qa-salon.md` if demo URL mentioned
- Create: `.env.example` documenting `PLATFORM_ROOT_DOMAIN`, `NEXT_PUBLIC_API_BASE_URL`, **do not** recommend `DEV_HOST_LABEL` for apex

- [ ] **Step 1: Update resolveHostLabel tests first (TDD)** — `localhost` + `oksananails` → `null`
- [ ] **Step 2: Fail (old implementation), then fix**
- [ ] **Step 3: jwtWorkspace tests + admin redirect**
- [ ] **Step 4: vitest pass**
- [ ] **Step 5: Commit** `fix: keep apex localhost as platform, not demo salon`

---

### Task 6: Admin nav cleanup (hide mocks)

**Files:**
- Modify: `lib/i18n/adminNav.ts`
- Create: `lib/i18n/adminNav.test.ts`
- Optional: pages for cashier/deposits/group-events remain but unlinked

MVP visible hrefs **only**: `/admin/calendar`, `/admin/services`, `/admin/gallery`, `/admin/opening-hours`, `/admin/settings/site`, `/admin/clients`, `/admin/staff`, `/admin/settings/security`.

Others omitted from `adminNav()` (YAGNI: do not add “soon” rows unless a `soon` flag is already rendered — omitting is enough).

- [ ] **Step 1: Test nav uk/en does not include `/admin/cashier`, `/admin/deposits`, `/admin/group-events` and does include calendar + services**
- [ ] **Step 2: Fail, then filter nav**
- [ ] **Step 3: vitest pass**
- [ ] **Step 4: Commit** `fix: hide mock admin sections from MVP navigation`

---

### Task 7: E2E smoke + docs PRODUCTION onboarding

**Files:**
- Modify: `bookslot_ui/README.md`, `bookslot_server/README.md`
- Create: `bookslot_ui/docs/PRODUCTION.md` (onboarding, wildcard DNS `*.bookslot.online`, env vars, apex vs subdomain)
- Modify: `bookslot_ui/scripts/prod-smoke.sh` — assert `GET /` body does **not** require Oksana; optional grep that landing HTML contains create-site CTA string or `onboarding`; keep API by-host for `oksananails` as demo data
- Run: UI `npm test`, `npm run lint`, `npm run build`; server tests listed in Task 2; `npm run verify` if :9999 and :3000 up — if not, document BLOCKED smoke but still run unit+build

- [ ] **Step 1: Docs + smoke script**
- [ ] **Step 2: Run test suites; if verify needs servers, start or skip with note in report**
- [ ] **Step 3: Commit both repos if docs/smoke changed**

UI: `docs: SaaS onboarding, wildcard DNS, and apex vs salon`  
Server README: onboarding endpoints table

---

## Self-review (plan vs spec)

| Spec item | Task |
|-----------|------|
| Landing SaaS + CTA | 1 |
| hostLabel API + uniqueness | 2 |
| Wizard 1–3 | 3 |
| Services + publish | 4 |
| Routing + demo separation | 5 |
| Admin mocks | 6 |
| README / smoke / verify | 7 |
| tagline/city | 2 + 4 storefront |
| Register form | 3 |
| No apex DEV_HOST_LABEL | 5 |
| JWT workspace bind | 2 + 3 |
| No oksana fallback admin | 5 |
