# Onboarding activation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Shorten Bookslot time-to-live-site: email+password+name → host → studio name → one service → publish → “your site is live” without SMS, Premium Studio, or CZK when the studio is UAH.

**Architecture:** Keep the existing onboarding wizard and auth forms. Drop pre-workspace verification when the API does not require it. Transliterate host labels on the client. Collapse wizard must-haves to four steps. After publish, stay on a success panel and stop salon-subdomain middleware from sending `/admin` to the storefront. Stop using locale default hero copy and CZK when the owner left those empty.

**Tech Stack:** Next.js (bookslot_ui), Vitest, Spring Boot `AuthServiceImpl` (bookslot_server).

## Global Constraints

- Do not invent a new product or restyle the brand (dark mesh, glass, champagne accent, round letter-logo stay).
- Do not add tours, badges, extra fields, required photos, or eight socials before the live URL.
- Do not expand `BookslotOnboardingService.publish` required fields (still only a named treatment with price).
- Transliteration lives on the UI; the server still accepts Latin host labels only.
- Tests go next to existing onboarding/host/currency/auth tests (`*.test.ts`, `AuthServiceImplTest`).
- Do **not** `git commit`. The user will commit later. Leave a clean working tree of intended file changes only.
- uk and en copy are required; cs onboarding may keep falling back to uk.
- Work in `/Users/s4mdeveloper/git/bookslot_ui` and `/Users/s4mdeveloper/git/bookslot_server` (this checkout is the running app).
- After Java changes, recompile with IntelliJ Maven as in workspace rules if you touch the server; do not leave the API uncompilable.

---

### Task 1: Register without codes or phone when API allows it

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/users/impl/AuthServiceImpl.java` (PHONE_REQUIRED + blank phone)
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/users/impl/AuthServiceImplTest.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/buildRegisterPayload.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/buildRegisterPayload.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/registerFieldErrors.ts` (optional: `canSubmitRegisterWithoutVerification`)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/registerFieldErrors.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/auth/RegisterForm.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/onboarding-strings.ts` (single name field labels if you collapse first/last)

**Interfaces:**
- Consumes: `bookslot.register.verification-required` (local default `false`). `RegisterRequestDTO.phone` is already optional on the DTO.
- Produces: Register happy path is email + password + one display name, no phone, no OTP, then `safeNextPath(next)` → `/onboarding`. If register returns `EMAIL_VERIFICATION_REQUIRED` (prod flag on), then show `SequentialAccountVerification` and retry with tokens. Phone uniqueness checks run only when a phone is present.

- [ ] **Step 1: Write the failing tests**

In `AuthServiceImplTest`, change `return PHONE_REQUIRED error when phone missing` so that when `registerVerificationRequired` is false (test `application.yml`), missing phone **succeeds** (user saved, `user.setPhone(null)` or empty skipped). Add a case: when the flag is true, blank phone still returns `PHONE_REQUIRED`.

In `buildRegisterPayload.test.ts`:

```ts
it("omits blank phone and blank verification tokens", () => {
  const payload = buildRegisterPayload({
    email: "oksana@studio.com",
    password: "secret123",
    firstName: "Оксана Коваль",
    lastName: "",
    phone: "",
    emailVerificationToken: "",
    phoneVerificationToken: "",
  });
  expect(payload.phone).toBe("");
  expect(payload.emailVerificationToken).toBe("");
  expect(payload.phoneVerificationToken).toBe("");
  expect(payload.firstName).toBe("Оксана Коваль");
});
```

In `registerFieldErrors.test.ts`: empty phone + valid email allows submit without waiting on phone availability.

- [ ] **Step 2: Run tests — expect RED**

UI: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/auth/buildRegisterPayload.test.ts lib/auth/registerFieldErrors.test.ts`

Server: existing PHONE_REQUIRED test will fail once rewritten to expect success; implement after RED on the new assertion.

- [ ] **Step 3: Implement**

