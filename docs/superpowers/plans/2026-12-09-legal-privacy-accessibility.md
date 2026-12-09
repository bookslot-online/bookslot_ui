# Bookslot legal, privacy, and accessibility Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Subagents MUST use superpowers:test-driven-development (failing test first).

**Goal:** Make Bookslot a careful host: real legal pages, real consent, Maps off until asked, deletion that actually wipes Bookslot data, salon owners as publishers of their sites, licensed demo assets, and WCAG 2.2 AA on real user routes.

**Architecture:** UI owns pages, banner, checkboxes, footers. Spring owns timestamps (`termsAcceptedAt`, `guestConsentAt`, `staffAttestedConsentAt`, `contentResponsibilityAcceptedAt`) and rejects writes without them. Cookie choice lives in `localStorage` and gates Google Maps JS. Salon footer names the salon; platform footer names Denys Panasiuk.

**Tech Stack:** Next.js 16 / React 19 / Vitest in `bookslot_ui`. Spring Boot / JUnit / Mongo in `bookslot_server`. No Cookiebot, no analytics SDK, no new UI kit.

**Repos:**

- UI: `/Users/s4mdeveloper/git/bookslot_ui`
- Server: `/Users/s4mdeveloper/git/bookslot_server`

Work **in these paths** (no extra git worktrees unless the controller already created one). Never `git add -A`. Do not commit `docs/DEPLOY-POKROKOVO-UA.md`. Stage only task-listed files. Java: IntelliJ Maven `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` with `-o` when possible.

**Spec:** `docs/superpowers/specs/2026-12-09-legal-privacy-accessibility-design.md`

## Global Constraints

- Operator imprint (platform + legal pages only): **Denys Panasiuk · Bookslot · support@bookslot.online**. Postal line: **Contact address: available on request at support@bookslot.online**.
- Do **not** put a friend’s IČO on the site.
- Markets: worldwide visitors; write for **GDPR + EU ePrivacy + Ukrainian personal-data rules**. Do **not** claim CCPA, LGPD, UK GDPR, or “compliant in every country”.
- Refunds: no subscription charges today; email before billing starts; **14-day money-back on the first paid charge**; then **cancel at period end** only, except where law requires more. Guest haircuts are the salon’s rules.
- **The salon owner is the publisher** of `{hostLabel}.bookslot.online`. Bookslot is hosting software, not the editor. Publish is blocked until they tick the responsibility box; server refuses publish without `contentResponsibilityAcceptedAt`.
- Salon footer names the **salon**, not `© Bookslot`, as the site operator.
- Cookie banner: **Necessary only** vs **Accept optional**; not a full-screen wall. Google Maps Places loads only after Maps consent. Analytics and ads rows: **Not used**, cannot enable.
- Form consent required on register, guest booking, admin new-client, and publish. Not on login / password reset / logged-in account edit.
- Do not add profile fields (birthday, gender, guest email on booking, newsletter).
- No fake reviews or testimonials. Change `priceIncluded` off “Every feature on Bookslot is included”.
- Replace unlicensed `public/assets/demo/*.jpg` with original assets. Plus Jakarta Sans = SIL OFL; Lucide = ISC.
- WCAG 2.2 AA on landing, legal, auth, onboarding, salon + booking, admin nav routes.
- Legal copy: unique strings for **all** `APP_LOCALES` (`uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`). English in this plan is the drafting source; other locales are full translations of the same keys, not English leftovers.
- Do not invent a new visual language: `glass-panel`, `field-control`, `btn-primary` / `btn-secondary`, `focus-ring`.
- Server must be the gate for consent timestamps. UI-only checks are not enough.
- TDD. Commit per task on the feature branch. UI: `npx vitest run <file>`. Server: `mvn -o -Dtest=ClassName test` (retry without `-o` if deps missing). Compile after Java changes.

## File structure

**Create (UI)**

