# Salon QA checklist

Run after `npm run dev` + beauty_server on `:9999`.

## Iteration 2026-11-15 (automated)

| Gate | Status | Notes |
|------|--------|-------|
| `npm run lint` | PASS | 2026-11-17 agent run |
| `npm run build` | PASS | Next 16.4.6; middleware→proxy deprecation warning only |
| `npm test` | PASS | 9 files / 17 tests (vitest) |
| `npm run verify` | PASS | API `:9999` up; public workspace + storefront smoke OK; `/admin/calendar` → 307 unauth |
| `BookslotReservationPolicyTest` | PASS | 8 tests (beauty_server) |
| UI grep `sushiboss\|sushi` (`app`, `components`, `lib`, `README.md`) | PASS | no matches |
| Manual viewports / booking close / locale SSR / theme persist | **Not run** | see sections below — spot-check before release |

Report: `.superpowers/sdd/task-6-report.md`

## Automated

```bash
npm run verify   # lint + test + build + prod-smoke
```

## Manual viewports

| Width | URL | Checks |
|-------|-----|--------|
| 375px | `http://velvetnails.localhost:3000` | Header + sticky「Rezervovat」; services list readable; dialog opens and **closes** (×, Esc, backdrop tap); no horizontal scroll |
| 1280px | same | Nav links in header; hero image; book from service row |

## Booking flow

1. Rezervovat (hero or service card) → pick Manikúra → future date/time in open hours → submit → thanks.
1b. Open dialog again, close with × before finishing — page scrollable, no frozen overlay.
2. Repeat same slot → expect **slot conflict** message (after server validation).
3. Past date → date input min blocks or server `starts_at_past`.

## Admin

1. Login `bookslot_owner` / `demo123` → `/admin/calendar`.
2. Pending reservation visible with amber chip; filter「PENDING」.
3. Confirm / cancel actions refresh list.