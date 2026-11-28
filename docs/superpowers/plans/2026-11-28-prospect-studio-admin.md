# Prospect studio admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Operator sees a taken host as that exact URL, then builds the unclaimed site in the real salon admin without becoming the owner.

**Architecture:** Live public host-availability on New site (provision API stays UNCLAIMED). Platform SUPERADMIN pins a support `workspaceId` in sessionStorage from `?workspaceId=` so `/admin/*` APIs use that tenant. Banner + Back to Client sites. No JWT bind. No onboarding create.

**Tech Stack:** Next.js App Router, React 19, Vitest, existing `.field-control[aria-invalid="true"]`, `.glass-panel`, `.btn-primary`.

## Global Constraints

- Subagents: `model: "cursor-grok-4.6-medium"` only.
- Work in `/Users/s4mdeveloper/git/bookslot_ui` (current checkout; do not create a worktree).
- Commit only the files listed in the current task (`git add` those paths). Never `git add -A`. Never stage unrelated dirty files on `feat/billing-when-to-charge`.
- Ukrainian UI copy + English keys.
- Never call `createOnboardingWorkspace` from platform flows.
- Never write Sam’s `user.parameters.workspaceId`.
- Support workspace is SUPERADMIN/ADMIN UI only; salon owners ignore query + storage.
- `sessionStorage` key is exactly `bookslot.platformSupportWorkspaceId`.
- Taken EN: `{label}.bookslot.online is already taken. Pick another address.`
- Taken UK: `{label}.bookslot.online вже зайнята. Оберіть іншу адресу.`
- Free EN: `{label}.bookslot.online is free.`
- Free UK: `{label}.bookslot.online вільна.`
- Continue EN: `Continue` UK: `Продовжити`
- Banner EN: `You are building {host}.bookslot.online. The client has not claimed it.`
- Banner UK: `Ви збираєте {host}.bookslot.online. Клієнт ще не забрав сайт.`
- Banner back EN: `Client sites` UK: `Сайти для клієнтів`
- Tests: Vitest in `lib/**/*.test.ts`. Do not add React Testing Library.
- Reuse `fetchHostLabelAvailability`, `sanitizeHostLabel`, `isValidHostLabel`, `createPlatformWorkspace`.
- AdminShell must not redirect platform admin to `/admin/platform/sites` when a support workspace is set.

---

### Task 1: Taken address copy + New site live check

**Files:**
- Create: `lib/bookslot/hostAvailabilityCopy.ts`
- Create: `lib/bookslot/hostAvailabilityCopy.test.ts`
- Modify: `lib/i18n/platform-claim-strings.ts`
- Modify: `lib/i18n/platform-claim-strings.test.ts`
- Modify: `app/admin/platform/sites/new/page.tsx`

**Interfaces:**
- Consumes: `HostLabelAvailabilityReason` from `lib/bookslot/onboardingApi.ts`; `fetchHostLabelAvailability`; `sanitizeHostLabel`; `isValidHostLabel`; `resolveAvailabilityView` / `shouldApplyAvailabilityResult` / `isAbortError` from `lib/bookslot/availabilityRequest.ts`.
- Produces: `hostAvailabilityLine(template: string, label: string): string`; `canCreateHost(opts: { valid: boolean; checking: boolean; reason: HostLabelAvailabilityReason | null }): boolean`.

- [ ] **Step 1: Write the failing test**

`lib/bookslot/hostAvailabilityCopy.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { canCreateHost, hostAvailabilityLine } from "./hostAvailabilityCopy";

describe("hostAvailabilityLine", () => {
  it("inserts the label into the URL sentence", () => {
    expect(
      hostAvailabilityLine("{label}.bookslot.online is already taken. Pick another address.", "maria"),
    ).toBe("maria.bookslot.online is already taken. Pick another address.");
  });
});

describe("canCreateHost", () => {
  it("allows submit only when valid, idle, and ok", () => {
    expect(canCreateHost({ valid: true, checking: false, reason: "ok" })).toBe(true);
    expect(canCreateHost({ valid: true, checking: true, reason: "ok" })).toBe(false);
    expect(canCreateHost({ valid: true, checking: false, reason: "taken" })).toBe(false);
    expect(canCreateHost({ valid: false, checking: false, reason: "ok" })).toBe(false);
    expect(canCreateHost({ valid: true, checking: false, reason: null })).toBe(false);
  });
});
```

