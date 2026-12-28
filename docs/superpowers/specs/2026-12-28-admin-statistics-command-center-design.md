# Bookslot admin Statistics — command center

**Date:** 2026-12-28  
**Repo:** `bookslot_ui` (existing `GET .../statistics` twice; no server DTO change)

## Goal

Replace the vanity-chart dump with an owner command center: money first, leaks next, then when the salon is busy and which services earn.

## Locked decisions

- Approach 1: two summary fetches (current + previous period); deltas on the client.
- No status overlay on KPIs (status filter removed from the page).
- Tax panel off the page. One quiet **Export** downloads the visit ledger CSV. Tax CSV / tax % stay out of the UI.
- Service filter: click a row in the services table; does not filter KPIs or charts.
- Kill status pie. Revenue trend is money, not confirmed-count. Weekday is occupancy bars, not a jargon chart title.
- Previous period: same grain at `offset - 1` for month/quarter/year; for custom, the equal-length exclusive window immediately before `current.from`.
- Delta: `round((current - previous) / previous * 100)`. Omit when `previous === 0` (no `+∞`). `0` → unchanged copy.
- Money delta only when current revenue has a single currency and previous has that currency with `confirmedRevenueMinor > 0`.
- Empty period: zeros, empty chart frames, copy `emptyStatisticsPeriod`. No `noReservations` as the page headline if we have a dedicated empty line.

## Page order

1. Title + grain pills + period stepper + Export  
2. Hero: Revenue, Visits, Average ticket, Returning clients (value + delta)  
3. Holes strip: no-show %, cancellations %, pending count + `{count} з {total} записів` for no-shows (`total = confirmed + noShow`)  
4. Revenue trend (always mounted when summary loaded)  
5. Weekday occupancy + peak line  
6. Services table with share of confirmed revenue  

## Files

- `lib/bookslot/statisticsPeriod.ts` — `previousStatisticsRange`  
- `lib/bookslot/statisticsComparison.ts` — percent change, money compare, service share, peak weekday  
- `components/admin/AdminStatistics.tsx` — orchestration  
- Filter / KPI / Charts components as today  
- i18n keys on `BookslotAdminTranslations` (all 9 locales)
