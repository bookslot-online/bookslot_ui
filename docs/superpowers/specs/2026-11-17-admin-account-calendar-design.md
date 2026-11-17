# Bookslot admin, account, calendar, UX

**Date:** 2026-11-17  
**Repos:** `bookslot_ui` + `bookslot_server` (upload + reuse existing auth OTP APIs)

## Goal

Logged-in hosts manage the salon from a profile-opened admin, with one locale, Outlook-like calendar, file gallery upload, compact hours, account/security/billing/stats from SushiBoss patterns, and email+phone codes at register.

## Decisions

- Admin is reached from `AccountMenu` (Calendar / workspace), not as a secret URL-only app. Sidebar stays once inside.
- Admin chrome: AccountMenu + link **View my site** → `{hostLabel}.localhost:3000` (or production subdomain). Logo/wordmark also returns to the public storefront, not the marketing apex, when a hostLabel exists.
- Remove Team (`/admin/staff`) from nav and hide the page (redirect to calendar).
- Locale: `adminNav` default **uk**, never cs. `pl` → uk. Every admin page uses `useBookslotTranslation()` — no hardcoded Czech. Calendar headings, gallery, hours, salon profile included.
- Register: after form, sequential email then SMS codes (`SequentialAccountVerification` + `emailVerificationApi` / `phoneVerificationApi` copied from sushiboss_ui). Register POST sends `emailVerificationToken` + `phoneVerificationToken` as `AuthServiceImpl` already expects.
- Account `/admin/account`: name, email, phone (SushiBoss `AccountUserInfoForm` minus delivery).
- Security `/admin/security`: existing MFA panel restyled; reachable from profile.
- Billing `/admin/billing`: one monthly plan (500 ₴ / $10 / 10 € / 250 Kč by locale). Status UI; Stripe Checkout only if a thin bookslot billing endpoint can reuse existing Stripe config; otherwise show plan + “Pay” that hits the endpoint or a clear unpaid state. Do not claim free.
- Stats: existing `/admin/analytics` linked from profile as Statistics.
- Calendar: views **day | week | month | list**, prev/next/today, date picker. Day/week: time gutter, blocks height = duration (Outlook). Month: dots/counts. Fetch reservations for visible range.
- Salon profile save: no overflow clip on submit button (`overflow-visible` / padding). Apply `accentColorHex` to admin shell CSS variables so the palette changes the admin chrome, not only the preview chip.
- Hours: one compact week — each day a row: name, Open/Closed pill, from–to time on the same row; “Copy weekdays” for Mon–Fri. No duplicate summary lines.
- Gallery: `<input type=file accept=image/*`, POST multipart to new `/api/v1/bookslot/admin/portfolio/upload`, store file like shop feedback uploads, save returned path. No URL field as the primary path.

## Out of scope

- Team management, Connect marketplace payouts, copying SushiBoss shop/courier analytics widgets.
