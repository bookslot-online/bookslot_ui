# Account language picker: opaque list, native names, flags

Approved 2026-11-19 (screenshot of Guest account menu + language combobox).

## Problem

The language list in `AccountMenu` uses translucent `--surface-strong` (`rgba(..., 0.92)`). Login / Create account show through. Inactive rows use muted text, so names look washed out.

## Must

1. **Opaque list and trigger.** Language trigger and dropdown use fully opaque fills (`var(--background)` is hex, no alpha). No `backdrop-filter` on the list. Login / register labels must not show through.
2. **Native names, full contrast.** Every row uses the native language name at normal foreground contrast (not `text-muted-foreground`). Selected row keeps the checkmark.
3. **Emoji flags** to the left of the name in the trigger and every row.
4. **Picker locales** (order, native name, flag):
   - `uk` — Українська — 🇺🇦
   - `en` — English — 🇬🇧
   - `cs` — Čeština — 🇨🇿
   - `de` — Deutsch — 🇩🇪
   - `fr` — Français — 🇫🇷
   - `es` — Español — 🇪🇸
   - `pl` — Polski — 🇵🇱
   - `pt-BR` — Português (Brasil) — 🇧🇷
5. **Detection.** `PLATFORM_PICKER_LOCALES` includes the eight ids above so first-visit `Accept-Language` can resolve `es` / `pl` / `pt` / `pt-BR`. Russian (`ru`) stays in `APP_LOCALES` but is **not** in the picker.

## Out of scope

- Writing `es` / `pl` / `pt-BR` copy catalogs (existing fallbacks: `es`/`pt-BR` → English, `pl` → Ukrainian).
- Salon storefront locale `<select>` (`SalonProfileCluster` still uses `UA`/`EN` codes).
- SVG flag assets.
- Russian in the account-menu picker.

## Implementation notes

- Keep flags and names next to `PLATFORM_PICKER_LOCALES` in `lib/i18n/detectPreferredLocale.ts`.
- `parsePlatformPickerUiLocale` stays exact-id (so `pt-BR` is valid; `pt` is not a UI id). Accept-Language still maps `pt` → `pt-BR` via `parseAppLocale`.
- Tests in `detectPreferredLocale.test.ts` that currently treat `pl` / `es` as unknown must flip: they become picker locales.
