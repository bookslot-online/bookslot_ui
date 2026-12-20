# Admin Locale Hydration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Admin (and all other) client pages SSR and hydrate with the same UI locale so headings no longer mismatch (`Профіль студії` vs `Profil studia`).

**Architecture:** Detected locale must wrap `{children}` as `Providers initialLocale={…}` on the server. Today `LocaleProvider` defaults to `"uk"` and a sibling `RootLocaleSync` → `ApplyDetectedLocale` mutates locale in `useLayoutEffect` after the admin layout hydrates, so nested pages hydrate against Czech while their HTML is Ukrainian. Replace that sibling sync with an async wrapper (`LocalizedApp`) that calls `readRequestAppLocale()` and passes the result into `Providers`. Keep `cookies()`/`headers()` out of `app/layout.tsx` itself so `/_not-found` can still prerender.

**Tech Stack:** Next.js 16.4.6 App Router, React 19.3 client components, Vitest source-contract tests, `detectPreferredLocale` / `readRequestAppLocale`.

## Global Constraints

- Do not call `cookies()`, `headers()`, or `readRequestAppLocale` inside `app/layout.tsx` (source-level; blocks `/_not-found` prerender).
- Root layout stays a sync Server Component; it must wrap `{children}` with `<LocalizedApp>`.
- Same detection as today: `readRequestAppLocale()` → `detectPreferredLocale(Accept-Language, app_locale cookie, JWT locale)`.
- Do not “fix” hydration by `suppressHydrationWarning` on headings, `useHydrated()` gating of titles, or `typeof window` locale branches during render.
- Do not wrap `{children}` in a Suspense fallback that renders the same tree with `initialLocale="uk"` while the resolved tree uses the real locale.
- Do not apply detected locale via `useLayoutEffect` (selective hydration: layout effects run before nested pages hydrate).
- Do not read `document.cookie` during `LocaleProvider` render.
- TDD: failing source-contract tests first; implementers commit; work from this worktree.
- Model for subagents: `cursor-grok-4.6-medium` only.

---

### Task 1: Source-contract tests for SSR locale wrapping

**Files:**
- Modify: `lib/a11y/contrast.test.ts` (the existing “does not read cookies or headers in the root layout” example)
- Create: `components/layout/LocalizedApp.test.ts`
- Create: `components/layout/LocalizedApp.tsx` (stub only if tests import the module; prefer source-read tests like `contrast.test.ts` so the file can be created in Task 2)
- Test: `components/layout/LocalizedApp.test.ts`
- Test: `lib/a11y/contrast.test.ts`

**Interfaces:**
- Consumes: existing `readFileSync` / `join(root)` pattern in `lib/a11y/contrast.test.ts` (`root = join(__dirname, "../..")`).
- Produces: tests that require `components/layout/LocalizedApp.tsx` to be an async Server Component calling `readRequestAppLocale` and rendering `<Providers initialLocale={initialLocale}>{children}</Providers>`; `app/layout.tsx` must contain `<LocalizedApp>` wrapping `{children}` and must not contain `RootLocaleSync`; `ApplyDetectedLocale.tsx` must not exist (or, if it still exists in this task, tests in Task 2 delete it — Task 1 only asserts layout + LocalizedApp contracts).

- [ ] **Step 1: Write the failing tests**

Replace the layout assertion in `lib/a11y/contrast.test.ts` (the example named `does not read cookies or headers in the root layout (blocks /_not-found prerender)`) with:

```ts
  it("does not read cookies or headers in the root layout (blocks /_not-found prerender)", () => {
    const src = readFileSync(join(root, "app/layout.tsx"), "utf8");
    expect(src).not.toMatch(/readRequestAppLocale/);
    expect(src).not.toMatch(/cookies\(|headers\(/);
    expect(src).toMatch(/<LocalizedApp>/);
    expect(src).not.toMatch(/RootLocaleSync/);
  });
```

Create `components/layout/LocalizedApp.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

describe("LocalizedApp SSR locale", () => {
  it("passes readRequestAppLocale into Providers before children render", () => {
    const src = readFileSync(join(root, "components/layout/LocalizedApp.tsx"), "utf8");
    expect(src).toMatch(/export async function LocalizedApp/);
    expect(src).toMatch(/const initialLocale = await readRequestAppLocale\(\)/);
    expect(src).toMatch(/<Providers initialLocale=\{initialLocale\}>/);
    expect(src).toMatch(/\{children\}/);
    expect(src).not.toMatch(/useLayoutEffect/);
    expect(src).not.toMatch(/ApplyDetectedLocale/);
  });

  it("does not mutate locale from a layout-effect sibling", () => {
    const applyPath = join(root, "components/layout/ApplyDetectedLocale.tsx");
    let exists = true;
    try {
      readFileSync(applyPath);
    } catch {
      exists = false;
    }
    expect(exists).toBe(false);
  });

  it("keeps LocaleProvider initial state on the server prop (no cookie read in render)", () => {
    const src = readFileSync(join(root, "components/providers/LocaleProvider.tsx"), "utf8");
    expect(src).toMatch(/useState<AppLocale>\(initialLocale\)/);
    expect(src).not.toMatch(/readLocaleCookie/);
    expect(src).not.toMatch(/useLayoutEffect/);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/a11y/contrast.test.ts components/layout/LocalizedApp.test.ts`

