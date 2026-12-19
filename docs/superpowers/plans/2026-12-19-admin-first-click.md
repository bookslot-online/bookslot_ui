# Admin First-Click Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One click in admin/platform must run the button or load the destination. Copy message, new link, sidebar, and in-page chips must work on the first click.

**Architecture:** Next.js 16 `cacheComponents` + `partialPrefetching` + client navigation (`next/link`, `router.push`, `router.replace`) updates `history` then freezes the previous React tree. URL and UI diverge; clicks on the frozen tree no-op until a second native click. Same-origin admin/platform route changes must use the document (`<a href>` or `location.assign` / `location.replace`). Same-page calendar query updates must use `history.replaceState` plus local state, not the App Router.

**Tech Stack:** Next.js 16.4.6 App Router, React 19, Vitest.

## Global Constraints

- Do not commit unless the user explicitly asked (they did not).
- Do not disable `cacheComponents` or `partialPrefetching` for the whole app.
- Public storefront, legal, and marketing landing `next/link` stay as they are.
- Auth pages may keep `next/link` for login/register/forgot unless this plan names the file.
- TDD: failing tests first for `navigateDocument` and for sites-page source not importing `next/link`.
- Work in `/Users/s4mdeveloper/git/bookslot_ui`.
- Do not add new UI chrome. Keep existing classNames.

## Evidence (do not re-investigate)

Production screenshots: address bar `/admin/platform/sites` while the calendar is still painted; status bar `/admin/calendar?workspaceId=…` while the client-sites list is still painted. Sidebar already uses native `<a>` in local code; freeze still happens via `router.push("/admin/platform/sites")` on **Сайти для клієнтів** (`SupportStudioBanner` `onBack`) and remaining `next/link` on the sites list (**Новий сайт**, tabs, **Налаштувати сайт**). After freeze, **Скопіювати повідомлення** and **Новий лінк** `onClick` handlers never run.

---

### Task 1: Document navigation helper

**Files:**
- Modify: `lib/admin/adminDocumentNav.ts`
- Modify: `lib/admin/adminDocumentNav.test.ts`

**Interfaces:**
- Consumes: existing `shouldUseDocumentNavigation(href: string): boolean`
- Produces: `navigateDocument(href: string, mode?: DocumentNavMode, location?: DocumentNavLocation): void`
- Produces: `export type DocumentNavMode = "assign" | "replace"`
- Produces: `export type DocumentNavLocation = { assign(url: string): void; replace(url: string): void }`

- [ ] **Step 1: Write the failing tests** in `lib/admin/adminDocumentNav.test.ts` (keep existing `shouldUseDocumentNavigation` tests). Append:

```ts
import { describe, expect, it, vi } from "vitest";
import { navigateDocument, shouldUseDocumentNavigation } from "./adminDocumentNav";

describe("navigateDocument", () => {
  it("assigns by default", () => {
    const location = { assign: vi.fn(), replace: vi.fn() };
    navigateDocument("/admin/platform/sites", undefined, location);
    expect(location.assign).toHaveBeenCalledOnce();
    expect(location.assign).toHaveBeenCalledWith("/admin/platform/sites");
    expect(location.replace).not.toHaveBeenCalled();
  });

  it("replaces when mode is replace", () => {
    const location = { assign: vi.fn(), replace: vi.fn() };
    navigateDocument("/admin/calendar", "replace", location);
    expect(location.replace).toHaveBeenCalledOnce();
    expect(location.replace).toHaveBeenCalledWith("/admin/calendar");
    expect(location.assign).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run** `npx vitest run lib/admin/adminDocumentNav.test.ts` — expect fail (`navigateDocument` is not exported).

- [ ] **Step 3: Implement** in `lib/admin/adminDocumentNav.ts` (keep `shouldUseDocumentNavigation` unchanged):

```ts
export type DocumentNavMode = "assign" | "replace";

export type DocumentNavLocation = {
  assign(url: string): void;
  replace(url: string): void;
};