- `lib/legal/cookieConsent.ts` — read/write `bookslot_cookie_consent`
- `lib/legal/legalPaths.ts` — path list used by salon host routing
- `lib/i18n/legal-strings.ts` — all legal/banner/consent/report copy
- `components/legal/LegalShell.tsx` — document chrome
- `components/legal/CookieBanner.tsx`
- `components/legal/ConsentCheckbox.tsx`
- `components/legal/LegalFooterLinks.tsx`
- `app/privacy/page.tsx`, `app/privacy/delete-request/page.tsx`
- `app/terms/page.tsx`, `app/cookies/page.tsx`, `app/refund/page.tsx`, `app/licenses/page.tsx`, `app/report/page.tsx`
- `lib/users/deleteMeApi.ts`
- `lib/legal/privacyDeletionApi.ts`, `lib/legal/contentReportApi.ts`
- `public/assets/demo/*.svg` replacements (see Task 11)
- `public/licenses/PLUS_JAKARTA_SANS_OFL.txt` pointer in `/licenses` page (do not vendor the full OFL unless already present)

**Modify (UI)**

- `lib/bookslot/salonHostPaths.ts` + test
- `components/providers.tsx` — mount CookieBanner
- `lib/bookslot/googleMapsLoader.ts` + `components/bookslot/AddressPlacesFields.tsx`
- `components/platform/PlatformLanding.tsx`, `components/public/StorefrontView.tsx`
- `components/auth/RegisterForm.tsx`, `lib/auth/buildRegisterPayload.ts` + tests
- `components/salon/booking/BookingSheet.tsx`, `lib/bookslot/reservationsApi.ts`
- `app/admin/clients/page.tsx`, `lib/bookslot/patronsAdminApi.ts`
- `components/onboarding/StepPublish.tsx`, `components/onboarding/OnboardingWizard.tsx`, `lib/bookslot/onboardingApi.ts`
- `app/admin/account/page.tsx` or `components/admin/AccountUserInfoForm.tsx`
- `lib/i18n/platform-strings.ts`, `lib/i18n/onboarding-strings.ts`, `lib/i18n/bookslotTranslations.ts`
- `app/globals.css`, `app/layout.tsx`, `components/providers/LocaleProvider.tsx` (`html lang`)
- Photo upload UIs: one-line responsibility note

**Create/Modify (server)**

- User `termsAcceptedAt`; RegisterRequestDTO; AuthServiceImpl
- BookslotReservation `guestConsentAt`; CreateReservationRequestDto; BookslotReservationService
- BookslotPatron `staffAttestedConsentAt`; PatronAdminDto; BookslotPatronService.create
- BookslotWorkspace `contentResponsibilityAcceptedAt`; publish endpoints body; Onboarding + Platform publish services
- `AccountDeletionPurgeServiceImpl` + `findByOwnerUserId` on workspace repo
- `POST /api/v1/bookslot/public/privacy-deletion-requests`
- `POST /api/v1/bookslot/public/content-reports`
- SecurityConfig permit those POSTs
- Seed sets `contentResponsibilityAcceptedAt` for velvetnails
- Demo photo paths in `BookslotSeedRunner`

---

### Task 1: Legal paths are not salon rewrites

**Files:**

- Modify: `lib/bookslot/salonHostPaths.ts`
- Modify: `lib/bookslot/salonHostPaths.test.ts`
- Create: `lib/legal/legalPaths.ts`

**Interfaces:**

- Produces: `export const LEGAL_PATHS = ["/privacy", "/terms", "/cookies", "/refund", "/licenses", "/report"] as const` and `export function isLegalPath(pathname: string): boolean` (true for those prefixes, including `/privacy/delete-request`).
- Consumes: existing `shouldRewriteSalonHostPath`.

- [ ] **Step 1: Write the failing test**

In `salonHostPaths.test.ts` add:

```ts
import { isLegalPath } from "@/lib/legal/legalPaths";

it("does not rewrite legal pages on a salon host", () => {
  for (const path of [
    "/privacy",
    "/privacy/delete-request",
    "/terms",
    "/cookies",
    "/refund",
    "/licenses",
    "/report",
  ]) {
    expect(isLegalPath(path)).toBe(true);
    expect(shouldRewriteSalonHostPath(path)).toBe(false);
  }
  expect(shouldRewriteSalonHostPath("/")).toBe(true);
  expect(shouldRewriteSalonHostPath("/services")).toBe(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/bookslot/salonHostPaths.test.ts`
Expected: FAIL — `isLegalPath` not defined or rewrite still true.

- [ ] **Step 3: Write minimal implementation**

`lib/legal/legalPaths.ts`:

```ts
export const LEGAL_PATHS = [
  "/privacy",
  "/terms",
  "/cookies",
  "/refund",
  "/licenses",
  "/report",
] as const;

export function isLegalPath(pathname: string): boolean {
  return LEGAL_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
```

