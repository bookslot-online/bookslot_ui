# Account language picker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Guest/account language combobox fully opaque, list native names at full contrast, and show country flags for eight picker locales.

**Architecture:** Extend `PLATFORM_PICKER_LOCALES` plus native-name and flag maps in `detectPreferredLocale.ts`. `AccountMenu` reads those maps for the trigger and listbox. Opaque fills use hex `var(--background)` so Login/Register no longer show through the list.

**Tech Stack:** Next.js 16, React 19, Tailwind v4, existing `AccountMenu` portal, vitest.

## Global Constraints

- Work in `/Users/s4mdeveloper/git/bookslot_ui` in the current checkout (dirty `main`; do not create a worktree).
- Picker locales in this exact order: `uk`, `en`, `cs`, `de`, `fr`, `es`, `pl`, `pt-BR`.
- Native names: `uk` Українська, `en` English, `cs` Čeština, `de` Deutsch, `fr` Français, `es` Español, `pl` Polski, `pt-BR` Português (Brasil).
- Flags (emoji): `uk` 🇺🇦, `en` 🇬🇧, `cs` 🇨🇿, `de` 🇩🇪, `fr` 🇫🇷, `es` 🇪🇸, `pl` 🇵🇱, `pt-BR` 🇧🇷.
- Language trigger and dropdown background must be opaque (`var(--background)`). No alpha `color-mix` fill and no `backdrop-filter` on the list.
- Inactive language rows use `text-foreground`, not `text-muted-foreground`.
- Do not add `es`/`pl`/`pt-BR` translation catalogs. Do not change `SalonProfileCluster`. Do not add `ru` to the picker.
- Commit only the files named in the task. The working tree is dirty with unrelated work — never `git add -A` or `git add .`.
- TDD for locale maps and detection. Commit per task.

---

### Task 1: Picker locales, names, flags, detection tests

**Files:**
- Modify: `lib/i18n/detectPreferredLocale.ts`
- Modify: `lib/i18n/detectPreferredLocale.test.ts`

**Interfaces:**
- Consumes: existing `parseAppLocale` / `AppLocale`
- Produces:
  - `PLATFORM_PICKER_LOCALES = ["uk", "en", "cs", "de", "fr", "es", "pl", "pt-BR"] as const`
  - `PLATFORM_LOCALE_NATIVE_NAMES: Record<PlatformPickerLocale, string>`
  - `PLATFORM_LOCALE_FLAGS: Record<PlatformPickerLocale, string>`
  - `platformPickerOptions(): { id: PlatformPickerLocale; name: string; flag: string }[]`

- [ ] **Step 1: Write the failing tests**

Replace the picker catalog test and the first-visit cases that treated `pl`/`es` as unknown. Add flag/name coverage and `pt-BR` parsing. Keep cookie-wins and region-tag tests.

