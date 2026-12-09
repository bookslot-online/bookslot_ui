# Task 3 report: Cookie consent + banner + Maps gate

**Status:** Complete  
**Branch:** `feat/legal-privacy-accessibility`  
**Commit:** pending (see git after `feat: ask before loading Google Maps and persist cookie choice`)

## What shipped

- `lib/legal/cookieConsent.ts` — `COOKIE_CONSENT_KEY`, `readCookieConsent` / `setCookieConsent` / `hasMapsConsent`, plus `openCookieSettings` + `subscribeCookieSettings` (`bookslot:cookie-settings`) and `bookslot:cookie-consent` after persist.
- Bottom `CookieBanner` (glass-panel, not a wall) in `Providers` inside `LocaleProvider`. Necessary only (`maps: false`), Accept optional (`maps: true`), Customize (Maps toggle; Analytics/Ads disabled “Not used”).
- `/cookies` **Change cookie choices** via `CookieSettingsButton` in `LegalDocument`.
- `loadGoogleMapsPlaces` rejects `Error("maps_consent_required")` without creating a script when Maps is off; existing `window.google.maps.places` still resolves.
- `AddressPlacesFields` skips the loader without consent, keeps manual input, shows `mapsDisabledHint`.
- Banner/customize/hint copy in all `APP_LOCALES` in `legal-strings.ts`.

## Tests

```
npx vitest run lib/legal/cookieConsent.test.ts lib/bookslot/googleMapsLoader.test.ts lib/i18n/legal-strings.test.ts
```

12 passed (consent 4, loader 3, legal strings 5).

## Concerns

- No component/browser tests for the banner UI (brief asked for consent + loader tests only).
- Maps script is not unloaded if the user later turns Maps off after it already loaded (matches spec).
- Address autocomplete stays off until a consent event or remount after Accept optional on the same page (event is dispatched from `setCookieConsent`).
- Did not commit `docs/DEPLOY-POKROKOVO-UA.md` or unrelated untracked docs.
