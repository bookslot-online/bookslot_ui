# Task 3: Must-have wizard only (host, name, one service, publish)

**Status:** DONE_WITH_CONCERNS  
**Commits:** none

## What shipped

Onboarding is four steps: **Address (host+currency) → Brand → Services → Publish**.

- `ONBOARDING_TOTAL_STEPS = 4`. `readOnboardingUiStep` clamps stored values above 4.
- Copy `steps` (en/uk/ru): `["Address", "Brand", "Services", "Publish"]` / `["Адреса", "Бренд", "Послуги", "Публікація"]` / `["Адрес", "Бренд", "Услуги", "Публикация"]`. Progress `<ol>` is `grid-cols-4`.
- `OnboardingWizard` renders `StepHost`, `StepBrand`, `StepServices`, `StepPublish` only. `StepVisual.tsx`, `StepContact.tsx`, `StepHours.tsx` remain in the repo unused.
- `onNext`: (1) create/patch workspace and persist `weeklyHours: normalizeWeeklyHours(defaultWeeklyHours())` when the workspace has no hours (Mon–Fri 09:00–18:00); (2) brand patch, `displayName` required, tagline/about may be empty; (3) save treatments, `go(4)`; (4) persist hours if still missing, `publishOnboardingWorkspace`, stay on the step (`publishedOk`). No `window.location.assign` (left for Task 4).
- `nextDisabled`: no address requirement; services required on step 3; brand required on step 2.
- `StepBrand.tsx` unchanged (already did not require about/tagline). Brand styling untouched.

## TDD

### Step 1–2 RED

Updated `lib/i18n/onboarding-strings.test.ts` to expect four English labels and uk length 4. Added `readOnboardingUiStep` clamp tests in `lib/bookslot/onboardingStep.test.ts`.

```
npx vitest run lib/i18n/onboarding-strings.test.ts lib/bookslot/onboardingStep.test.ts
```

- `onboardingStrings` “splits contacts and hours…”: expected `["Address", "Brand", "Services", "Publish"]`, received 7 including Look/Contacts/Hours.
- `readOnboardingUiStep` clamp: stored `"7"` returned `7`, expected `4`.
- Result: 2 files failed, 2 failed / 10 passed.

### Step 3–4 GREEN

Implemented total=4, string tuples, wizard step machine.

Same vitest command: **2 files, 12 tests passed**.

`npx tsc --noEmit --skipLibCheck` has **no errors** in onboarding/wizard files. Repo-wide tsc still reports pre-existing errors in `lib/api.test.ts`, `lib/bookslot/heroCopyPatch.test.ts`, `lib/bookslot/socialLinks.test.ts` (unrelated).

## Files

- `lib/bookslot/onboardingStep.ts`
- `lib/bookslot/onboardingStep.test.ts`
- `components/onboarding/OnboardingWizard.tsx`
- `lib/i18n/onboarding-strings.ts`
- `lib/i18n/onboarding-strings.test.ts`

Not modified: `StepBrand.tsx`, `StepVisual.tsx`, `StepContact.tsx`, `StepHours.tsx`.

## Concerns

1. **No live-success screen** (Task 4). After publish the owner stays on the existing `StepPublish` summary; the Publish button is disabled via `publishedOk`. Refresh of a published workspace still hits `shouldRedirectPublishedOnboarding` → `/admin/calendar`.
2. **In-progress localStorage remapping.** Stored step 3 (was Look) is now Services; 4 (was Services) is now Publish; 5–7 clamp to Publish. Owners mid-wizard may skip a screen or land on publish early.
3. **`persistDefaultWeeklyHours` is a no-op when `weeklyHours` already has length.** Empty `[]` from the API is patched. Non-empty unexpected hours are not overwritten.
4. **Publish summary still shows address and phone rows** (often "—") because `StepPublish` was not restyled.
5. **Hours persist can fail independently of create.** If create succeeds and the hours PATCH fails, the owner sees an error and may retry; the workspace already exists.
6. Tagline/about fields remain visible on Brand; they are optional for Next.

## Review fix: `publishedOk` vs Next

**Change:** `nextDisabled` in `components/onboarding/OnboardingWizard.tsx` now uses `(step === 4 && publishedOk)` instead of bare `publishedOk`, so Next stays usable on steps 1–3 after Back from a successful publish.

**Tests:** none. No OnboardingWizard component test exists; no existing unit extract for `nextDisabled`. Skipped harness.

**Command:** not run (`npx vitest run` only if tests were added).

**Output:** n/a.
