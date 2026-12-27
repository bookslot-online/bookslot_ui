# Task 3 report: Admin — slogan checkbox and per-locale save

**Status:** DONE_WITH_CONCERNS  
**Worktree:** `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-hero-copy-i18n`  
**Commit:** `6104755` `feat: optional slogan line and per-locale site copy`  
**Pushed:** no

## What shipped

- Draft snapshot includes `heroTaglineEnabled`; toggling slogan visibility marks the site profile dirty.
- Admin slogan uses the same `CheckboxField` + conditional input pattern as kicker/hint.
- `heroTaglineEnabled` defaults to `true`, loads with `!== false`, and is persisted on profile save.
- Hero live preview tagline uses `resolveOptionalHeroLine(heroTaglineEnabled, tagline, "")`.
- Title and city save per active admin locale (`titlesByLocale` / `cityByLocale`); no `broadcastOwnerText` for titles.
- Scalar `city: city.trim()` remains on the main persist payload.
- `OwnerCopyTranslationsEditor` now includes `salonTitle` and `city`; `onSave` passes `titlesByLocale` and `cityByLocale`.
- `salonTaglineHint` is a short example in every admin catalog (cs, en, uk, ru, de, fr). No “empty = hide” leftover.

## TDD

### RED

Added:

- `studioProfileDraft.test.ts`: `heroTaglineEnabled: true` on `base`; `it("changes when slogan visibility changes", ...)`.
- `bookslotTranslations.test.ts`: `it("treats slogan like kicker and hint without empty-to-hide leftover", ...)`.

Command:

```bash
npx vitest run lib/bookslot/studioProfileDraft.test.ts lib/i18n/bookslotTranslations.test.ts
```

Result:

- **FAIL** `bookslotTranslations.test.ts` — English `salonTaglineHint` still matched `/empty/` (`leave empty to hide it`). Expected failure.
- **PASS** `studioProfileDraft.test.ts` (3 tests) — not the expected missing-field fail. `JSON.stringify` already included the extra `heroTaglineEnabled` key on the object literal even before the type field existed. Vitest does not typecheck; the snapshot test therefore could not go RED for “missing field”.

### GREEN

Minimal production changes:

- `StudioProfileDraft.heroTaglineEnabled: boolean`
- Locale `salonTaglineHint` examples (verbatim cs/en/uk; equivalent ru/de/fr)
- Admin site page: checkbox, load/save, locale maps, preview
- Owner copy editor field configs and save payload maps

Same vitest command:

```
Test Files  2 passed (2)
Tests  28 passed (28)
```

## Files

- `app/admin/settings/site/page.tsx`
- `lib/bookslot/studioProfileDraft.ts`
- `lib/bookslot/studioProfileDraft.test.ts`
- `lib/i18n/bookslotTranslations.ts`
- `lib/i18n/bookslotTranslations.test.ts`
- `components/admin/OwnerCopyTranslationsEditor.tsx`

Not touched: StorefrontView (Task 4), server.

## Self-review

Matches the brief: kicker checkbox pattern, `pickLocaleOverride` for title/city, `pickOwnerText` fallback for title, `siteCopyPatch` merges title/city maps for the active locale, editor fields before tagline, persist still sends scalar `city`.

Concerns:

1. Slogan snapshot test never failed at RED (stringify extra keys). Behavior is still correct after adding the typed field and wiring it into page snapshots.
2. No component/integration test for `siteCopyPatch` or the slogan checkbox UI; coverage is draft snapshot + copy strings only (as specified).
3. Unused `SiteCopyField` type in the editor remains documentation-only (same as before this task).
4. Admin UI not exercised in a browser in this task (TDD unit tests only).

## Out of scope (honored)

- StorefrontView
- Server / DTO implementation (Task 2 already added fields)

## Review finding (Important)

Slogan load/snapshot/`applyWorkspace` used `pickLocalized`, which copied Czech (or another language) into a missing locale on preview and save.

**Fix:** load/draft/`applyWorkspace` now use `pickLocaleOverride(w.taglineByLocale, locale) ?? ""` (same as kicker/hint: missing locale is empty). No StorefrontView, no server, no extra placeholder.

**Test added:** `lib/bookslot/localized.test.ts` — `"admin slogan load stays empty instead of borrowing another language"`.

Command:

```bash
npx vitest run lib/bookslot/studioProfileDraft.test.ts lib/i18n/bookslotTranslations.test.ts lib/bookslot/localized.test.ts
```

Result:

```
Test Files  3 passed (3)
Tests  40 passed (40)
```