In `lib/i18n/detectPreferredLocale.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { normalizeAppLocale } from "./locales";
import {
  PLATFORM_PICKER_LOCALES,
  PLATFORM_LOCALE_NATIVE_NAMES,
  PLATFORM_LOCALE_FLAGS,
  detectPreferredLocale,
  parsePlatformPickerUiLocale,
  persistAuthPickerLocale,
  platformPickerOptions,
} from "./detectPreferredLocale";

describe("PLATFORM_PICKER_LOCALES", () => {
  it("lists eight locales with native names and flags", () => {
    expect(PLATFORM_PICKER_LOCALES).toEqual([
      "uk",
      "en",
      "cs",
      "de",
      "fr",
      "es",
      "pl",
      "pt-BR",
    ]);
    expect(PLATFORM_LOCALE_NATIVE_NAMES).toEqual({
      uk: "Українська",
      en: "English",
      cs: "Čeština",
      de: "Deutsch",
      fr: "Français",
      es: "Español",
      pl: "Polski",
      "pt-BR": "Português (Brasil)",
    });
    expect(PLATFORM_LOCALE_FLAGS).toEqual({
      uk: "🇺🇦",
      en: "🇬🇧",
      cs: "🇨🇿",
      de: "🇩🇪",
      fr: "🇫🇷",
      es: "🇪🇸",
      pl: "🇵🇱",
      "pt-BR": "🇧🇷",
    });
  });

  it("builds picker options in catalog order", () => {
    expect(platformPickerOptions()).toEqual(
      PLATFORM_PICKER_LOCALES.map((id) => ({
        id,
        name: PLATFORM_LOCALE_NATIVE_NAMES[id],
        flag: PLATFORM_LOCALE_FLAGS[id],
      })),
    );
  });
});

describe("detectPreferredLocale", () => {
  it("lets the cookie win over Accept-Language", () => {
    expect(detectPreferredLocale("uk-UA,uk;q=0.9", "en")).toBe("en");
    expect(detectPreferredLocale("en-US,en;q=0.9", "cs")).toBe("cs");
  });

  it("lets the cookie win over a 2-letter userLocale", () => {
    expect(detectPreferredLocale("en", "uk", "cs")).toBe("uk");
    expect(detectPreferredLocale("fr", "en", "de")).toBe("en");
  });

  it("applies filtered picker userLocale when there is no cookie", () => {
    expect(detectPreferredLocale("en", undefined, "cs")).toBe("cs");
    expect(detectPreferredLocale("fr", "", "de")).toBe("de");
    expect(detectPreferredLocale("en", undefined, "pl")).toBe("pl");
    expect(detectPreferredLocale("en", undefined, "pt-BR")).toBe("pt-BR");
  });

  it("ignores blank userLocale so the cookie still wins", () => {
    expect(detectPreferredLocale("fr", "en", "")).toBe("en");
    expect(detectPreferredLocale("fr", "en", undefined)).toBe("en");
  });

  it("does not treat region tags as an account UI locale override", () => {
    expect(detectPreferredLocale("en", "cs", "uk-UA")).toBe("cs");
    expect(detectPreferredLocale("de-DE,de;q=0.9", "fr", "en-US")).toBe("fr");
    expect(detectPreferredLocale("cs-CZ,cs;q=0.9", undefined, "uk-UA")).toBe("cs");
    expect(detectPreferredLocale("en-US,en;q=0.9", null, "en-US")).toBe("en");
  });

  it("maps first-visit Accept-Language to picker locales", () => {
    expect(detectPreferredLocale("uk-UA,uk;q=0.9", undefined)).toBe("uk");
    expect(detectPreferredLocale("en-GB,en;q=0.8", null)).toBe("en");
    expect(detectPreferredLocale("cs-CZ,cs;q=0.9,en;q=0.8", null)).toBe("cs");
    expect(detectPreferredLocale("de-DE,de;q=0.9", null)).toBe("de");
    expect(detectPreferredLocale("fr-FR,fr;q=0.9", null)).toBe("fr");
    expect(detectPreferredLocale("es-ES,es;q=0.9", null)).toBe("es");
    expect(detectPreferredLocale("pl-PL,pl;q=0.9", null)).toBe("pl");
    expect(detectPreferredLocale("pt-BR,pt;q=0.9", null)).toBe("pt-BR");
    expect(detectPreferredLocale("pt-PT,pt;q=0.9", null)).toBe("pt-BR");
  });

  it("picks the highest-q picker locale from Accept-Language", () => {
    expect(detectPreferredLocale("ru-RU,ru;q=0.9,cs;q=0.8,en;q=0.7", null)).toBe("cs");
    expect(detectPreferredLocale("pl-PL,pl;q=0.9,cs;q=0.8,en;q=0.7", null)).toBe("pl");
  });

  it("defaults unknown first visits to uk", () => {
    expect(detectPreferredLocale("ru-RU,ru;q=0.9", null)).toBe("uk");
    expect(detectPreferredLocale(undefined, undefined)).toBe("uk");
    expect(detectPreferredLocale("", "")).toBe("uk");
    expect(detectPreferredLocale("xx-YY", "not-a-locale")).toBe("uk");
  });
});

describe("parsePlatformPickerUiLocale", () => {
  it("accepts only exact picker UI ids", () => {
    expect(parsePlatformPickerUiLocale("uk")).toBe("uk");
    expect(parsePlatformPickerUiLocale("es")).toBe("es");
    expect(parsePlatformPickerUiLocale("pl")).toBe("pl");
    expect(parsePlatformPickerUiLocale("pt-BR")).toBe("pt-BR");
    expect(parsePlatformPickerUiLocale("pt")).toBeNull();
    expect(parsePlatformPickerUiLocale("uk-UA")).toBeNull();
    expect(parsePlatformPickerUiLocale("en-US")).toBeNull();
    expect(parsePlatformPickerUiLocale("ru")).toBeNull();
    expect(parsePlatformPickerUiLocale("")).toBeNull();
  });
});

describe("persistAuthPickerLocale", () => {
  it("leaves an existing picker cookie in place", () => {
    const persisted: string[] = [];
    persistAuthPickerLocale("uk", (locale) => persisted.push(locale), "cs");
    persistAuthPickerLocale("uk-UA", (locale) => persisted.push(locale), "de");
    persistAuthPickerLocale("fr", (locale) => persisted.push(locale), "en");
    expect(persisted).toEqual([]);
  });

  it("does not persist region profile tags when the cookie is empty", () => {
    const persisted: string[] = [];
    persistAuthPickerLocale("uk-UA", (locale) => persisted.push(locale), null);
    persistAuthPickerLocale("en-US", (locale) => persisted.push(locale), "");
    expect(persisted).toEqual([]);
  });

  it("persists a picker JWT/profile locale when there is no cookie", () => {
    const persisted: string[] = [];
    persistAuthPickerLocale("fr", (locale) => persisted.push(locale), null);
    persistAuthPickerLocale("pl", (locale) => persisted.push(locale), undefined);
    persistAuthPickerLocale("pt-BR", (locale) => persisted.push(locale), "");
    expect(persisted).toEqual(["fr", "pl", "pt-BR"]);
  });
});

describe("normalizeAppLocale", () => {
  it("defaults missing and unknown values to uk", () => {
    expect(normalizeAppLocale(undefined)).toBe("uk");
    expect(normalizeAppLocale(null)).toBe("uk");
    expect(normalizeAppLocale("xx")).toBe("uk");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/i18n/detectPreferredLocale.test.ts`

