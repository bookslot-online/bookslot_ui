# Task 3 report: Salon admin uses support workspace + banner

**Status:** DONE  
**Commit:** `18ebe1c` (`18ebe1ca6dad925f34fd4e8855f807fed4a0eaeb`) — `feat: pin salon admin to support workspace with banner`

## What shipped

- `resolveCurrentAdminWorkspaceId` in `lib/auth/currentWorkspace.ts`; `currentAdminWorkspaceId()` uses JWT + `hasPlatformAdminAccess` + sessionStorage/query via Task 2 helpers.
- `AdminShell` resolves support workspace after mount; platform admin is not bounced to `/admin/platform/sites` when a support (or jwt) workspace id is present.
- `SupportStudioBanner` above salon-admin children for `platformAdmin && workspaceId && !platformRoute`. Back clears support id and pushes `/admin/platform/sites`.
- Copy keys `supportBanner` / `supportBack` (en + uk).

## TDD evidence

### RED

```
npx vitest run lib/auth/currentWorkspace.test.ts lib/i18n/platform-claim-strings.test.ts
```

```
 FAIL  lib/auth/currentWorkspace.test.ts
 TypeError: (0 , resolveCurrentAdminWorkspaceId) is not a function
 FAIL  lib/i18n/platform-claim-strings.test.ts
 expected undefined to be 'You are building {host}.bookslot.online. The client has not claimed it.'
 Test Files  2 failed (2)
      Tests  4 failed | 2 passed (6)
```

### GREEN

```
 ✓ lib/i18n/platform-claim-strings.test.ts (3 tests)
 ✓ lib/auth/currentWorkspace.test.ts (3 tests)
 Test Files  2 passed (2)
      Tests  6 passed (6)
```

## Concerns

- `hostAvailabilityLine` only replaces `{label}`; banner maps `{host}` → `{label}` before calling it.
- Banner shows for any platform admin with a workspace id (including jwt salon), not only a pinned support workspace.
- `AdminShell` still imports untracked `AdminSidebarAppearance` and `lib/hydration/useHydrated.ts`; this commit does not add those files.

## Fix

Review follow-up: banner only when a support workspace is pinned; platform admin never sent to `/onboarding`; hydrate/sidebar import targets included.

```
npx vitest run lib/auth/currentWorkspace.test.ts lib/admin/adminGate.test.ts lib/i18n/platform-claim-strings.test.ts
```

```
 RUN  v3.2.7 /Users/s4mdeveloper/git/bookslot_ui

 ✓ lib/admin/adminGate.test.ts (5 tests) 2ms
 ✓ lib/i18n/platform-claim-strings.test.ts (3 tests) 2ms
 ✓ lib/auth/currentWorkspace.test.ts (5 tests) 2ms

 Test Files  3 passed (3)
      Tests  13 passed (13)
   Start at  14:15:03
   Duration  300ms (transform 87ms, setup 0ms, collect 116ms, tests 6ms, environment 0ms, prepare 169ms)
```