In `shouldRewriteSalonHostPath`, return false when `isLegalPath(pathname)`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/bookslot/salonHostPaths.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/legal/legalPaths.ts lib/bookslot/salonHostPaths.ts lib/bookslot/salonHostPaths.test.ts
git commit -m "$(cat <<'EOF'
fix: keep legal URLs on salon hosts instead of rewriting to /salon

EOF
)"
```

---

### Task 2: Legal pages + English source copy

**Files:**

- Create: `lib/i18n/legal-strings.ts`
- Create: `lib/i18n/legal-strings.test.ts`
- Create: `components/legal/LegalShell.tsx`
- Create: `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/cookies/page.tsx`, `app/refund/page.tsx`, `app/licenses/page.tsx`
- Test: pages can be imported; `legalStrings("en")` contains required headings and imprint.

**Interfaces:**

- Produces: `legalStrings(locale: AppLocale): LegalCopy` with keys listed below. Effective date **2026-12-09**.
- Imprint lines exactly: `Denys Panasiuk · Bookslot · support@bookslot.online` and `Contact address: available on request at support@bookslot.online`.

**English source (use verbatim for `en`; translate every key for the other 8 locales):**

Privacy title: `Privacy policy`  
Privacy body must state: operator Denys Panasiuk; owner accounts (name, email, phone, password); guest bookings (name, phone, slot) with salon as controller and Bookslot as processor; no analytics pixels; Maps only if owner consents; web push only if OS permission; Stripe when billing is live; deletion via account page, salon delete-client, or `/privacy/delete-request`; contact support@bookslot.online; not a claim of compliance in every country.

Terms title: `Terms of use`  
Must state: salon owner is the **publisher** of their subdomain; they are responsible for photos, text, prices, claims, client data, and illegal/sensitive content; they indemnify Denys Panasiuk / Bookslot; Bookslot does not pre-approve content; Bookslot may unpublish after a notice; software liability cap = amount paid in last 12 months or zero while unpaid; death/personal-injury and Bookslot’s own fraud not disclaimed.

Refund title: `Refund policy`  
Must state: no subscription charges today; we email before billing starts; 14-day money-back on the **first paid charge**; after that cancel at period end; guest appointments are the salon’s rules.

Cookies title: `Cookie policy`  
Must list: `at` necessary login; `app_locale` necessary language; `theme` localStorage necessary; `bookslot_cookie_consent` necessary; OAuth cookies necessary if used; Google Maps Places optional; Analytics not used; Ads not used; web push is OS permission not a cookie.

Licenses title: `Licenses`  
Must state: Plus Jakarta Sans SIL Open Font License via next/font; Lucide ISC; `public/brand/` operator-owned; demo visuals are original Bookslot placeholders; salon uploads are the salon’s.

`LegalShell` props: `{ title: string; children: ReactNode }`. Renders `h1`, effective date, children, imprint, links to the other legal paths. Uses existing page background (`auth-mesh` or plain `min-h-screen` + `mx-auto max-w-2xl px-4 py-12`). Set `lang` from `useAppLocale` on the article.

- [ ] **Step 1: Failing test**

```ts
import { legalStrings } from "./legal-strings";
import { APP_LOCALES } from "./locales";

it("exposes required English legal headings and imprint", () => {
  const t = legalStrings("en");
  expect(t.privacyTitle).toMatch(/privacy/i);
  expect(t.termsTitle).toMatch(/terms/i);
  expect(t.refundTitle).toMatch(/refund/i);
  expect(t.cookiesTitle).toMatch(/cookie/i);
  expect(t.licensesTitle).toMatch(/license/i);
  expect(t.imprintName).toBe("Denys Panasiuk · Bookslot · support@bookslot.online");
  expect(t.imprintAddress).toBe("Contact address: available on request at support@bookslot.online");
  expect(t.privacyBody.join(" ")).toMatch(/processor/i);
  expect(t.termsBody.join(" ")).toMatch(/publisher/i);
  expect(t.refundBody.join(" ")).toMatch(/14-day/i);
  expect(t.cookiesBody.join(" ")).toMatch(/not used/i);
});