Expected: FAIL — `PLATFORM_LOCALE_FLAGS` / `platformPickerOptions` not exported, picker list still five locales, `pl`/`es` first-visit cases still expect `uk`.

- [ ] **Step 3: Write minimal implementation**

Update `lib/i18n/detectPreferredLocale.ts` (keep `detectPreferredLocale` / `parsePlatformPickerUiLocale` / `persistAuthPickerLocale` logic; they follow the arrays):

```ts
import { parseAppLocale, type AppLocale } from "./locales";

export const PLATFORM_PICKER_LOCALES = ["uk", "en", "cs", "de", "fr", "es", "pl", "pt-BR"] as const;
export type PlatformPickerLocale = (typeof PLATFORM_PICKER_LOCALES)[number];

export const PLATFORM_LOCALE_NATIVE_NAMES: Record<PlatformPickerLocale, string> = {
  uk: "Українська",
  en: "English",
  cs: "Čeština",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  pl: "Polski",
  "pt-BR": "Português (Brasil)",
};

export const PLATFORM_LOCALE_FLAGS: Record<PlatformPickerLocale, string> = {
  uk: "🇺🇦",
  en: "🇬🇧",
  cs: "🇨🇿",
  de: "🇩🇪",
  fr: "🇫🇷",
  es: "🇪🇸",
  pl: "🇵🇱",
  "pt-BR": "🇧🇷",
};

export function platformPickerOptions(): {
  id: PlatformPickerLocale;
  name: string;
  flag: string;
}[] {
  return PLATFORM_PICKER_LOCALES.map((id) => ({
    id,
    name: PLATFORM_LOCALE_NATIVE_NAMES[id],
    flag: PLATFORM_LOCALE_FLAGS[id],
  }));
}
```

Leave the rest of the file (helpers + `detectPreferredLocale` + `persistAuthPickerLocale`) unchanged.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/i18n/detectPreferredLocale.test.ts`

Expected: PASS.

Then: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run`

Expected: PASS (other locale tests that still hard-code five landing catalogs are unchanged; picker expansion does not require new copy files).

- [ ] **Step 5: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_ui
git add lib/i18n/detectPreferredLocale.ts lib/i18n/detectPreferredLocale.test.ts
git commit -m "$(cat <<'EOF'
feat: expand language picker locales with native names and flags

EOF
)"
```

---

### Task 2: Opaque language combobox with flags in AccountMenu

**Files:**
- Modify: `components/platform/AccountMenu.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `platformPickerOptions()`, `PLATFORM_LOCALE_NATIVE_NAMES`, `PLATFORM_LOCALE_FLAGS` from Task 1
- Produces: opaque `.account-lang-list` dropdown; trigger and rows show `flag` + `name`

- [ ] **Step 1: Add opaque list CSS**

