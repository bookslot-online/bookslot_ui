# Admin Hard Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One click on admin chrome (sidebar + account menu) must load the destination page immediately — URL and UI together.

**Architecture:** Next.js 16 `cacheComponents` + `partialPrefetching` + `<Link>` in production (`next start`) updates `history` then freezes the previous client tree. `usePathname()` stays on the old route until a second native click. Same-origin chrome links must be plain `<a href>` so the browser does a full document navigation. Do not use `next/link` for admin/platform chrome or account-menu in-app routes.

**Tech Stack:** Next.js 16.4.6 App Router, React 19, Vitest.

## Global Constraints

- Do not commit unless the user explicitly asked (they did not).
- Do not disable `cacheComponents` for the whole app in this task.
- External `http(s)` URLs stay as normal `<a target=_blank>` where they already are.
- TDD: failing test first for `shouldUseDocumentNavigation`.
- Work in `/Users/s4mdeveloper/git/bookslot_ui`.

---

### Task 1: Document navigation for admin chrome links

**Files:**
- Create: `lib/admin/adminDocumentNav.ts`
- Modify: `lib/admin/adminChromeNav.test.ts` (add describe for document nav)
- Modify: `components/admin/AdminShell.tsx` (sidebar `Link` → `<a>`)
- Modify: `components/platform/PlatformShell.tsx` (nav `Link` → `<a>`)
- Modify: `components/platform/AccountMenu.tsx` (`MenuLink` → `<a href>`, not `next/link`)
- Modify: `components/admin/AdminShell.tsx` `ChromeLink` internal branch: use `<a href>` not `next/link`

**Interfaces:**
- Produces: `shouldUseDocumentNavigation(href: string): boolean` — true for same-origin paths starting with `/` and not `//`.
- Produces: chrome/account in-app destinations render `<a href={href}>` with no `next/link`.

- [ ] **Step 1: Write the failing test**

```ts
import { shouldUseDocumentNavigation } from "./adminDocumentNav";

describe("shouldUseDocumentNavigation", () => {
  it("uses the document for in-app admin paths", () => {
    expect(shouldUseDocumentNavigation("/admin/opening-hours")).toBe(true);
    expect(shouldUseDocumentNavigation("/onboarding")).toBe(true);
  });

  it("leaves absolute http(s) URLs to the existing external-anchor path", () => {
    expect(shouldUseDocumentNavigation("https://www.bookslot.online")).toBe(false);
    expect(shouldUseDocumentNavigation("//cdn.example")).toBe(false);
  });
});
```

- [ ] **Step 2: Run** `npx vitest run lib/admin/adminChromeNav.test.ts lib/admin/adminDocumentNav.test.ts` — expect fail on missing module (put the new tests in `lib/admin/adminDocumentNav.test.ts`).

- [ ] **Step 3: Implement** `shouldUseDocumentNavigation` and replace in-app `next/link` in AdminShell, PlatformShell, AccountMenu `MenuLink` with `<a href={href}>`. Keep the same classNames and `data-active`. Account menu: close the panel with `onClick` after navigation has started is OK because native `<a>` does not need the node to stay mounted for Next.js; still prefer closing via pathname effect only, or `onClick` that does not `preventDefault`.

- [ ] **Step 4: Run vitest** for the new tests — expect pass.

- [ ] **Step 5: Do not commit.**