it("has a complete catalog for every app locale", () => {
  for (const locale of APP_LOCALES) {
    const t = legalStrings(locale);
    expect(t.privacyTitle.trim().length).toBeGreaterThan(3);
    expect(t.termsBody.length).toBeGreaterThan(3);
    expect(t.imprintName).toContain("Denys Panasiuk");
  }
});
```

- [ ] **Step 2: Run** `npx vitest run lib/i18n/legal-strings.test.ts` — FAIL
- [ ] **Step 3: Implement** `legal-strings.ts` + five pages + `LegalShell`. Follow `platform-strings.ts` pattern (per-locale objects + `Record<AppLocale, LegalCopy>`). Pages are client or server: if server, read locale like `app/(platform)/page.tsx` via cookies/headers + `detectPreferredLocale`.
- [ ] **Step 4: Run tests PASS**
- [ ] **Step 5: Commit** `feat: add privacy, terms, refund, cookie, and license pages`

---

### Task 3: Cookie consent + banner + Maps gate

**Files:**

- Create: `lib/legal/cookieConsent.ts`, `lib/legal/cookieConsent.test.ts`
- Create: `components/legal/CookieBanner.tsx`
- Modify: `components/providers.tsx`
- Modify: `lib/bookslot/googleMapsLoader.ts` (add tests in `googleMapsLoader.test.ts` — create if missing)
- Modify: `components/bookslot/AddressPlacesFields.tsx`
- Modify: `lib/i18n/legal-strings.ts` for banner copy

**Interfaces:**

```ts
export const COOKIE_CONSENT_KEY = "bookslot_cookie_consent";
export type CookieConsent = { v: 1; maps: boolean; decidedAt: string };
export function readCookieConsent(): CookieConsent | null;
export function setCookieConsent(next: Omit<CookieConsent, "v">): CookieConsent;
export function hasMapsConsent(): boolean; // false if null or maps false
```

`loadGoogleMapsPlaces` must **not** inject a script when `hasMapsConsent()` is false. If Maps already in `window.google`, still OK (do not unload). If no consent, return `Promise.reject(new Error("maps_consent_required"))` without creating a script tag.

Banner: bottom bar, page readable. Buttons **Necessary only** (sets `maps: false`) and **Accept optional** (`maps: true`). Link Customize with Maps toggle; Analytics and Ads shown disabled “Not used”. Hidden after decision; `/cookies` can call `window.dispatchEvent(new Event("bookslot:cookie-settings"))` or export `openCookieSettings()` via a tiny store in `cookieConsent.ts` (`subscribeCookieSettings(cb)`).

Address fields: if no Maps consent, do not call `loadGoogleMapsPlaces`; keep manual address inputs; show legal string `mapsDisabledHint`.

- [ ] **Step 1: Failing tests**

```ts
it("treats missing consent as Maps off", () => {
  localStorage.clear();
  expect(hasMapsConsent()).toBe(false);
});

