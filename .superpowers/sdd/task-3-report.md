# Task 3 report — Storefront polish

## STATUS

**DONE**

## Summary

Public `/salon` matches spec section order **hero → services → about → gallery → contact → footer** (`SALON_SECTION_ORDER` in `lib/bookslot/storefrontSections.ts`, documented on `app/salon/[[...slug]]/page.tsx`, composed in `StorefrontView`).

**Header:** sticky glass bar, anchor nav aligned to section order, desktop **Rezervovat** CTA, `SalonProfileCluster` (locale + theme/accent menu).

**Mobile:** `SalonMobileBar` sticky bottom CTA; profile cluster on narrow viewports (&lt;480px header cluster hidden).

**Booking invariant preserved:** single `<dialog>` in `SalonBookingMount`, `sessionId` on open, `BookingSheet` keyed by `sessionId` only.

**Build fix (incidental):** root `layout.tsx` wraps cookie locale in `Suspense` + `RootLocaleProviders`; platform `/` sets `instant = false` for `cacheComponents`.

## Files (beautyWeb)

| File | Role |
|------|------|
| `components/salon/SalonProfileCluster.tsx` | Shared locale + theme cluster |
| `components/salon/SalonHeader.tsx` | Nav order, cluster, sticky CTA |
| `components/salon/SalonMobileBar.tsx` | Sticky book + mobile cluster |
| `components/salon/SalonThemeMenu.tsx` | `embedded` variant for cluster |
| `app/salon/salon.css` | Glass cluster + embedded theme trigger |
| `lib/bookslot/storefrontSections.ts` | Section order constant |
| `lib/bookslot/storefrontSections.test.ts` | Spec order test |
| `components/public/StorefrontView.tsx` | Section composition |
| `app/salon/[[...slug]]/page.tsx` | Section order doc |
| `components/layout/RootLocaleProviders.tsx` | Cookie locale inside Suspense |
| `app/layout.tsx` | Suspense boundary |
| `app/(platform)/page.tsx` | `instant = false` for PPR |

## Verify

| Command | Result |
|---------|--------|
| `npm run lint` | PASS |
| `npm test` | PASS (17/17) |
| `npm run build` | PASS |

## Concerns

- Manual QA per `docs/qa-salon.md` (375px / 1280px, dialog close paths) not run in this session — needs live API on `:9999`.
- Very narrow phones: header shows logo + theme only until cluster appears in mobile bar.