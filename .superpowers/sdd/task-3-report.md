# Task 3 report — Onboarding wizard UI (auth + steps 1–3)

## Status
Complete on `bookslot_ui` branch `feat/saas-onboarding`.

SHA: `2646d6c4722e6c160d7b02c4b6b482117109cf91` (original); follow-up `861ed4591d86e566924829bbcf25fc059d614194`.

## What shipped
- Register: `{ login, email, password, firstName, lastName, phone }` with login from sanitized email local-part; `applyAuthSessionForToken`; `next` query or `/onboarding`.
- `/onboarding`: platform chrome (not salon). Unauthenticated → `/auth/register?next=…` (middleware cookie `at` + client `getBearerToken()`).
- Step 1: 400ms debounce GET availability; preview `{label}.bookslot.online` and `{label}.localhost:3000`; Next POSTs workspace, stores token (skips POST if this workspace already has the same label).
- Step 2: display name → `titlesByLocale.uk` and `.en` (same string); tagline; about; PATCH.
- Step 3: logo URL, hero URL, 5 accent swatches including `#c9a27a`; PATCH.
- 6-segment progress (uk+en); Back/Next; `aria-busy` on Next. Steps 4–6 are a coming-soon placeholder (Next disabled after step 3).
- `localStorage` key `bookslot.onboarding.step` is UI step index only.
- `readWorkspaceIdFromToken` added; `ws_oksananails` fallback **kept** for Task 5.

## Tests
`npx vitest run` — 16 files, 42 tests, PASS (includes `hostLabel.test.ts`: `ab` / `admin` / `maria-nails`).
`npm run lint` — PASS.

## Not committed (left dirty)
`app/layout.tsx`, `components/providers.tsx`, `components/salon/SalonThemeMenu.tsx`, `package.json`, `tsconfig.json`, `lib/theme/AppThemeProvider.tsx`, `lib/theme/themeBootstrapScript.ts`.

## Concerns
- Changing hostLabel after POST is not PATCHed; a second POST may 409 (unique unpublished workspace).
- Availability GET is skipped for reserved labels (client `isValidHostLabel` is false); reserved copy is shown locally.
- Wizard auth is localStorage; middleware is cookie `at`. Register/workspace token paths set both via `applyAuthSessionForToken`.

## Important findings follow-up
Fixed on `feat/saas-onboarding`. SHA: `861ed4591d86e566924829bbcf25fc059d614194`.

1. **Availability race:** debounce + `AbortController` + request seq; apply only when `shouldApplyAvailabilityResult` says the label still matches and the request was not aborted. Checking is derived from `resolveAvailabilityView` (never stuck on a stale in-flight label).
2. **Bound workspace:** if a workspace already exists, Next does not POST a different `hostLabel`; the input is locked to the bound label. `workspace_already_exists` (including Spring `{ error: "Conflict", message: "…" }`) is not mapped to “taken”; the existing workspace is loaded instead.
3. **Step restore:** `initialOnboardingStep` restores `localStorage` only when JWT has `workspaceId`; otherwise step 1. Step key is cleared on register success and in `clearAllAuthSessions` (logout / 401).
4. **Availability fetch failure:** not `reason: invalid`. Retryable copy + Try again; Next stays disabled until a real result.
5. **Register `next`:** `safeNextPath` allows only `/^\/(?!\/)/`; otherwise `/onboarding`.

### Tests (this follow-up)
`npx vitest run` — 20 files, 57 tests, PASS (`safeNextPath`, `availabilityRequest`, `onboardingErrors`, `onboardingStep`).
`npm run lint` — PASS.

### Not committed (still dirty)
`app/layout.tsx`, `components/providers.tsx`, `components/salon/SalonThemeMenu.tsx`, `package.json`, `tsconfig.json`, `lib/theme/AppThemeProvider.tsx`, `lib/theme/themeBootstrapScript.ts`.
