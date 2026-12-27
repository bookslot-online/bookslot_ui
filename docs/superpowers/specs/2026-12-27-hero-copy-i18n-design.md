# Hero copy i18n (name, city, kicker, slogan, hint)

## Problem

On the public salon hero, Visit language already localizes chrome (Записатися / Послуги). Owner-facing copy does not:

- **Salon name** is stored in `titlesByLocale` but the server **broadcasts** one string onto every locale, so the name never differs by language.
- **City** (`Hlavní město Praha`) is a single `city` string.
- **Kicker, slogan, hint** have per-locale maps, but the public hero **borrows another language** when the visitor locale is missing, so Ukrainian visitors still see Czech owner text.
- Slogan has no enable checkbox; kicker and hint do.

## Goal

Visitor locale sees translated owner copy for name, city, kicker, slogan, and hint. Admin treats kicker, slogan, and hint as the same optional line: checkbox off hides the line.

## Public resolution (visitor locale only)

Never show another language’s owner string on the storefront.

| Line | Enabled | This locale has owner text | Missing this locale |
| --- | --- | --- | --- |
| Name | always | that text | `pickOwnerText(titlesByLocale)` so the H1 is never empty |
| City | always if non-empty | `cityByLocale[locale]` | scalar `city` (legacy / maps) |
| Kicker | `heroKickerEnabled === true` | override | hide |
| Slogan | `heroTaglineEnabled !== false` (null = on, legacy) | override | hide |
| Hint | `heroHintEnabled !== false` (null = on) | override | built-in `uiStrings(locale).flowHint` |

Empty owner string for this locale (key present, `""`) hides the optional line; hint does **not** fall back to built-in if the owner saved a blank.

## Persistence

### Title

Stop `LocaleMapMerger.broadcast` in `applyWorkspace` and `persistWorkspaceSource`. Merge `titlesByLocale` with the same `addJob` / `LocaleMapMerger.apply` path as tagline.

Field id: `salonTitle` (do not reuse treatment `title`). Role: `salon name`.

UI site save writes `{ ...existing, [locale]: name }` — not `broadcastOwnerText`.

### City

Add `cityByLocale`. Keep scalar `city` for maps, seed, and legacy.

- Patch `cityByLocale` through the same translation jobs (`id` = `city`, role = `city`).
- Patch scalar `city` still trims into `BookslotWorkspace.city`.
- When source locale city text is saved, set `city` to that source string if the patch also sends `city`, or sync `city` from `cityByLocale[sourceLocale]` after merge when the map is present.

### Slogan checkbox

`Boolean heroTaglineEnabled` on workspace.

- `heroTaglineIsEnabled()`: `heroTaglineEnabled == null \|\| heroTaglineEnabled` (same as hint).
- Admin PATCH when non-null, same as hint.
- Public/admin DTO expose `heroTaglineEnabled`.

## Admin UX

Kicker, slogan, hint share one pattern:

1. Checkbox labeled with the line name.
2. Off: hide input and hide on hero preview / public site.
3. On: show input; empty = hide on public (hint uses built-in only when the locale key is missing, not when blank).

Order: kicker → slogan → hint.

Translations editor (`OwnerCopyTranslationsEditor`) fields: salon title, city, tagline, kicker, hint, about.

Auto-translate-all profile unit includes `titlesByLocale` and `cityByLocale` on the workspace DTO.

## Out of scope

- Street `addressLine` stays untranslated.
- Onboarding patch already sends one-locale titles; only the server broadcast bug needs fixing.
- No new languages.
---
