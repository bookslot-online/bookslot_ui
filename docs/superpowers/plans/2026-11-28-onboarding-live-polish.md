# Onboarding live-panel polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After publish, confirm Copy with animation, warn not to share a raw site with clients, and tighten empty space in the onboarding dialog.

**Architecture:** Keep the existing four-step wizard and `StepPublish` live panel. Change copy, Copy-button UI state, hide the Back/Publish footer after publish, and reduce padding/gaps on the wizard chrome and steps.

**Tech Stack:** Next.js client components, existing `btn-*` / glass classes, Vitest for onboarding-strings.

## Global Constraints

- Do not restyle the Bookslot brand (dark mesh, glass, champagne accent).
- Do not add tours, badges, or new onboarding steps.
- uk and en copy required; ru may follow uk/en; cs may keep falling back to uk.
- Do **not** `git commit` (working tree on `main` has unrelated dirty files).
- Work only in onboarding files listed per task. Do not touch unrelated admin/landing diffs.
- Work in `/Users/s4mdeveloper/git/bookslot_ui`.

---

### Task 1: Copy confirmation + honest live-site next steps

**Files:**
- Modify: `components/onboarding/StepPublish.tsx`
- Modify: `components/onboarding/OnboardingWizard.tsx` (hide Back/Publish when `liveUrl`)
- Modify: `lib/i18n/onboarding-strings.ts`
- Modify: `lib/i18n/onboarding-strings.test.ts`

**Interfaces:**
- Consumes: existing `liveTitle`, `liveCopy`, `liveCopyLink`, `liveOpenSite`, `liveOpenAdmin`
- Produces: `liveCopyLinkCopied`, `liveNextSteps` (string[]), rewritten `liveCopy`

- [ ] **Step 1: Failing tests**

```ts
it("tells owners not to share a raw site and how to finish it", () => {
  const en = onboardingStrings("en");
  const uk = onboardingStrings("uk");
  expect(en.liveCopy.toLowerCase()).toMatch(/not|don't|do not/);
  expect(en.liveCopy.toLowerCase()).toMatch(/client|guest/);
  expect(en.liveCopy.toLowerCase()).toMatch(/hero|photo/);
  expect(en.liveNextSteps.length).toBeGreaterThanOrEqual(3);
  expect(en.liveCopyLinkCopied.toLowerCase()).toMatch(/copied/);
  expect(uk.liveCopy).toMatch(/клієнт/i);
  expect(uk.liveCopyLinkCopied.toLowerCase()).toMatch(/скопійовано/);
  expect(uk.liveNextSteps.join(" ")).toMatch(/фото|годин/i);
});
```

Use **exact English copy** (verbatim):

- `liveCopy`: `Don't send this to clients yet. The page is still a draft — add a hero photo, a photo for each service, and set your hours so it looks like your studio.`
- `liveNextSteps`: `["Hero photo", "Photo for each service", "Opening hours"]`
- `liveCopyLinkCopied`: `Copied`

Ukrainian (verbatim):

- `liveCopy`: `Клієнтам ще рано кидати посилання. Сторінка поки чернетка — додайте фото для hero і кожної послуги та налаштуйте години.`
- `liveNextSteps`: `["Фото для hero", "Фото кожної послуги", "Години роботи"]`
- `liveCopyLinkCopied`: `Скопійовано`

Russian: same intent as Ukrainian.

- [ ] **Step 2: RED** `npx vitest run lib/i18n/onboarding-strings.test.ts`

- [ ] **Step 3: Implement**

`StepPublish` live panel:

- After successful clipboard write (or fallback select), set `copied` true for **1600ms**. Button label becomes `liveCopyLinkCopied`. Add `aria-live="polite"` on the button (or a visually adjacent status).
- Visual confirm: `Check` icon from lucide next to the label; `className` includes a short scale (`scale-105`) and champagne/accent border while copied. Use existing `btn-secondary` plus `transition-transform duration-150`.
- Render `liveNextSteps` as a compact `<ul>` under `liveCopy`.
- Keep Copy / Open site / Open calendar.

`OnboardingWizard`: if `liveUrl`, **do not render** the Back + Publish footer. Open calendar remains the way into admin.

- [ ] **Step 4: GREEN** strings test.

- [ ] **Step 5: Do not commit.**

---

### Task 2: Tighten onboarding dialog spacing

**Files:**
- Modify: `components/onboarding/OnboardingWizard.tsx`
- Modify: `components/onboarding/StepPublish.tsx`
- Modify: `components/onboarding/StepHost.tsx`
- Modify: `components/onboarding/StepBrand.tsx`
- Modify: `components/onboarding/StepServices.tsx`

**Interfaces:** none new.

- [ ] **Step 1:** No new unit tests required (layout). Implement then visually sanity-check class names.

- [ ] **Step 2: Implement (exact class changes)**

Wizard shell:

- Outer: `min-h-screen max-w-xl flex-col px-4 py-8` → `min-h-screen max-w-lg flex-col px-4 py-5`
- Progress: `mt-8` → `mt-5`
- Glass section: `mt-8 flex-1 rounded-[1.75rem] p-8` → `mt-5 rounded-[1.5rem] p-5 sm:p-6` (**drop `flex-1`** so the panel does not stretch empty height)
- Footer row: `mt-8` → `mt-5` (only when not live)

Steps:

- `StepHost` / `StepBrand` / `StepServices` / `StepPublish` (pre-live): `space-y-4` → `space-y-3`
- Live panel: `space-y-6` → `space-y-3`; URL `text-2xl` → `text-lg sm:text-xl`
- `StepBrand`: keep about example in `<details>`; move `aboutGuide` inside the details so the main column is name + optional tagline + compact about editor
- `StepServices`: row card `p-4` → `p-3`; duration grid stays 2-col

Do not shrink tap targets below the existing `btn-*` / `field-control` sizes.

- [ ] **Step 3: Do not commit.**