In `app/globals.css`, immediately after `.dark .glass-panel-strong { ... }`, add:

```css
.account-lang-list {
  background: var(--background);
  color: var(--foreground);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: 0 10px 28px rgba(31, 24, 20, 0.16);
}

.dark .account-lang-list {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}
```

- [ ] **Step 2: Wire flags and opaque fills in AccountMenu**

In `components/platform/AccountMenu.tsx`:

1. Import `platformPickerOptions` and `PLATFORM_LOCALE_FLAGS` alongside existing locale imports. Keep `PLATFORM_LOCALE_NATIVE_NAMES` and `PLATFORM_PICKER_LOCALES`.
2. Replace the language trigger classes so closed state is `border-[var(--surface-border)] bg-[var(--background)]` and open state is `border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,var(--background))]` (the mix uses opaque `--background`, not `transparent`).
3. In the trigger, before the name span, render `<span className="shrink-0 text-base leading-none" aria-hidden>{PLATFORM_LOCALE_FLAGS[currentLocale]}</span>`. Keep the Globe icon or drop it if the flag makes the control cramped — **drop the Globe icon** so flag + name + chevron fit.
4. On the listbox `ul`, replace `bg-[var(--surface-strong)]` with class `account-lang-list` (keep `absolute left-0 right-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[var(--surface-border)] py-1`).
5. Map `platformPickerOptions()` instead of `PLATFORM_PICKER_LOCALES.map`. Each row: flag (`aria-hidden`) + name + check. Button classes: `flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium outline-none text-foreground hover:bg-[color-mix(in_srgb,var(--foreground)_6%,var(--background))]`. Do not use `text-muted-foreground` on inactive rows.

Trigger inner structure:

```tsx
<button
  type="button"
  className={`flex h-10 w-full items-center gap-2 rounded-full border px-2.5 text-left outline-none transition ${
    langOpen
      ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,var(--background))]"
      : "border-[var(--surface-border)] bg-[var(--background)]"
  }`}
  aria-label={copy.language}
  aria-haspopup="listbox"
  aria-expanded={langOpen}
  onClick={() => setLangOpen((v) => !v)}
>
  <span className="shrink-0 text-base leading-none" aria-hidden>
    {PLATFORM_LOCALE_FLAGS[currentLocale]}
  </span>
  <span className="min-w-0 flex-1 truncate text-xs font-medium">
    {PLATFORM_LOCALE_NATIVE_NAMES[currentLocale]}
  </span>
  <ChevronDown
    className={`size-3.5 shrink-0 text-muted-foreground transition-transform ${langOpen ? "rotate-180" : ""}`}
    strokeWidth={2}
    aria-hidden
  />
</button>
```

List:

```tsx
{langOpen ? (
  <ul
    className="account-lang-list absolute left-0 right-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[var(--surface-border)] py-1"
    role="listbox"
    aria-label={copy.language}
  >
    {platformPickerOptions().map((opt) => {
      const active = opt.id === currentLocale;
      return (
        <li key={opt.id} role="option" aria-selected={active}>
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-foreground outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,var(--background))]"
            onClick={() => chooseLocale(opt.id)}
          >
            <span className="shrink-0 text-base leading-none" aria-hidden>
              {opt.flag}
            </span>
            <span className="min-w-0 flex-1 truncate">{opt.name}</span>
            {active ? (
              <Check className="size-3.5 shrink-0 text-[var(--accent)]" strokeWidth={2.25} aria-hidden />
            ) : null}
          </button>
        </li>
      );
    })}
  </ul>
) : null}
```

Remove unused `Globe` import if nothing else in the file uses it.

- [ ] **Step 3: Typecheck / unit tests**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/i18n/detectPreferredLocale.test.ts`

Expected: PASS.

There is no React Testing Library. Do not add a component test harness. Typecheck the menu with:

`cd /Users/s4mdeveloper/git/bookslot_ui && npx tsc --noEmit --pretty false`

Expected: no errors in `AccountMenu.tsx` / `detectPreferredLocale.ts`. If the project already has unrelated `tsc` errors, report them as DONE_WITH_CONCERNS and still commit this task’s files if they are not the source.

- [ ] **Step 4: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_ui
git add components/platform/AccountMenu.tsx app/globals.css
git commit -m "$(cat <<'EOF'
fix: opaque account language menu with country flags

EOF
)"
```

Do not commit other dirty files.

---
