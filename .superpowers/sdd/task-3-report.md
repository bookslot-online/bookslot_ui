# Task 3 report: List page — loading, empty, cards, copy dialog

**Status:** DONE  
**Commit:** `30dd427` — `fix: client-sites list loading empty and copy dialog`  
**Scope:** only `app/admin/platform/sites/page.tsx` (untracked → added; no `-A`; PlatformShell, new, and edit pages untouched)

## What shipped

- `loading` starts `true`; empty panel only when `!loading && !error && visible.length === 0`.
- Queue / Handed over tabs live on this page only (`/admin/platform/sites` and `?tab=claimed`).
- Primary CTA is `actionFinish` (edit link), `actionCopy` / `actionRenew` (`showPack`), or `actionOpen` (storefront).
- Copy pack is a native `<dialog>` with `showModal`; close uses `copy.closePack`. ConfirmDialog is not used.
- `showPack` issues a token when `shouldIssueClaimToken(row)` (including expired); otherwise reuses live `row.token`. Never `if (row.token) return`.
- Rotate stays secondary `copy.rotate` with `window.confirm(copy.rotateConfirm)`.
- Unclaimed rows keep Edit (`copy.editSite`) when the primary action is not Finish.

Source matches the brief verbatim.

## Tests

```bash
cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/platformSiteQueue.test.ts lib/i18n/platform-claim-strings.test.ts
```

```
 ✓ lib/i18n/platform-claim-strings.test.ts (2 tests) 2ms
 ✓ lib/bookslot/platformSiteQueue.test.ts (6 tests) 2ms
 Test Files  2 passed (2)
      Tests  8 passed (8)
```

No page-level RTL suite was requested. Helper tests were the required GREEN check.

## Self-review

- Empty flash is gone: loading copy shows first; empty UI is gated on `!loading`.
- Tabs are page-local, so they no longer duplicate the Task 2 single sidebar item.
- Expired rows take Renew → `shouldIssueClaimToken` is true → POST claim-tokens, then open pack.
- `load()` inside `showPack`/`rotate` sets `loading` true, which hides the card list while the token request + refetch run. Specified in the brief.
- When empty, the page still renders an empty `<ul>` alongside the empty panel (`!loading` list is not gated on `visible.length`). Specified in the brief.
- `window.confirm` for rotate is intentional; copy dialog is a separate `<dialog>`.
- After `await load()`, `openPack` still uses the pre-refresh `row` plus the newly issued token — host label is unchanged, so URLs stay correct.

## Files in commit

```
create  app/admin/platform/sites/page.tsx
```

## Fix appendix (whole-branch review)

**Status:** DONE  
**Commit:** `fix: keep client-sites list visible while copying links`

### Changes

- `load({ silent?: boolean })`: initial `useEffect` still shows the spinner; `showPack` / `rotate` refetch with `{ silent: true }` so cards stay mounted.
- Expired secondary rotate uses `copy.rotateSubmit`; waiting stays `copy.rotate`.
- `copyMessage` wraps `clipboard.writeText` in try/catch and `setError(copy.loadError)` on failure.
- Suspense fallback: `{platformClaimStrings("en").loadingList}`.
- UK assertions for `actionFinish`, `actionCopy`, `actionRenew`, `actionOpen`, `backToList`, `loadingList`, `closePack`.

### Tests

```bash
npx vitest run lib/bookslot/platformSiteQueue.test.ts lib/i18n/platform-claim-strings.test.ts
```

```
 ✓ lib/i18n/platform-claim-strings.test.ts (2 tests) 2ms
 ✓ lib/bookslot/platformSiteQueue.test.ts (6 tests) 2ms
 Test Files  2 passed (2)
      Tests  8 passed (8)
 Duration  265ms
```

Did not add matchMedia to PlatformShell. Did not render extraServices. Did not change `shouldIssueClaimToken`.
