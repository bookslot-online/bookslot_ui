# Sales-led claim workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Platform admin can provision unclaimed salon sites, send storefront + apex claim links, and the prospect can register/login and bind the site without using the self-serve hostLabel wizard.

**Architecture:** New Mongo fields on `BookslotWorkspace` (`claimStatus`, `provisionedByUserId`, `ownerUserId`, `claimedAt`) plus `BookslotWorkspaceClaim` (token **hash** for lookup; live raw token kept only until consumed so admin can recopy). Platform APIs never bind the admin JWT. Billing trial / `getOrCreateForWorkspace` insert only when the workspace is not `UNCLAIMED` (null claimStatus = legacy/self-serve, still trials on publish). UI: `/admin/platform/sites` with `PlatformShell`; `/claim/[token]` on apex; storefront banner with absolute apex claim URL.

**Tech Stack:** Spring Boot + MongoDB (bookslot_server), Next.js App Router (bookslot_ui), Vitest + JUnit 5.

## Global Constraints

- Subagents: `model: "cursor-grok-4.6-medium"` only.
- Ukrainian UI copy + English i18n keys; identifiers/URLs/API English.
- Do not bind `parameters.workspaceId` on the provisioning admin.
- Claim TTL = 14 days; trial starts only after CLAIMED; unclaimed published sites stay visible with `bookingsEnabled=false`.
- Claim/auth only on apex; cookie `at` is host-only; `/claim` blocked on salon host.
- Do not hijack demo `velvetnails` / `ws_oksananails` / COMPED.
- Self-serve `/onboarding` stays.
- No activation-code field; no hostLabel rename; no Google OAuth.
- Do not commit unrelated dirty files on `feat/billing-when-to-charge`.
- Work in `/Users/s4mdeveloper/git/bookslot_ui` and `/Users/s4mdeveloper/git/bookslot_server`.
- `safeNextPath` must allow `/claim/{token}` and reject `//` / absolute URLs; login register link must keep `next=`.

---

### Task 1: Workspace claim fields + billing gate

**Files:**
- Modify: `BookslotWorkspace.java`
- Modify: `BookslotBillingService.java`
- Modify: `BookslotBillingServiceTest.java`
- Create: `BookslotClaimStatus.java` (`UNCLAIMED`, `CLAIMED`)

**Rule:** `mayStartTrial` is false when `claimStatus` is `UNCLAIMED`. Null status (legacy) still inserts TRIAL on published getOrCreate / `startTrialIfAbsent`.

- [ ] Tests: unclaimed published → no save, bookingsEnabled false; claimed/null published → existing trial behavior.
- [ ] Implement.
- [ ] Do not commit unrelated files.

### Task 2: Claim token + platform provision + public claim APIs

**Files (server):**
- Create: `BookslotWorkspaceClaim.java`, repository, `BookslotClaimTokens.java`
- Create: `BookslotPlatformWorkspaceService.java` + test
- Create: `BookslotClaimService.java` + test
- Create: DTOs + `BookslotPlatformWorkspaceRestController` (`ROLE_ADMIN|SUPERADMIN`)
- Modify: `BookslotPublicRestController` GET `/claim/{token}`, POST `/workspaces:claim`
- Modify: `BookslotWorkspaceRepository` (`findByClaimStatusIn`)
- Modify: `BookslotWorkspaceGuard` public `isPlatformAdmin(User)`
- Modify: `WorkspacePublicDto` + storefront `claimStatus`, `claimUrl` (live unclaimed only)
- Modify: `SecurityConfig` if POST claim is accidentally permitAll (must be authenticated)

**APIs:**
- `POST /api/v1/bookslot/platform/workspaces` `{ hostLabel, defaultCurrency, displayName, city }` → workspace UNCLAIMED, no user bind
- `GET /api/v1/bookslot/platform/workspaces`
- `POST .../workspaces/{id}/claim-tokens` → `{ token, expiresAt }` (rotate = revoke previous unconsumed)
- `POST .../workspaces/{id}:publish` — publish treatments + site, **no trial**
- `GET /api/v1/bookslot/public/claim/{token}` → `{ hostLabel, title, status, expiresAt }` status `UNCLAIMED|CLAIMED|EXPIRED|INVALID` (no 500)
- `POST /api/v1/bookslot/public/workspaces:claim` `{ token }` AUTH → `{ workspace, accessToken }`; 409 `workspace_already_exists`; platform admin cannot claim

### Task 3: UI gates (admin, middleware, next=)

**Files:** `jwtRoles.ts`, `adminGate.ts`, `adminRouteAccess.ts`, `AdminShell.tsx`, `AccountMenu.tsx`, `middleware.ts`, `salonHostPaths.ts`, `safeNextPath.ts`, `LoginForm.tsx`, `RegisterForm.tsx` + tests.

- SUPERADMIN allowed on `/admin`.
- Platform admin without workspaceId: no onboarding redirect; menu «Проспекти».
- `/admin/platform/*` uses PlatformShell, no BillingBanner.
- Salon host blocks `/claim`.
- `safeNextPath` allows `/claim/`.
- Login register link preserves `next`.

### Task 4: Platform admin screens

**Files:** `lib/bookslot/platformWorkspaceApi.ts`, `lib/i18n/platform-claim-strings.ts` + test, `components/platform/PlatformShell.tsx`, `app/admin/platform/sites/page.tsx`, `new/page.tsx`, `[workspaceId]/page.tsx`.

- List queue/claimed, copy WhatsApp pack (Sales template), rotate, new site, edit checklist (name, city, 3 services, hours, publish).
- No Pay.

### Task 5: Prospect claim + storefront banner

**Files:** `app/claim/[token]/page.tsx`, claim client, `StorefrontView.tsx`, types `WorkspacePublicDto.claimUrl/claimStatus`.

- Banner CTA absolute apex claim URL; skip `bookingsPaused` for unclaimed.
- Auto POST claim when session present; else register/login with `next=`.
- Error screens expired/claimed/already-owned/invalid; IG in-app hint.
- Success → `/admin/calendar` with new JWT.