`AuthServiceImpl.register`: if phone is blank, do **not** return `PHONE_REQUIRED` unless `registerVerificationRequired` is true. Skip `phoneNumberNormalizer` and phone-token consume when phone is blank. Set `user.setPhone(null)` (or leave unset). Keep email/login/password required. Keep token consume only inside `if (registerVerificationRequired)`.

`buildRegisterPayload`: allow empty phone and empty tokens (already mostly does). Split a single name field: `firstName` = trimmed full name, `lastName` = `""` or `"—"`.

`RegisterForm.tsx`:
- One name input (keep sending lastName empty/`—`). Drop required phone field (optional hidden or removed).
- On submit: validate name, email, password ≥ 8. If phone filled, keep existing availability checks.
- Call `POST /api/auth/register` immediately (no `setPhase("verify")`).
- On `EMAIL_VERIFICATION_REQUIRED` (and phone-required errors when flag on), switch to `SequentialAccountVerification` then `completeRegistration`.
- Keep `?next=` via `safeNextPath`.

Do not remove `SequentialAccountVerification.tsx`; it stays for the flag-on path and admin later.

- [ ] **Step 4: Run tests — expect GREEN**

Same vitest command. Server: IntelliJ Maven `-q -o -DskipTests compile` then run `AuthServiceImplTest` if the environment allows; at minimum compile.

- [ ] **Step 5: Do not commit.** Write the report file.

---

### Task 2: Cyrillic host transliteration

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/hostLabel.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/hostLabel.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/StepHost.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/onboarding-strings.ts` (`hostTransliterated` uk+en)

**Interfaces:**
- Consumes: existing `sanitizeHostLabel`, `isValidHostLabel`, `previewHostUrls`
- Produces: `sanitizeHostLabel("Оксана") === "oksana"`; `sanitizeHostLabel("Оксана-nails") === "oksana-nails"`; Next stays disabled while `!isValidHostLabel(sanitizeHostLabel(raw))`. Preview URLs always use `sanitizeHostLabel` output.

- [ ] **Step 1: Failing tests in `hostLabel.test.ts`**

```ts
it("transliterates Ukrainian and Russian letters before stripping", () => {
  expect(sanitizeHostLabel("Оксана")).toBe("oksana");
  expect(sanitizeHostLabel("Оксана-nails")).toBe("oksana-nails");
  expect(sanitizeHostLabel("Київ")).toBe("kyiv");
  expect(isValidHostLabel(sanitizeHostLabel("Оксана"))).toBe(true);
});

it("does not keep a latin fragment when the cyrillic name transliterates", () => {
  expect(sanitizeHostLabel("Оксана-nails")).not.toBe("nails");
});
```

- [ ] **Step 2: Run `npx vitest run lib/bookslot/hostLabel.test.ts` — RED** (`Оксана` currently sanitizes to `""`).

- [ ] **Step 3: Implement**

In `sanitizeHostLabel`, map Cyrillic (uk+ru) to Latin **before** `replace(/[^a-z0-9]+/g, "-")`. Use this map (verbatim):

```
аa бb вv гh ґg дd еe єye жzh зz иy іi їyi йi кk лl мm нn оo пp рr сs тt уu фf хkh цts чch шsh щsh юyu яya ь'' ъ'' эe ыy
```

Lowercase first. `и→y`, `і→i` so `Київ→kyiv`. Then existing hyphen collapse.

`StepHost`: if `rawLabel` contains non-ASCII and `sanitized` is non-empty, show `copy.hostTransliterated` including the latin label (e.g. uk: `Латиницею: {label}` / en: `Latin address: {label}`). Preview already uses `sanitized` — keep it that way. Do not enable Next when sanitized is empty or invalid.

- [ ] **Step 4: GREEN** `npx vitest run lib/bookslot/hostLabel.test.ts`

- [ ] **Step 5: Do not commit.**

---

### Task 3: Must-have wizard only (host, name, one service, publish)

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/onboardingStep.ts` (`ONBOARDING_TOTAL_STEPS = 4`)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/onboardingStep.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/OnboardingWizard.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/onboarding-strings.ts` (`steps` tuple length 4)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/onboarding-strings.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/StepBrand.tsx` only if needed to not require about/tagline
- Leave `StepVisual.tsx`, `StepContact.tsx`, `StepHours.tsx` in the repo unused by the wizard (do not delete).