Expected: FAIL — layout still has `<RootLocaleSync />`; `LocalizedApp.tsx` missing (`ENOENT`); `ApplyDetectedLocale.tsx` still exists.

- [ ] **Step 3: Do not implement production code in this task**

Leave `app/layout.tsx`, `LocalizedApp.tsx`, and `ApplyDetectedLocale.tsx` unchanged. The red tests are the deliverable.

- [ ] **Step 4: Commit**

```bash
git add lib/a11y/contrast.test.ts components/layout/LocalizedApp.test.ts
git commit -m "$(cat <<'EOF'
test: require SSR locale wrapping for hydration-safe admin copy

EOF
)"
```

---

### Task 2: LocalizedApp wrapper and remove layout-effect locale sync

**Files:**
- Create: `components/layout/LocalizedApp.tsx`
- Modify: `app/layout.tsx`
- Modify: `components/layout/RootLocaleProviders.tsx` (keep `readRequestAppLocale`; delete `RootLocaleSync`)
- Delete: `components/layout/ApplyDetectedLocale.tsx`
- Test: `components/layout/LocalizedApp.test.ts` (already written)
- Test: `lib/a11y/contrast.test.ts` (already written)

**Interfaces:**
- Consumes: `readRequestAppLocale(): Promise<AppLocale>` from `components/layout/RootLocaleProviders.tsx`; `Providers({ children, initialLocale?: AppLocale })` from `components/providers.tsx`.
- Produces: `export async function LocalizedApp({ children }: { children: React.ReactNode })` returning `<Providers initialLocale={initialLocale}>{children}</Providers>`.

- [ ] **Step 1: Confirm Task 1 tests still fail**

Run: `npx vitest run lib/a11y/contrast.test.ts components/layout/LocalizedApp.test.ts`

Expected: FAIL as in Task 1.

- [ ] **Step 2: Create `components/layout/LocalizedApp.tsx`**

```tsx
import type { ReactNode } from "react";
import { readRequestAppLocale } from "@/components/layout/RootLocaleProviders";
import { Providers } from "@/components/providers";

/** Cookie / JWT / Accept-Language on the server so SSR copy matches hydration. */
export async function LocalizedApp({ children }: { children: ReactNode }) {
  const initialLocale = await readRequestAppLocale();
  return <Providers initialLocale={initialLocale}>{children}</Providers>;
}
```

- [ ] **Step 3: Update `app/layout.tsx`**

Replace the `RootLocaleSync` import with `LocalizedApp`. Replace the body providers block so it is exactly:

```tsx
        <LocalizedApp>
          {children}
        </LocalizedApp>
```

Remove the `Suspense` import if it is unused. Do not add `readRequestAppLocale` to this file. Keep existing font, metadata, extension-strip script, and theme bootstrap script.

Full resulting default export (preserve the rest of the file):

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${brandFont.variable} h-full`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon?v=png2" type="image/png" sizes="64x64" />
        <link rel="shortcut icon" href="/favicon.ico?v=bmp1" type="x-icon" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-icon?v=png2" type="image/png" sizes="180x180" />
      </head>
      <body className="min-h-full flex flex-col antialiased" suppressHydrationWarning>
        <Script
          id="bookslot-ext-attr-strip"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: EXTENSION_ATTR_STRIP_SCRIPT }}
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
        <LocalizedApp>{children}</LocalizedApp>
      </body>
    </html>
  );
}
```

Use the existing `type="image/x-icon"` on the shortcut icon (do not change to `type="x-icon"`). Keep current `link` tags as they already are in `app/layout.tsx`; only change the providers / locale-sync section and imports.

- [ ] **Step 4: Remove `RootLocaleSync` and `ApplyDetectedLocale`**

In `components/layout/RootLocaleProviders.tsx` delete the `ApplyDetectedLocale` import and the entire `RootLocaleSync` function. Keep `readRequestAppLocale` unchanged:

```tsx
import { cookies, headers } from "next/headers";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import type { AppLocale } from "@/lib/i18n/locales";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

/** Cookie / JWT / Accept-Language — same value must feed SSR and the client provider. */
export async function readRequestAppLocale(): Promise<AppLocale> {
  const jar = await cookies();
  const headerList = await headers();
  return detectPreferredLocale(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
}
```

Delete the file `components/layout/ApplyDetectedLocale.tsx`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run lib/a11y/contrast.test.ts components/layout/LocalizedApp.test.ts lib/i18n/detectPreferredLocale.test.ts lib/i18n/localeCookie.test.ts`

Expected: PASS.

Then: `npx vitest run`

Expected: all existing tests PASS.

Then: `npx tsc --noEmit` if the project uses it; otherwise rely on `npx vitest run` + `npm run lint`.

- [ ] **Step 6: Commit**

```bash
git add components/layout/LocalizedApp.tsx app/layout.tsx components/layout/RootLocaleProviders.tsx
git add -u components/layout/ApplyDetectedLocale.tsx
git commit -m "$(cat <<'EOF'
fix: SSR the detected locale so admin copy hydrates

EOF
)"
```