In `platform-claim-strings.test.ts` add:

```ts
it("states taken and free host URLs without WhatsApp", () => {
  const en = platformClaimStrings("en");
  const uk = platformClaimStrings("uk");
  expect(en.hostTaken).toBe("{label}.bookslot.online is already taken. Pick another address.");
  expect(uk.hostTaken).toBe("{label}.bookslot.online вже зайнята. Оберіть іншу адресу.");
  expect(en.hostFree).toBe("{label}.bookslot.online is free.");
  expect(uk.hostFree).toBe("{label}.bookslot.online вільна.");
  expect(en.hostTaken).not.toMatch(/WhatsApp/i);
});
```

- [ ] **Step 2: Run tests — expect FAIL**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/hostAvailabilityCopy.test.ts lib/i18n/platform-claim-strings.test.ts`

- [ ] **Step 3: Implement helpers + strings + New site field**

```ts
import type { HostLabelAvailabilityReason } from "./onboardingApi";

export function hostAvailabilityLine(template: string, label: string): string {
  return template.replaceAll("{label}", label);
}

export function canCreateHost(opts: {
  valid: boolean;
  checking: boolean;
  reason: HostLabelAvailabilityReason | null;
}): boolean {
  return opts.valid && !opts.checking && opts.reason === "ok";
}
```

Add `hostTaken`, `hostFree`, `hostChecking` (`Checking address…` / `Перевіряємо адресу…`), keep using existing `hostHint` for invalid. Wire `new/page.tsx` like onboarding debounce 400ms: sanitize, `fetchHostLabelAvailability`, `aria-invalid` when reason is `taken` | `reserved` | `invalid` or local invalid, `role="alert"` for those, muted line for `ok`, disable submit unless `canCreateHost`. On 409 `host_label_taken` from create, set taken reason. Do not add name/city requirement.

- [ ] **Step 4: Re-run tests — expect PASS**

- [ ] **Step 5: Commit** only the five files listed.

---

### Task 2: Support workspace helpers

**Files:**
- Create: `lib/bookslot/platformSupportWorkspace.ts`
- Create: `lib/bookslot/platformSupportWorkspace.test.ts`

**Interfaces:**
- Consumes: none.
- Produces: `PLATFORM_SUPPORT_WS_KEY = "bookslot.platformSupportWorkspaceId"`; `Kv` `{ getItem, setItem, removeItem }`; `parseSupportWorkspaceQuery(search: string | URLSearchParams | null | undefined): string | null`; `writeSupportWorkspaceId(storage: Kv, workspaceId: string): void`; `readSupportWorkspaceId(storage: Kv): string | null`; `clearSupportWorkspaceId(storage: Kv): void`; `resolveSupportWorkspaceId(opts: { isPlatformAdmin: boolean; search: string | URLSearchParams | null | undefined; storage: Kv }): string | null`.

- [ ] **Step 1: Failing test**

```ts
import { describe, expect, it } from "vitest";
import {
  PLATFORM_SUPPORT_WS_KEY,
  clearSupportWorkspaceId,
  parseSupportWorkspaceQuery,
  readSupportWorkspaceId,
  resolveSupportWorkspaceId,
  writeSupportWorkspaceId,
} from "./platformSupportWorkspace";

function mem(): { store: Record<string, string>; kv: { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void; removeItem: (k: string) => void } } {
  const store: Record<string, string> = {};
  return {
    store,
    kv: {
      getItem: (k) => store[k] ?? null,
      setItem: (k, v) => {
        store[k] = v;
      },
      removeItem: (k) => {
        delete store[k];
      },
    },
  };
}

