# Admin account calendar UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.

**Goal:** Profile-driven admin with consistent locale, Outlook calendar, OTP register, account/security/billing/stats, gallery upload, compact hours, accent+save fixes, no team page, link to the host’s public site.

**Architecture:** Reuse SushiBoss verification APIs and MFA; bookslot admin routes under `/admin/*`; AccountMenu is the entry. Server adds portfolio multipart upload.

**Tech Stack:** Next.js 16, existing AppThemeProvider, lucide, vitest, Spring Boot upload.

## Global Constraints

- Work in `/Users/s4mdeveloper/git/bookslot_ui` and `/Users/s4mdeveloper/git/bookslot_server` on current `main`.
- One UI locale everywhere: `useAppLocale` + `useBookslotTranslation` / `platformStrings`. `adminNav` default uk; never fallback to cs.
- Profile menu (not a hidden URL) opens admin calendar when logged in with a workspace.
- Admin has “View my site” to `{host}.bookslot.online` / `{host}.localhost:3000`.
- Remove Team from nav; `/admin/staff` redirects to `/admin/calendar`.
- Register requires email then phone OTP tokens like SushiBoss `SequentialAccountVerification`.
- Calendar: day, week, month, list + navigation; duration-proportional blocks.
- Gallery: file upload, not URL-first.
- Hours: compact one-row-per-day UX.
- Salon accent applies to admin chrome; save button fully visible.
- No free-plan copy. Billing shows 500₴ / $10 / 10€ / 250Kč monthly.
- TDD. Commit per task. Subagents: model `cursor-grok-4.6-medium`.

---

### Task 1: Locale consistency + drop team

**Files:** `lib/i18n/adminNav.ts`, `lib/i18n/adminNav.test.ts`, `lib/i18n/bookslotTranslations.ts` (extend admin strings), calendar/gallery/hours/site/services/staff pages, `app/admin/staff/page.tsx`

- [ ] Tests: `adminNav("en")` English; unknown → uk; no cs default; staff href absent
- [ ] Replace hardcoded Czech in admin pages with `t.admin.*`
- [ ] Staff page `redirect("/admin/calendar")`
- [ ] vitest + lint
- [ ] Commit `fix: admin locale from app language and hide team`

---

### Task 2: Profile entry, view-site, account chrome

**Files:** `AccountMenu.tsx`, `AdminShell.tsx`, `lib/bookslot/demoSalonUrl.ts` or host URL helper, layout

- [ ] Logged-in + workspace: menu items Calendar, Account, Security, Billing, Statistics, View my site, Logout
- [ ] Guest: login/register
- [ ] AdminShell: AccountMenu top-right; View my site; Bookslot wordmark → storefront if host known else `/`
- [ ] Tests for storefront URL helper
- [ ] Commit `feat: open admin from profile and link host site`

---

### Task 3: Register email + phone verification

**Files:** copy `emailVerificationApi.ts`, `phoneVerificationApi.ts` (+ error resolvers) from sushiboss_ui; `SequentialAccountVerification.tsx` adapted; `RegisterForm.tsx`

- [ ] Tests for token payload shape
- [ ] Register POST includes verification tokens
- [ ] vitest + lint
- [ ] Commit `feat: register with email and phone codes`

---

### Task 4: Account + security pages

**Files:** `app/admin/account/page.tsx`, reuse/adapt user PATCH APIs from sushiboss (`/api/users/me`), `app/admin/settings/security/page.tsx` linked as `/admin/security` (rewrite or redirect)

- [ ] Account: first/last/email/phone save
- [ ] Security: existing MFA panel, translated
- [ ] Commit `feat: account and security from profile`

---

### Task 5: Billing + statistics entry

**Files:** `app/admin/billing/page.tsx`, analytics page i18n, AccountMenu already linked in T2

- [ ] One-plan UI using platform price strings
- [ ] Analytics uses translations, no Czech
- [ ] Commit `feat: billing plan and statistics`

---

### Task 6: Outlook calendar

**Files:** `CalendarWeekGrid.tsx` → `AdminCalendar.tsx`, `lib/bookslot/calendarRange.ts` + tests, `app/admin/calendar/page.tsx`

- [ ] Views day/week/month/list; prev/next/today
- [ ] Time column; block height from duration minutes
- [ ] Fetch for visible range
- [ ] Commit `feat: outlook-style admin calendar`

---

### Task 7: Accent, save clip, compact hours

**Files:** `AdminShell.tsx`, `app/admin/settings/site/page.tsx`, `app/admin/opening-hours/page.tsx`, `globals.css` if needed

- [ ] Load workspace accent into `--accent` on admin
- [ ] Save button not clipped (overflow + padding)
- [ ] Hours: day | toggle | from–to one row; copy weekdays
- [ ] Commit `fix: admin accent, visible save, compact hours`

---

### Task 8: Gallery file upload

**Files (server):** upload controller/service under bookslot admin portfolio  
**Files (ui):** `app/admin/gallery/page.tsx`

- [ ] Multipart image → stored path returned
- [ ] UI dropzone/file input, captions optional
- [ ] Commit `feat: gallery image upload`

---
