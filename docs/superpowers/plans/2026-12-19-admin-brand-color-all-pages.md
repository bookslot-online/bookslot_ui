# Admin Brand Color On All Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A saved (or last-painted) salon brand color must tint every admin page, not only Studio Profile (`/admin/settings/site`).

**Architecture:** Hard document navigation remounts `AdminShell`. SSR cannot read `sessionStorage`, so the shell currently inlines the Bookslot champagne default on `.salon-brand-themed`. Those inline `--salon-accent-*` vars shadow the html vars applied by `THEME_BOOTSTRAP_SCRIPT`, so every page except Studio Profile (which re-applies `salonThemeStyle` from its own workspace state) looks default. Fix at the source: never persist or inline the implicit champagne default over a real salon snapshot; let html bootstrap vars inherit until workspace/persist colors exist.

**Tech Stack:** Next.js App Router, React 19, Vitest, CSS custom properties in `app/globals.css`.

## Global Constraints

- Do not commit unless the user explicitly asked (they did not).
- Do not change storefront theming behavior except via the shared `salonAccent` helpers.
- TDD: failing tests first in `lib/theme/salonAccent.test.ts`.
- Work in `/Users/s4mdeveloper/git/bookslot_ui`.
- Do not disable `cacheComponents` or revert admin hard navigation (`<a href>` chrome).

---

### Task 1: Stop default champagne from shadowing salon brand vars

**Files:**
- Modify: `lib/theme/salonAccent.ts`
- Modify: `lib/theme/salonAccent.test.ts`
- Modify: `components/admin/AdminShell.tsx`

**Interfaces:**
- Produces: `salonBrandSourceHasCustom(source?: SalonBrandColorSource | null): boolean` — true when any of `accentColorHex`, `accentColorHexLight`, `accentColorHexDark` is a non-empty string (including explicit `#c9a27a` from the API or color picker).
- Produces: `isImplicitSalonBrandDefault(colors: SalonBrandColors): boolean` — true when pruned colors are only `accentColorHex: "#c9a27a"` with no light/dark overrides.
- Produces: `persistSalonBrandFromWorkspace` no-ops when the source has no accent fields (keeps the last painted snapshot). Do **not** make `publishSalonBrandThemeVars` refuse champagne globally — an admin who picks champagne after emerald must still persist champagne.
- Produces: `AdminShell` does not inline `salonThemeStyle` and does not call `publishSalonBrandThemeVars` when `isImplicitSalonBrandDefault(brandColors)` and `liveBrandColors` is null. That leaves `THEME_BOOTSTRAP_SCRIPT` html vars visible instead of shadowing them with champagne. When `liveBrandColors` is set or workspace/persist colors are not implicit default, apply style and publish as today.

- [ ] **Step 1: Write the failing tests** in `lib/theme/salonAccent.test.ts` (add to existing file; reuse the sessionStorage map helper already in `resolveCachedSalonBrandColors`):

```ts
describe("implicit default must not clobber a painted salon", () => {
  function mockSessionStorage() {
    const data = new Map<string, string>();
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => {
          data.set(key, value);
        },
        removeItem: (key: string) => {
          data.delete(key);
        },
      },
    });
  }

  it("persistSalonBrandFromWorkspace skips sources with no accent fields", () => {
    mockSessionStorage();
    const root = { style: { setProperty() {} } } as unknown as HTMLElement;
    publishSalonBrandThemeVars({ accentColorHex: "#2a7564" }, root);
    persistSalonBrandFromWorkspace({});
    expect(peekPersistedSalonBrandColors()?.accentColorHex).toBe("#2a7564");
  });

  it("still persists an explicit champagne save from the workspace DTO", () => {
    mockSessionStorage();
    const root = { style: { setProperty() {} } } as unknown as HTMLElement;
    publishSalonBrandThemeVars({ accentColorHex: "#2a7564" }, root);
    persistSalonBrandFromWorkspace({ accentColorHex: "#c9a27a" });
    expect(peekPersistedSalonBrandColors()?.accentColorHex).toBe("#c9a27a");
  });

  it("isImplicitSalonBrandDefault is true only for pruned champagne with no overrides", () => {
    expect(isImplicitSalonBrandDefault({ accentColorHex: "#c9a27a" })).toBe(true);
    expect(isImplicitSalonBrandDefault({ accentColorHex: "#2a7564" })).toBe(false);
    expect(isImplicitSalonBrandDefault({ accentColorHex: "#c9a27a", accentColorHexLight: "#9a3040" })).toBe(false);
  });
});
```

Import `persistSalonBrandFromWorkspace` and `isImplicitSalonBrandDefault` from `./salonAccent`.

- [ ] **Step 2: Run** `npx vitest run lib/theme/salonAccent.test.ts` — expect the new tests to fail (default publish currently overwrites persist).

- [ ] **Step 3: Implement helpers and guards in** `lib/theme/salonAccent.ts`:

```ts
export function salonBrandSourceHasCustom(source?: SalonBrandColorSource | null): boolean {
  return Boolean(source?.accentColorHex || source?.accentColorHexLight || source?.accentColorHexDark);
}

export function isImplicitSalonBrandDefault(colors: SalonBrandColors): boolean {
  const pruned = pruneSalonBrandColors(colors);
  return (
    pruned.accentColorHex === "#c9a27a" &&
    !pruned.accentColorHexLight &&
    !pruned.accentColorHexDark
  );
}
```

Update `resolveCachedSalonBrandColors` to use `salonBrandSourceHasCustom(source)`.

Update `persistSalonBrandFromWorkspace`:

```ts
export function persistSalonBrandFromWorkspace(source: SalonBrandColorSource) {
  if (!salonBrandSourceHasCustom(source)) return;
  persistSalonBrandSnapshot(workspaceBrandColors(source));
}
```

Do not change `publishSalonBrandThemeVars` to ignore champagne — explicit picker/API champagne must still write html + sessionStorage.

- [ ] **Step 4: AdminShell** — import `isImplicitSalonBrandDefault`. Compute `const paintBrand = liveBrandColors != null || !isImplicitSalonBrandDefault(brandColors)`. On the root `div.admin-app.salon-brand-themed`:

```tsx
style={paintBrand ? salonThemeStyle(brandColors) : undefined}
```

In the existing publish effect:

```tsx
useEffect(() => {
  if (platformRoute) {
    clearSalonBrandThemeVars(document.documentElement);
    return;
  }
  if (liveBrandColors == null && isImplicitSalonBrandDefault(brandColors)) return;
  publishSalonBrandThemeVars(brandColors);
}, [brandColors, liveBrandColors, platformRoute]);
```

Do not revert hard-nav `<a href>` links.

- [ ] **Step 5: Run** `npx vitest run lib/theme/salonAccent.test.ts` — expect pass.

- [ ] **Step 6: Do not commit.**