describe("parseSupportWorkspaceQuery", () => {
  it("reads workspaceId", () => {
    expect(parseSupportWorkspaceQuery("workspaceId=ws_maria")).toBe("ws_maria");
    expect(parseSupportWorkspaceQuery(new URLSearchParams("workspaceId=ws_maria"))).toBe("ws_maria");
    expect(parseSupportWorkspaceQuery("")).toBe(null);
  });
});

describe("resolveSupportWorkspaceId", () => {
  it("ignores query and storage for salon owners", () => {
    const { kv } = mem();
    writeSupportWorkspaceId(kv, "ws_x");
    expect(
      resolveSupportWorkspaceId({ isPlatformAdmin: false, search: "workspaceId=ws_maria", storage: kv }),
    ).toBe(null);
  });
  it("prefers query then storage for platform admin", () => {
    const { kv } = mem();
    writeSupportWorkspaceId(kv, "ws_old");
    expect(
      resolveSupportWorkspaceId({ isPlatformAdmin: true, search: "workspaceId=ws_maria", storage: kv }),
    ).toBe("ws_maria");
    expect(readSupportWorkspaceId(kv)).toBe("ws_maria");
    expect(resolveSupportWorkspaceId({ isPlatformAdmin: true, search: "", storage: kv })).toBe("ws_maria");
    clearSupportWorkspaceId(kv);
    expect(readSupportWorkspaceId(kv)).toBe(null);
    expect(PLATFORM_SUPPORT_WS_KEY).toBe("bookslot.platformSupportWorkspaceId");
  });
});
```

- [ ] **Step 2: Run — expect FAIL**

`npx vitest run lib/bookslot/platformSupportWorkspace.test.ts`

- [ ] **Step 3: Implement** so query write happens inside `resolveSupportWorkspaceId` when platform admin and query present (trimmed, non-empty). Invalid/blank query does not clear storage.

- [ ] **Step 4: Tests PASS**

- [ ] **Step 5: Commit** those two files.

---

### Task 3: Salon admin uses support workspace + banner

**Files:**
- Modify: `lib/auth/currentWorkspace.ts`
- Create: `lib/auth/currentWorkspace.test.ts` (mock storage via exporting a testable `currentAdminWorkspaceIdFrom` **or** test only through `resolveSupportWorkspaceId` already covered — instead add `lib/auth/currentWorkspace.test.ts` that tests a pure helper):
  Put in `lib/auth/currentWorkspace.ts`:

```ts
export function resolveCurrentAdminWorkspaceId(opts: {
  jwtWorkspaceId: string;
  isPlatformAdmin: boolean;
  search: string | URLSearchParams | null | undefined;
  storage: Kv | null;
}): string {
  if (opts.isPlatformAdmin && opts.storage) {
    const support = resolveSupportWorkspaceId({
      isPlatformAdmin: true,
      search: opts.search,
      storage: opts.storage,
    });
    if (support) return support;
  }
  return opts.jwtWorkspaceId;
}
```

`currentAdminWorkspaceId()` calls that with `sessionStorage` when `typeof window !== "undefined"`, `window.location.search`, `hasPlatformAdminAccess(token)`, `resolveAdminWorkspaceId(token)`.

- Modify: `components/admin/AdminShell.tsx`
- Create: `components/admin/SupportStudioBanner.tsx`
- Modify: `lib/i18n/platform-claim-strings.ts`
- Modify: `lib/i18n/platform-claim-strings.test.ts`

**Interfaces:**
- Consumes: Task 2 helpers; `hasPlatformAdminAccess`.
- Produces: `resolveCurrentAdminWorkspaceId`; banner copy keys `supportBanner`, `supportBack`.

- [ ] **Step 1: Failing tests** for `resolveCurrentAdminWorkspaceId` (platform + query wins; salon jwt wins; platform no support falls back to jwt) and strings:

```
expect(en.supportBanner).toBe("You are building {host}.bookslot.online. The client has not claimed it.");
expect(uk.supportBanner).toBe("Ви збираєте {host}.bookslot.online. Клієнт ще не забрав сайт.");
expect(en.supportBack).toBe("Client sites");
expect(uk.supportBack).toBe("Сайти для клієнтів");
```

- [ ] **Step 2: FAIL**

`npx vitest run lib/auth/currentWorkspace.test.ts lib/i18n/platform-claim-strings.test.ts`

- [ ] **Step 3: Implement**

AdminShell:
- `workspaceId = resolveCurrentAdminWorkspaceId({ jwtWorkspaceId: readWorkspaceIdFromToken(token) ?? "", isPlatformAdmin: platformAdmin, search: typeof window === "undefined" ? "" : window.location.search, storage: typeof window === "undefined" ? null : window.sessionStorage })` after mounted.
- Redirect to sites only if `platformAdmin && !workspaceId && !platformRoute`.
- If `platformAdmin && workspaceId && !platformRoute`, render `SupportStudioBanner` above children (host from `fetchAdminWorkspace` / existing hostLabel state). Banner back: `clearSupportWorkspaceId(sessionStorage)` then `router.push("/admin/platform/sites")`.
- `SupportStudioBanner`: glass-panel, `{host}` via `hostAvailabilityLine(copy.supportBanner, host)` (same replace helper), link/button back.

- [ ] **Step 4: PASS**

- [ ] **Step 5: Commit** listed files.

---

### Task 4: Queue Continue + redirects

**Files:**
- Modify: `app/admin/platform/sites/page.tsx`
- Modify: `app/admin/platform/sites/new/page.tsx`
- Modify: `app/admin/platform/sites/[workspaceId]/page.tsx`
- Modify: `lib/i18n/platform-claim-strings.ts` (`actionFinish`)
- Modify: `lib/i18n/platform-claim-strings.test.ts`

**Interfaces:**
- Consumes: Task 3 calendar URL; `platformSitePrimaryAction` still returns `"finish"` for drafts.
- Produces: helper `platformStudioHref(workspaceId: string): string` = `/admin/calendar?workspaceId=${encodeURIComponent(workspaceId)}` in `lib/bookslot/platformSupportWorkspace.ts` + one test.

- [ ] **Step 1: Failing test** in `platformSupportWorkspace.test.ts`:

```ts
expect(platformStudioHref("ws_maria")).toBe("/admin/calendar?workspaceId=ws_maria");
```

And strings `actionFinish` Continue / Продовжити.

- [ ] **Step 2: FAIL** then implement `platformStudioHref`.

- [ ] **Step 3:** Draft primary `Link` `href={platformStudioHref(row.workspace.id)}` label `copy.actionFinish`. After successful create, `router.replace(platformStudioHref(created.workspace.id))`. Replace `[workspaceId]/page.tsx` with a client redirect:

```tsx
"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { platformStudioHref } from "@/lib/bookslot/platformSupportWorkspace";

export default function EditPlatformSiteRedirect() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const router = useRouter();
  useEffect(() => {
    router.replace(platformStudioHref(workspaceId));
  }, [router, workspaceId]);
  return null;
}
```

- [ ] **Step 4: `npx vitest run lib/bookslot/platformSupportWorkspace.test.ts lib/i18n/platform-claim-strings.test.ts` PASS**

- [ ] **Step 5: Commit** listed files.

---

## Spec coverage

| Spec | Task |
| Taken live check + disable create | 1 |
| Exact taken/free copy | 1 |
| sessionStorage + query, salon ignore | 2 |
| currentAdminWorkspaceId + no bounce + banner | 3 |
| Continue / create → calendar / old edit redirect | 4 |
| No onboarding create / no JWT bind | 1, 3, 4 |