export function shouldUseDocumentNavigation(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

export function navigateDocument(
  href: string,
  mode: DocumentNavMode = "assign",
  location: DocumentNavLocation = window.location,
): void {
  if (mode === "replace") {
    location.replace(href);
    return;
  }
  location.assign(href);
}
```

- [ ] **Step 4: Run** `npx vitest run lib/admin/adminDocumentNav.test.ts` — expect pass.

- [ ] **Step 5: Do not commit.**

---

### Task 2: Hard-nav remaining admin/platform links and router calls

**Files:**
- Modify: `app/admin/platform/sites/page.tsx` — every `Link` → `<a href>`; drop `next/link` import
- Modify: `app/admin/platform/sites/new/page.tsx` — back `Link` → `<a>`; `router.replace(platformStudioHref(...))` → `navigateDocument(href, "replace")`
- Modify: `components/admin/AdminShell.tsx` — `router.push` / `router.replace` for onboarding, sites, phone-setup, SW open, support back → `navigateDocument`
- Modify: `components/admin/SupportStudioBanner.tsx` — no change if `onBack` already comes from shell
- Modify: `components/admin/BillingBanner.tsx` — `Link` → `<a href="/admin/billing">`
- Modify: `components/admin/BillingPageClient.tsx` — onboarding `Link` → `<a>`
- Modify: `components/admin/PushEnableStrip.tsx` — phone setup `Link` → `<a>`
- Modify: `app/admin/account/page.tsx` — phone setup `Link` → `<a>`
- Modify: `app/admin/clients/page.tsx` — client detail `Link` → `<a>`
- Modify: `app/admin/clients/[id]/page.tsx` — back `Link` → `<a>`; `router.push("/admin/clients")` → `navigateDocument("/admin/clients")`
- Modify: `components/admin/AdminCalendar.tsx` — `replaceCalendarQuery` must not call `router.replace`
- Modify: `components/navigation/ClientRedirect.tsx` — `router.replace` → `navigateDocument(href, "replace")`
- Modify: `components/admin/phoneSetup/PhoneSetupWizard.tsx` — `router.replace(phoneSetupExitPath(...))` → `navigateDocument(..., "replace")`
- Modify: `components/onboarding/OnboardingWizard.tsx` — `router.replace` to register/calendar → `navigateDocument(..., "replace")`
- Modify: `components/onboarding/StepPublish.tsx` — `/admin/billing` `Link` → `<a>`
- Modify: `components/claim/ClaimClient.tsx` — in-app `/admin/calendar` and login `Link` → `<a>`
- Modify: `components/platform/AccountMenu.tsx` — login/register `router.push` → `navigateDocument`
- Create: `lib/admin/adminDocumentNav.source.test.ts` — source scan that listed admin files do not import `next/link`

Do not change: `components/public/StorefrontView.tsx`, `components/platform/PlatformLanding.tsx`, `components/platform/PlatformHeader.tsx`, `components/legal/*`, `components/salon/SalonHeader.tsx`, `components/auth/LoginForm.tsx`, `RegisterForm.tsx`, `ForgotPasswordForm.tsx`, `ResetPasswordForm.tsx`.

Chrome in `AdminShell` / `PlatformShell` / `AccountMenu` `MenuLink` already uses `<a>` when `shouldUseDocumentNavigation` is true. Leave those branches; do not reintroduce `next/link` for in-app hrefs.

**Interfaces:**
- Consumes: `navigateDocument` from Task 1
- Produces: admin/platform same-origin route changes never go through `next/link` or `router.push`/`router.replace`

- [ ] **Step 1: Write the failing source-scan test** `lib/admin/adminDocumentNav.source.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../..");

const NO_NEXT_LINK = [
  "app/admin/platform/sites/page.tsx",
  "app/admin/platform/sites/new/page.tsx",
  "app/admin/clients/page.tsx",
  "app/admin/clients/[id]/page.tsx",
  "app/admin/account/page.tsx",
  "components/admin/BillingBanner.tsx",
  "components/admin/BillingPageClient.tsx",
  "components/admin/PushEnableStrip.tsx",
  "components/onboarding/StepPublish.tsx",
];

describe("admin in-app routes do not use next/link", () => {
  it.each(NO_NEXT_LINK)("%s does not import next/link", (rel) => {
    const src = readFileSync(resolve(ROOT, rel), "utf8");
    expect(src).not.toMatch(/from ["']next\/link["']/);
  });
});

describe("admin cross-page navigation uses the document", () => {
  it("sites new page does not call router.replace", () => {
    const src = readFileSync(resolve(ROOT, "app/admin/platform/sites/new/page.tsx"), "utf8");
    expect(src).not.toMatch(/router\.replace/);
    expect(src).toMatch(/navigateDocument/);
  });

  it("support back uses navigateDocument", () => {
    const src = readFileSync(resolve(ROOT, "components/admin/AdminShell.tsx"), "utf8");
    expect(src).toMatch(/navigateDocument\("\/admin\/platform\/sites"/);
  });

  it("calendar filter does not use router.replace", () => {
    const src = readFileSync(resolve(ROOT, "components/admin/AdminCalendar.tsx"), "utf8");
    expect(src).not.toMatch(/router\.replace/);
    expect(src).toMatch(/history\.replaceState/);
  });

  it("ClientRedirect uses navigateDocument replace", () => {
    const src = readFileSync(resolve(ROOT, "components/navigation/ClientRedirect.tsx"), "utf8");
    expect(src).not.toMatch(/router\.replace/);
    expect(src).toMatch(/navigateDocument\(href, "replace"\)/);
  });
});
```

- [ ] **Step 2: Run** `npx vitest run lib/admin/adminDocumentNav.source.test.ts` — expect fail.

- [ ] **Step 3: Replace every `next/link` in the `NO_NEXT_LINK` files with native `<a href={...}>` keeping the same `className` and children. Remove unused `import Link from "next/link"`.

Example for sites list primary CTA and tabs:

```tsx
<a href="/admin/platform/sites/new" className="btn-primary">
  {copy.newCta}
</a>
<a href="/admin/platform/sites" className={tabClass(!claimedTab)}>
  {copy.tabQueue}
</a>
<a href="/admin/platform/sites?tab=claimed" className={tabClass(claimedTab)}>
  {copy.tabClaimed}
</a>
<a href={platformStudioHref(row.workspace.id)} className="btn-secondary text-sm">
  {copy.editSite}
</a>
```

Leave **Скопіювати повідомлення** / **Новий лінк** as `type="button"` with the existing `onClick` (`showPack` / `setRotateTarget`). They work once the tree is not frozen.

- [ ] **Step 4: Wire `navigateDocument`.**

`app/admin/platform/sites/new/page.tsx` after create:

```ts
navigateDocument(platformStudioHref(created.workspace.id), "replace");
```

Remove `useRouter` if unused.

`components/admin/AdminShell.tsx`:

```ts
import { navigateDocument, shouldUseDocumentNavigation } from "@/lib/admin/adminDocumentNav";
```

SW open (replace `router.push`):

```ts
navigateDocument(`${next.pathname}${next.search}${next.hash}`);
```

Gate redirects (replace `router.replace`):

```ts
navigateDocument("/onboarding", "replace");
navigateDocument("/admin/platform/sites", "replace");
navigateDocument("/admin/phone-setup", "replace");
```

Support back (replace `router.push`):

```ts
onBack={() => {
  clearSupportWorkspaceId(window.sessionStorage);
  navigateDocument("/admin/platform/sites");
}}
```

If `useRouter` is then unused, remove it.

`app/admin/clients/[id]/page.tsx` after delete:

```ts
navigateDocument("/admin/clients");
```

`components/navigation/ClientRedirect.tsx` — entire file:

```ts
"use client";

import { useEffect } from "react";
import { navigateDocument } from "@/lib/admin/adminDocumentNav";

/** Client replace avoids the `#__next-page-redirect` meta that `redirect()` inserts. */
export function ClientRedirect({ href }: { href: string }) {
  useEffect(() => {
    navigateDocument(href, "replace");
  }, [href]);
  return null;
}
```

`components/admin/phoneSetup/PhoneSetupWizard.tsx` `exit()`:

```ts
navigateDocument(phoneSetupExitPath(search.toString()), "replace");
```

`components/onboarding/OnboardingWizard.tsx`: replace `router.replace("/auth/register?next=/onboarding")` and `router.replace("/admin/calendar")` with `navigateDocument(..., "replace")`.

`components/platform/AccountMenu.tsx` login/register buttons: `navigateDocument(href)` instead of `router.push`. Remove `useRouter` if unused.

- [ ] **Step 5: Calendar query without App Router** in `components/admin/AdminCalendar.tsx` `replaceCalendarQuery`:

```ts
function replaceCalendarQuery(nextFilter: CalendarFilter) {
  const next = new URLSearchParams(searchParams.toString());
  next.set("filter", nextFilter);
  const qs = next.toString();
  const url = qs ? `${pathname}?${qs}` : pathname;
  window.history.replaceState(window.history.state, "", url);
}
```

Keep `setStatusFilter(chip.filter)` on click. Remove `useRouter` if unused.

- [ ] **Step 6: Run** `npx vitest run lib/admin/adminDocumentNav.test.ts lib/admin/adminDocumentNav.source.test.ts` — expect pass. Also run any existing tests for files you touched if they exist (`rg -l` next to those files).

- [ ] **Step 7: Do not commit.**

---

### Task 3: Drop dead `next/link` fallbacks in admin chrome

**Files:**
- Modify: `components/admin/AdminShell.tsx` — sidebar items already have `shouldUseDocumentNavigation` then `<a>`; if the `else` `Link` branch is unreachable for `item.href` values that always start with `/`, delete the `else` and the `Link` import if unused
- Modify: `components/platform/PlatformShell.tsx` — `sitesHref` is always `/admin/platform/sites`; render only `<a href={sitesHref}>`. Wordmark may be absolute `https` via `platformApexUrl`; keep `<a href={wordmarkHref}>` for both relative and http(s). Remove `next/link` import
- Modify: `components/platform/AccountMenu.tsx` — `MenuLink` in-app branch is already `<a>`; if `Link` remains only for the false branch of `shouldUseDocumentNavigation`, delete that branch and the `Link` import

**Interfaces:**
- Consumes: `shouldUseDocumentNavigation` still used for wordmark http(s) vs path if needed
- Produces: these three files do not `import Link from "next/link"`

- [ ] **Step 1: Extend** `lib/admin/adminDocumentNav.source.test.ts` with:

```ts
const NO_NEXT_LINK_CHROME = [
  "components/admin/AdminShell.tsx",
  "components/platform/PlatformShell.tsx",
  "components/platform/AccountMenu.tsx",
];

describe("admin chrome does not import next/link", () => {
  it.each(NO_NEXT_LINK_CHROME)("%s does not import next/link", (rel) => {
    const src = readFileSync(resolve(ROOT, rel), "utf8");
    expect(src).not.toMatch(/from ["']next\/link["']/);
  });
});
```

Put `NO_NEXT_LINK_CHROME` in this test file (same `ROOT` helper). Do not duplicate the Task 2 list unless it is already there — append this describe only.

- [ ] **Step 2: Run** `npx vitest run lib/admin/adminDocumentNav.source.test.ts` — expect fail on chrome files if they still import `next/link`.

- [ ] **Step 3: Remove unreachable `Link` branches and unused imports.** Wordmark that can be `https://…` stays as `<a href={wordmarkHref}>` (native). Do not wrap http(s) wordmarks in `next/link`.

`ChromeLink` in AdminShell can always be:

```tsx
function ChromeLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}
```

`MenuLink` in AccountMenu can always be native `<a href={href} role="menuitem" className={className} onClick={onNavigate}>` (do not `preventDefault`).

- [ ] **Step 4: Run** `npx vitest run lib/admin/adminDocumentNav.test.ts lib/admin/adminDocumentNav.source.test.ts lib/admin/adminChromeNav.test.ts` — expect pass.

- [ ] **Step 5: Do not commit.**