**Interfaces:**
- Consumes: `createOnboardingWorkspace`, `onboardingBrandPatch`, `putOnboardingTreatments`, `publishOnboardingWorkspace`, `defaultWeeklyHours`, `isCompleteOnboardingTreatment`
- Produces: Steps 1 host+currency, 2 display name, 3 services, 4 publish. `nextDisabled` does **not** require address. After services, go to publish. Before publish (or on host create), persist `weeklyHours: normalizeWeeklyHours(defaultWeeklyHours())` so the storefront has Mon–Fri 09:00–18:00 without a hours screen.

- [ ] **Step 1: Failing tests**

Update `onboarding-strings.test.ts` “splits contacts and hours…” — it currently expects `steps` length 7 and Contacts/Hours. Change to:

```ts
expect(onboardingStrings("en").steps).toEqual(["Address", "Brand", "Services", "Publish"]);
expect(onboardingStrings("uk").steps).toHaveLength(4);
```

(`Address` = host URL step label already used as `steps[0]`.)

`onboardingStep.test.ts`: clamp stored step with new total 4 (`readOnboardingUiStep` max).

- [ ] **Step 2: RED** `npx vitest run lib/i18n/onboarding-strings.test.ts lib/bookslot/onboardingStep.test.ts`

- [ ] **Step 3: Implement wizard**

`ONBOARDING_TOTAL_STEPS = 4`.

`OnboardingWizard` render: 1 `StepHost`, 2 `StepBrand`, 3 `StepServices`, 4 `StepPublish`. Remove Visual/Contact/Hours from the step machine.

`onNext`:
- 1: create/patch workspace as today; also `patchAdminWorkspace` weeklyHours defaults once (on create is enough if API copies defaults; if not, patch after create).
- 2: brand patch; displayName required; tagline/about may be empty.
- 3: save treatments; `go(4)` (not 5).
- 4: publish (Task 4 will change post-publish navigation — for this task keep publish call working; if Task 4 is not done yet, do not `window.location` to subdomain admin; calling publish and staying is OK if you add a local `published` flag, otherwise leave the existing assign **only if** Task 4 is implemented in the same change set — prefer leaving `window.location.assign` for Task 4).

`nextDisabled`: drop `step === 5 && !addressLine.trim()`. Map service-required to step 3. Brand required stays step 2.

Progress `<ol>`: `grid-cols-4` matching `copy.steps.length`.

- [ ] **Step 4: GREEN** strings + onboardingStep tests. Typecheck wizard.

- [ ] **Step 5: Do not commit.**

---

