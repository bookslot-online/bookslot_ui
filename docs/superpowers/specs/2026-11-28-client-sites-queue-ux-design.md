# Client sites queue UX

Sales-led `/admin/platform/sites` is usable, but the chrome fights itself. Platform admins need one obvious place to queue a site, finish the draft, and copy two links.

## Problem (from the live Queue screen)

1. **Two filters for the same list.** Sidebar: Prospects / Handed over. Page: Queue / Handed over. Labels disagree. Sidebar “Prospects” stays active on every `/admin/platform/sites*` URL because active state checks the item href, not the current query.
2. **Header X looks like close-app.** On desktop the drawer is force-opened via `matchMedia`, so the header shows X. Operators think it dismisses Client sites.
3. **Empty state lies.** `rows` starts `[]`, so “No client sites yet” flashes before fetch. Copy is operator-jargon (“host, three services…”).
4. **Expired claim tokens cannot recopy.** `showPack` returns early whenever `row.token` is set, including expired. Primary action for expired is missing.
5. **Claimed rows have no actions.** No open-storefront. New/edit pages have no back link.

## Must

1. **One filter.** Sidebar has a single item: Client sites (`listTitle`). Queue vs Handed over lives only on the list page as a segmented control. `?tab=claimed` still works.
2. **Desktop chrome stays put.** Sidebar always visible from `md` up. Menu button is `md:hidden`. Mobile: hamburger opens a drawer; X only while that drawer is open.
3. **Honest empty/loading.** Distinct loading, error+retry, empty. Empty Queue includes the New site CTA. Empty copy is one short sentence, EN and UK.
4. **One primary action per card.** Draft → Finish site. Waiting → Copy message. Expired → New link. Claimed → Open site. Edit stays secondary on unclaimed rows.
5. **Copy pack is a dialog**, not a panel under the list. Issuing a token when missing or expired. Live token is recopied without rotate.
6. **New and edit** use the same glass card, a back link to the list, and existing publish rules (three complete services).

## Out of scope

- Server APIs, claim TTL, billing trial, storefront banner, `/claim` screens.
- Committing unrelated dirty files on `feat/billing-when-to-charge`.
- Glassmorphism token rewrite; reuse `.glass-panel` / `.btn-primary`.

## Files

- `lib/bookslot/platformSiteQueue.ts` — status, filter, primary action, token issue rule, nav active.
- `lib/i18n/platform-claim-strings.ts` — copy only.
- `components/platform/PlatformShell.tsx`
- `app/admin/platform/sites/page.tsx`
- `app/admin/platform/sites/new/page.tsx`
- `app/admin/platform/sites/[workspaceId]/page.tsx`