it("turns Maps on only after accept optional", () => {
  setCookieConsent({ maps: false, decidedAt: "2026-12-09T00:00:00.000Z" });
  expect(hasMapsConsent()).toBe(false);
  setCookieConsent({ maps: true, decidedAt: "2026-12-09T00:00:00.000Z" });
  expect(hasMapsConsent()).toBe(true);
});
```

For loader: mock `document.createElement` / `document.head.appendChild` and assert no script when consent is false.

- [ ] **Step 2: Run FAIL**
- [ ] **Step 3: Implement**
- [ ] **Step 4: PASS** `npx vitest run lib/legal/cookieConsent.test.ts lib/bookslot/googleMapsLoader.test.ts`
- [ ] **Step 5: Commit** `feat: ask before loading Google Maps and persist cookie choice`

---

### Task 4: Register Terms checkbox + `termsAcceptedAt`

**Files:**

- Create: `components/legal/ConsentCheckbox.tsx`
- Modify: `lib/auth/buildRegisterPayload.ts` + `.test.ts`
- Modify: `components/auth/RegisterForm.tsx`
- Modify: `lib/i18n/onboarding-strings.ts` (or legal-strings) — `registerConsent: "I agree to the Terms and Privacy Policy."`
- Server: `RegisterRequestDTO.java`, `User.java` (`Instant termsAcceptedAt`), `AuthServiceImpl.java` + existing register tests

**Interfaces:**

- `buildRegisterPayload` adds `termsAcceptedAt: string` (ISO). Form only includes it when the box is checked (`new Date().toISOString()` at submit).
- `ConsentCheckbox`: `{ id, checked, onChange, children, error?: boolean }` — native checkbox, `required`, label wraps control + text with `<Link href="/terms">` and `<Link href="/privacy">`.
- Server: if `req.getTermsAcceptedAt() == null` return error code `TERMS_REQUIRED` (same AuthResponseDTO error pattern as `EMAIL_VERIFICATION_REQUIRED`). Persist on User.

- [ ] **Step 1: Failing tests**

UI: `buildRegisterPayload` test expects `termsAcceptedAt` in payload.

Server (`AuthServiceImplTest` or new): `register_withoutTermsAcceptedAt_returnsTermsRequired`.

- [ ] **Step 2: FAIL**
- [ ] **Step 3: Implement** RegisterForm: state `acceptedTerms`, disable submit / block `postRegister` unless true. Do not add last-name field.
- [ ] **Step 4: PASS** vitest + `mvn -o -Dtest=AuthServiceImplTest test`
- [ ] **Step 5: Commit** UI and server separately if two repos: `feat: require terms acceptance at register`

---

### Task 5: Guest booking consent

**Files:**

- Modify: `components/salon/booking/BookingSheet.tsx`
- Modify: `lib/bookslot/reservationsApi.ts` — `guestConsentAt: string` on `CreateReservationBody`
- Server: `CreateReservationRequestDto.java`, `BookslotReservation.java`, `BookslotReservationService.java`, `BookslotReservationServiceTest.java`
- Copy: `bookingConsent` in booking/salon strings (all locales)

**Interfaces:**

- API 400 reason `guest_consent_required` when `guestConsentAt` is null/blank.
- Save Instant on reservation.
- UI: checkbox on contact step; `requestReservation` includes `guestConsentAt: new Date().toISOString()`; submit stays disabled without check (in addition to name/phone).

EN copy: `I agree that this salon and Bookslot may use my name and phone to make this appointment.`

- [ ] **Step 1: Failing test** in `BookslotReservationServiceTest`: request without consent → 400 `guest_consent_required`. With consent → saved `guestConsentAt` non-null.
- [ ] **Step 2: FAIL**
- [ ] **Step 3: Implement** (check **before** slot work so we do not consume a slot on a consent miss)
- [ ] **Step 4: PASS**
- [ ] **Step 5: Commit** `feat: require guest booking consent and store the timestamp`

---

### Task 6: Admin new-client consent

**Files:**

- Modify: `app/admin/clients/page.tsx`
- Modify: `lib/bookslot/patronsAdminApi.ts` — `staffAttestedConsentAt?: string` on create body
- Server: `BookslotPatron.java`, `PatronAdminDto.java`, `BookslotPatronService.create`, `BookslotPatronServiceTest.java`
- Copy: `clientConsent` in `bookslotTranslations.ts` for all locales that file already has

**Interfaces:**

- Create (not patch) requires `staffAttestedConsentAt`. 400 `staff_consent_required`.
- Edit existing client: no extra box.
- EN: `I have this person’s permission to save their details.`

- [ ] **Steps 1–5:** TDD as above. Commit `feat: require staff attestation when adding a client`

---

### Task 7: Publish responsibility checkbox

**Files:**

- Modify: `lib/bookslot/onboardingApi.ts` — `publishOnboardingWorkspace(id, contentResponsibilityAcceptedAt: string)`
- Modify: `components/onboarding/OnboardingWizard.tsx` — only call publish when accepted
- Modify: `components/onboarding/StepPublish.tsx` — checkbox **before** live (the pre-publish panel, not the success screen)
- Copy in `onboarding-strings.ts` all locales
- Server: `BookslotWorkspace.contentResponsibilityAcceptedAt` (`Instant`)
- Server: `BookslotOnboardingService.publish` and `BookslotPlatformWorkspaceService.publish` require non-null Instant; 400 `content_responsibility_required`
- Change controller from no-body POST to JSON body `{ "contentResponsibilityAcceptedAt": "<ISO>" }`
- Update `BookslotOnboardingServiceTest` (existing `publish_setsTreatmentsPublished` must send a timestamp; add a test that missing timestamp → 400 and does **not** set published)
- Seed: velvetnails workspace sets `contentResponsibilityAcceptedAt` so demo stays published

EN copy: `I am responsible for everything on this site, including photos, text, and client information. I have the right to use every image. Bookslot only provides the software.`

- [ ] **Step 1: Failing test** `publish_withoutResponsibility_returns400`
- [ ] **Step 2: FAIL** (current publish succeeds)
- [ ] **Step 3: Implement**
- [ ] **Step 4: PASS** including previously passing publish tests (now with Instant.now() in the arrange)
- [ ] **Step 5: Commit** `feat: block publish until the owner accepts content responsibility`

---

### Task 8: Delete account UI + Bookslot purge

**Files:**

- Create: `lib/users/deleteMeApi.ts` — `DELETE` `${API_BASE}/api/v1/users/me` with credentials (same `fetchJSON` auth as `meApi.ts`)
- Modify: `app/admin/account/page.tsx` — danger zone under the profile form
- Server: `BookslotWorkspaceRepository.findByOwnerUserId(String ownerUserId)`
- Server: `AccountDeletionPurgeServiceImpl` + `AccountDeletionPurgeServiceImplTest`
- Repositories: add `deleteByWorkspaceId` where missing (treatments, reservations, patrons, portfolio, settings, push subs, subscriptions, claims, translation jobs)

**Purge order for each workspace with `ownerUserId = login`:** delete child collections listed in the spec, then delete the workspace. Then existing user purge. Leave no guest names/phones.

- [ ] **Step 1: Failing test** — purge of a user who owns `ws_x` with a reservation and a patron removes those documents (mock repos, verify `deleteByWorkspaceId` / `deleteById`).
- [ ] **Step 2: FAIL** (current purge never touches Bookslot)
- [ ] **Step 3: Implement** UI: ConfirmDialog, button label **Delete my account**, body explains 30-day grace and cancel email. Call `deleteMe()`. On success, clear auth cookie and redirect `/`.
- [ ] **Step 4: PASS**
- [ ] **Step 5: Commit** `feat: let owners delete their account and purge Bookslot data`

---

### Task 9: Guest deletion request + content report

**Files:**

- Create: `app/privacy/delete-request/page.tsx`, `app/report/page.tsx`
- Create: `lib/legal/privacyDeletionApi.ts`, `lib/legal/contentReportApi.ts`
- Server: models + public POSTs + email to `support@bookslot.online` (reuse existing email sender if one exists; if email is not configured, still persist the Mongo document and log)
- Modify: `SecurityConfig.java` permit:

```java
.requestMatchers(HttpMethod.POST, "/api/v1/bookslot/public/privacy-deletion-requests").permitAll()
.requestMatchers(HttpMethod.POST, "/api/v1/bookslot/public/content-reports").permitAll()
```

**Interfaces:**

Deletion body: `{ hostLabel?: string; phone: string; name?: string; message?: string }`  
Report body: `{ hostLabel?: string; url?: string; kind: "copyright" | "personal_data" | "illegal" | "other"; email: string; details: string }`  
Both 400 if required fields blank. Persist `createdAt`. Rate-limit in the service: **10 POSTs per hour per client IP** (429 `rate_limited`). In-memory map is enough; no Redis requirement.

Unpublish is **manual** (operator uses admin). Do not auto-unpublish on report in this task.

- [ ] **Steps 1–5:** controller/service tests for 400 vs 200 persist. Commit `feat: add guest deletion requests and content reports`

---

### Task 10: Footers — platform imprint vs salon publisher

**Files:**

- Create: `components/legal/LegalFooterLinks.tsx` — Privacy, Terms, Cookies, Refunds, Licenses
- Modify: `components/platform/PlatformLanding.tsx` — add Legal column; copyright `© 2026 Denys Panasiuk · Bookslot`; keep support email
- Modify: `components/public/StorefrontView.tsx` — **remove** `© {year} Bookslot · bookslot.online`. Use:

```tsx
<p>© {COPYRIGHT_YEAR} {title}</p>
<p>{/* legal.salonOperatorLine with {name: title} */}This website is operated by {title}. Bookslot provides the booking software.</p>
<p><Link href="/report">…</Link> · <Link href="/terms">…</Link> · <Link href="/privacy">…</Link></p>
```

- Auth layouts: if they have no footer, add a compact `LegalFooterLinks` under login/register.

- [ ] **Step 1: Failing test** — storefront test or a small `salonFooterCopy` helper test: operator line contains salon title and does not use `© 2026 Bookslot` as the copyright. Platform landing source test: file contains `Denys Panasiuk` and `/privacy`.
- [ ] **Step 2–5:** implement, commit `feat: name the salon as publisher on storefront footers`

---

### Task 11: Demo assets, licenses, honest pricing line, upload note

**Files:**

- Replace `public/assets/demo/*.jpg` with original SVG/PNG placeholders (geometric + letter-mark). Keep filenames **or** update every seed/test path. Prefer keeping a short set of names the seed already uses (`velvet-mark`, `hero-studio`, a few `svc-*`) as new original files, delete unused unlicensed jpgs.
- Modify: `BookslotSeedRunner.java` paths if names change
- Modify tests that assert `.jpg` (`salonTab.test.ts`, `assetUrl.test.ts`, etc.)
- Modify: `lib/i18n/platform-strings.ts` `priceIncluded` **en**: `The live product is your site, services, calendar, and bookings.` Translate the same meaning in every locale object in that file. Do **not** keep “Every feature on Bookslot is included”.
- Upload note under logo/hero/service photo pickers (`StepVisual`, admin site/gallery/services): one muted line from legal-strings `uploadResponsibilityNote`: `Only upload photos you own or have a license to use. You are responsible for this site.`

- [ ] **Step 1: Failing tests**

```ts
it("does not claim every feature is included", () => {
  expect(platformStrings("en").priceIncluded.toLowerCase()).not.toMatch(/every feature/);
});
```

```ts
it("demo assets are not jpeg photos", async () => {
  const { readdirSync } = await import("node:fs");
  const files = readdirSync("public/assets/demo");
  expect(files.some((f) => f.endsWith(".jpg") || f.endsWith(".jpeg"))).toBe(false);
});
```

- [ ] **Step 2–5:** implement, commit `feat: replace unlicensed demo photos and honest pricing copy`

---

### Task 12: Accessibility pass

**Files:**

- Modify: `app/globals.css` — `--muted-foreground` must be a **solid** color that is ≥ 4.5:1 on `--background` in `.light` and `.dark`. Light: use `#534840` (or darker) on `#f7f3ef`. Dark: use `#d5c8bc` (or lighter) on `#12100e`. Remove the 62%/68% `color-mix(..., transparent)` muted text tokens that fail AA.
- Create: `lib/a11y/contrast.test.ts` that computes relative luminance of those hex pairs and asserts ratio ≥ 4.5.
- Modify: `app/layout.tsx` — do not leave `html lang="uk"` as the only lang; `LocaleProvider` already wraps children in `<div lang={locale}>`. Also set `document.documentElement.lang` in `LocaleProvider` when locale changes (useEffect).
- Icon-only buttons: grep `aria-label` gaps on booking sheet, cookie banner, legal pages, account delete, report form. Every `<button>` without text children gets an `aria-label`.
- Forms added in this plan: visible labels, `focus-ring`, submit text is the action (`Create account`, `Book appointment`, `Delete my account`, `Send request`, `Publish site`).
- `prefers-reduced-motion`: cookie banner must not rely on motion.

- [ ] **Step 1: Failing contrast test**
- [ ] **Step 2: FAIL**
- [ ] **Step 3: Token + lang + leftover labels**
- [ ] **Step 4: PASS** `npx vitest run lib/a11y/contrast.test.ts` and legal/cookie tests
- [ ] **Step 5: Commit** `fix: raise muted text contrast and set html lang from locale`

---

## Self-review vs spec

| Spec item | Task |
|---|---|
| Legal URLs on salon hosts | 1 |
| Privacy/Terms/Cookies/Refund/Licenses pages | 2 |
| Cookie banner + Maps gate | 3 |
| Register consent | 4 |
| Booking consent | 5 |
| New-client consent | 6 |
| Publish responsibility + server 400 | 7 |
| Delete account + Bookslot purge | 8 |
| Guest delete form + `/report` | 9 |
| Salon publisher footer / platform imprint | 10 |
| Demo photos + licenses + claims | 11 |
| WCAG contrast, alt/labels, keyboard, lang | 12 |
| Address on request | 2, 10 |
| No friend’s IČO | global |
| No analytics | 3 |
| Data minimization | global (no new fields) |