### Task 4: Live-site success + `/admin` on salon host

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/middleware.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/salonHostPaths.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/salonHostPaths.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/onboardingPublishUrl.ts` (keep storefront URL; admin URL may stay `/admin/calendar`)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/onboardingPublishUrl.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/StepPublish.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/OnboardingWizard.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/onboardingStep.ts` (`shouldRedirectPublishedOnboarding` — do not send owners to `/admin/calendar` before they see the live link)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/onboarding-strings.ts` (live title, copy, open site, open admin — uk+en)

**Interfaces:**
- Consumes: `publishedStorefrontUrl(hostLabel, hostname, port)`, `publishedAdminUrl(...)`
- Produces: `salonHostBlockedPath(pathname)` returns true for `/auth` and `/onboarding` on a salon host, **false** for `/admin`. After successful publish, wizard shows success UI (full URL, Copy, Open storefront, Open admin). Copy uses `*.bookslot.online` in production and local preview in dev.

- [ ] **Step 1: Failing tests**

```ts
// salonHostPaths.test.ts
expect(salonHostBlockedPath("/admin")).toBe(false);
expect(salonHostBlockedPath("/admin/calendar")).toBe(false);
expect(salonHostBlockedPath("/onboarding")).toBe(true);
expect(salonHostBlockedPath("/auth/login")).toBe(true);
```

`shouldRedirectPublishedOnboarding` should become false (or the wizard must ignore it) so a published workspace still renders the live panel instead of `router.replace("/admin/calendar")`.

Update `onboardingStep.test.ts` accordingly: published workspace no longer auto-redirects away from the live URL screen.

- [ ] **Step 2: RED** `npx vitest run lib/bookslot/salonHostPaths.test.ts lib/bookslot/onboardingStep.test.ts`

- [ ] **Step 3: Implement**

`middleware.ts`: replace the combined `/admin|/auth|/onboarding` salon redirect with `salonHostBlockedPath`. `/admin` falls through to the existing token/role checks.

Wizard: on publish success, set `liveUrl` state from `publishedStorefrontUrl(...)`; do **not** `window.location.assign` immediately. `StepPublish` when `liveUrl` is set:

- Heading: site is live
- Large URL text
- Buttons: Copy, Open site (`<a target="_blank" href={liveUrl}>`), Open calendar (`href={publishedAdminUrl(...)}`)

If `navigator.clipboard` fails, select the URL text.

On load, if workspace already `published`, show this success state (step 4) instead of redirecting to admin.

- [ ] **Step 4: GREEN** path + step tests.

- [ ] **Step 5: Do not commit.**

---

### Task 5: No Premium Studio fallback on empty kicker

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/heroTextStyle.ts` (`resolveOptionalHeroLine`)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/heroTextStyle.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/public/StorefrontView.tsx` only if still passing `baseCopy.heroKicker` as fallback — stop doing that.

**Interfaces:**
- Consumes: `heroKickerEnabled`, owner override string, locale default copy
- Produces: empty owner kicker/hint → empty string on the storefront, never `PREMIUM STUDIO` / default `flowHint`.

- [ ] **Step 1: Failing test**

Replace the current fallback assertion:

```ts
it("does not substitute default copy when the owner left the line empty", () => {
  expect(resolveOptionalHeroLine(true, "", "PREMIUM STUDIO")).toBe("");
  expect(resolveOptionalHeroLine(true, "  ", "Fallback")).toBe("");
  expect(resolveOptionalHeroLine(undefined, "", "Fallback")).toBe("");
  expect(resolveOptionalHeroLine(false, "Premium studio", "Fallback")).toBe("");
  expect(resolveOptionalHeroLine(true, "Custom", "Fallback")).toBe("Custom");
});
```

- [ ] **Step 2: RED** `npx vitest run lib/bookslot/heroTextStyle.test.ts`

- [ ] **Step 3: Implement**

```ts
export function resolveOptionalHeroLine(
  enabled: boolean | undefined | null,
  override: string | undefined,
  fallback: string,
): string {
  if (enabled === false) return "";
  const text = (override ?? "").trim();
  return text;
}
```

Keep the `fallback` argument so call sites compile; do not use it for empty owner copy. Admin live preview that wanted platform defaults must show blank too (honest empty studio).

`StorefrontView`: can pass `""` instead of `baseCopy.heroKicker` — either is fine once the helper ignores fallback.

- [ ] **Step 4: GREEN**

- [ ] **Step 5: Do not commit.**

---

### Task 6: Storefront price uses studio currency

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/localized.ts` (`formatMinorUnits` — do not default missing currency to CZK when caller passes workspace currency)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/localized.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/SalonServices.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/booking/BookingSheet.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/public/StorefrontView.tsx` (pass `workspace.defaultCurrency`)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/currency.ts` if `resolveDisplayCurrency` needs a test for undefined treatment currency

**Interfaces:**
- Consumes: `WorkspacePublicDto.defaultCurrency`, `TreatmentPublicDto.currency`
- Produces: `resolveDisplayCurrency(workspace.defaultCurrency, treatment.currency)` then `formatMinorUnits(minor, thatCode, locale)`. UAH studio + no treatment override → UAH, not CZK.

