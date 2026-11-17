# Platform chrome + landing polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Apex landing without the 3-step how band; infinite niche marquee; honest pricing copy; premium footer; sushiboss-style profile menu (language combobox + theme + auth); first-visit locale from browser; account locale when logged in; fix language switch and register hydration noise.

**Architecture:** Shared `AccountMenu` in platform header (and auth pages). Locale cookie `app_locale` remains source of truth; Accept-Language only when cookie missing; JWT/`user.locale` overrides after login. Landing copy catalogs for uk, en, cs, de, fr.

**Tech Stack:** Next.js 16, Lucide, existing AppThemeProvider, vitest.

## Global Constraints

- Work in `/Users/s4mdeveloper/git/bookslot_ui` on current `main`.
- Do not promise the product is free. Price copy: early access / tariffs coming, no “безкоштовно / free forever”.
- Remove the 3-card “how it works” strip entirely (`howTitle` / `howSteps` section).
- Rename niches heading away from «Для різних практик» → uk `Кому підійде`, en `Who it’s for`, cs `Pro koho to je`, de `Für wen`, fr `Pour qui`.
- Niches: 16+ professions, infinite left-to-right CSS marquee (duplicate track, `prefers-reduced-motion: reduce` pauses).
- Languages in picker: uk, en, cs, de, fr (full native names). First visit: `Accept-Language` / `navigator.languages` mapped via `normalizeAppLocale`; default uk if unknown. Logged-in: user.locale from JWT claim `locale` or `user.locale` if present; else cookie.
- Theme: light / dark / system via existing `AppThemeProvider` `useTheme`.
- Profile: top-right user icon; panel with language combobox, theme row, login/register (or account/logout if token).
- Hydration: `suppressHydrationWarning` on register inputs (DuckDuckGo `data-ddg-*`). Do not fight extensions otherwise.
- Language switch must call `useAppLocale().setLocale` **and** `router.refresh()` so RSC pages update. Stop `clampLandingLocale` mapping cs/de/fr → uk.
- Footer: logo, short tagline, create-site CTA, login, demo link, copyright year — no QA/dev notes.
- TDD for locale detect helper and priceBody not matching /безкоштовно|free to use|no payment/i.
- Commit per task. Do not commit `node_modules` or `.tools`.

---

### Task 1: Landing copy, marquee, footer, drop how-strip

**Files:**
- Modify: `lib/i18n/platform-strings.ts` + `platform-strings.test.ts`
- Create: `components/platform/NicheMarquee.tsx`
- Modify: `components/platform/PlatformLanding.tsx`
- Modify: `app/globals.css` (marquee keyframes)

**Interfaces:**
- `PlatformCopy` drops `howTitle`/`howSteps` or leave unused; landing must not render them.
- `niches` length ≥ 16.
- `priceBody` must not claim free use.

- [ ] Failing tests for nichesTitle, priceBody, niches length
- [ ] Implement strings + marquee + footer
- [ ] vitest + lint
- [ ] Commit `fix: landing marquee, honest pricing, and footer`

---

### Task 2: Account menu, locales, theme, register hydration

**Files:**
- Create: `lib/i18n/detectPreferredLocale.ts` + test
- Create: `components/platform/AccountMenu.tsx`
- Modify: `app/(platform)/page.tsx`, `RootLocaleProviders.tsx` / layout cookie read
- Modify: `RegisterForm.tsx`, `LoginForm` header if it has UA/EN pill
- Modify: onboarding header locale switch to AccountMenu or shared control
- Extend platform-strings + onboarding-strings for cs, de, fr at least for chrome

**Interfaces:**
- `PLATFORM_PICKER_LOCALES = ['uk','en','cs','de','fr']`
- `detectPreferredLocale(acceptLanguage, cookie, userLocale?)`
- AccountMenu uses `useTheme`, `useAppLocale`, auth token like sushiboss ProfileMenu (simplified: no shop admin links)

- [ ] Tests for detectPreferredLocale
- [ ] Implement menu + cookie/accept-language + JWT locale on login if available
- [ ] suppressHydrationWarning on register inputs
- [ ] vitest + lint
- [ ] Commit `feat: account menu with language, theme, and locale detection`

---