- [ ] **Step 1: Failing tests**

```ts
// currency.test.ts
expect(resolveDisplayCurrency("UAH", undefined)).toBe("UAH");
expect(resolveDisplayCurrency("UAH", "")).toBe("UAH");

// localized.test.ts
expect(formatMinorUnits(80000, "UAH", "uk")).toMatch(/грн|UAH|₴/);
expect(formatMinorUnits(80000, "UAH", "uk")).not.toMatch(/CZK|Kč/i);
```

- [ ] **Step 2: RED** if format still falls back incorrectly when currency omitted — add:

```ts
expect(formatMinorUnits(80000, undefined, "uk")).not.toMatch(/CZK/i);
```

only if you change the default; **preferred**: always pass workspace currency from UI so `formatMinorUnits` can keep a CZK default for callers that do not care. The **required** fix is SalonServices + BookingSheet using `resolveDisplayCurrency(defaultCurrency, treatment.currency)`.

- [ ] **Step 3: Implement**

`SalonServices` add `defaultCurrency?: string`. Thread into `EditorialCard` and the catalog price pills.

`StorefrontView` already has `workspace.defaultCurrency`.

`BookingSheet`: same `resolveDisplayCurrency`.

- [ ] **Step 4: GREEN** `npx vitest run lib/bookslot/currency.test.ts lib/bookslot/localized.test.ts`

- [ ] **Step 5: Do not commit.**

---

### Task 7: P1 calm-downs (name prefill, drafts, skip copy, login next, locale currency, landing note)

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/OnboardingWizard.tsx` (prefill displayName from `fetchCurrentUser` first+last; persist draft fields)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/onboardingStep.ts` or new `lib/bookslot/onboardingDraft.ts` + test
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/StepBrand.tsx` (hide about example behind toggle; primary can stay Next)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/auth/RegisterForm.tsx` login link `href={`/auth/login?next=${encodeURIComponent(safeNextPath(searchParams.get("next"))}`}`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/currency.ts` `defaultCurrencyForLocale(locale)`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/currency.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/StepHost.tsx` / wizard initial currency from locale (`uk`/`ru` → UAH, `cs` → CZK, `en` → EUR)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/platform-strings.ts` add `priceNoCard` (or append to `priceNote`) uk+en+other locales: card not required to publish
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/platform-strings.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/platform/PlatformLanding.tsx` to render the new string near the price

**Interfaces:**
- Produces: `defaultCurrencyForLocale(locale: string): string` — uk/ru → `UAH`, cs → `CZK`, en → `EUR`, else `EUR`.
- Draft key `bookslot.onboarding.draft` JSON: `{ displayName, rawLabel, treatments }` restore on reload before workspace exists / into fields.
- Login from register keeps `next=/onboarding`.

- [ ] **Step 1: Failing tests** for `defaultCurrencyForLocale` and platform copy containing card-not-required (uk+en). Draft round-trip test for the helper.

- [ ] **Step 2: RED** then implement.

- [ ] **Step 3: Wire wizard `useState(defaultCurrencyForLocale(locale))`. Prefill displayName once from profile if empty. Brand: about example collapsed. Register login `Link` includes next.

- [ ] **Step 4: GREEN** currency + platform-strings + draft tests.

- [ ] **Step 5: Do not commit.**

---

## Spec coverage

| Spec | Task |
|---|---|
| P0-1 register vs verification flag | 1 |
| P0-2 translit | 2 |
| P0-3 skip visual/about/hours/socials/Places | 3 |
| P0-4 live URL + admin redirect | 4 |
| P0-5 no Premium studio | 5 |
| P0-6 studio currency on prices | 6 |
| P1-1,2,3,5,6,8,9 | 7 (P1-4 hours folded into 3; P1-5 progress folded into 3) |
| P1-7 cs/pl onboarding = uk | already true; do not churn |
| P2 | out of session |
