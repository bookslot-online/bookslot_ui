# Phone setup guide Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Subagents MUST use superpowers:test-driven-development (failing test first).

**Goal:** After a salon is published, the first calendar visit opens a full-page aunt-proof guide to put Bookslot on the iPhone or Android Home Screen and turn on lock-screen notifications, with Later + the same guide from Account.

**Architecture:** Pure UI. `phoneSetup.ts` owns surfaces, skip storage, auto-open, and the view machine. `PhoneSetupWizard` renders one screen at a time with SVG callouts. `AdminShell` redirects `/admin/calendar` → `/admin/phone-setup` when the gate says so. No server changes.

**Tech Stack:** Next.js App Router (existing `app/admin/*/page.tsx` client pages), vitest, existing `webPush.ts` / `inAppBrowser.ts`, `glass-panel-strong` + `btn-primary` / `btn-ghost`.

**Spec:** `docs/superpowers/specs/2026-12-16-phone-setup-guide-design.md`

## Global Constraints

- UI repo only: `/Users/s4mdeveloper/git/bookslot_ui`. Do not change `bookslot_server`.
- Never claim iPhone lock-screen alerts work from a Safari **tab** — only after the Home Screen icon.
- No jargon in UI copy (no PWA, Web Push, VAPID).
- Copy only from `phoneSetupStrings(locale)` — never hardcode Ukrainian or English in JSX.
- Visual: `glass-panel-strong`, `rounded-[1.75rem]`, `btn-primary`, `btn-ghost`, `btn-secondary`, `min-h-11`, `focus-ring`, accent `var(--accent)` only. No tooltips, no new modal system.
- Skip is per-device `localStorage` key `bookslot.phoneSetup.skipped` (`"1"`). Not `sessionStorage`. Not the server.
- Auto-open only `/admin/calendar` when workspace fetch has completed and `published === true`, not skipped, not `setupComplete`.
- `?from=account` always shows the wizard; exit path is `/admin/account` when that query is present, else `/admin/calendar`.
- Locales: every `APP_LOCALES` key (`uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`) is a real translation, not a copy of `uk`. Latin locales must not contain Cyrillic.
- Reuse `isIosDevice`, `isIosSafariBrowser`, `isDuckDuckGoUserAgent`, `isStandaloneDisplay` from `lib/bookslot/webPush.ts`. Reuse `ensureAdminPushSubscription` and `shouldTreatPushAsEnabled`.
- Hide `PushEnableStrip` on `/admin/phone-setup`.
- TDD: failing test first. Commit only files listed in the task. Never `git add -A`. Do not stage unrelated dirty files (`app/icon.tsx`, salon tab, deploy docs, etc.).
- Work on branch `feat/phone-setup-guide`.

---

## File map

| File | Role |
|---|---|
| `lib/bookslot/inAppBrowser.ts` | Detect Telegram in-app |
| `lib/bookslot/phoneSetup.ts` | Surfaces, steps, skip, gate, view machine, allow-kind |
| `lib/i18n/phone-setup-strings.ts` | All locale copy |
| `components/admin/phoneSetup/PhoneSetupArt.tsx` | SVG callouts |
| `components/admin/phoneSetup/PhoneSetupWizard.tsx` | Full-page wizard |
| `app/admin/phone-setup/page.tsx` | Route |
| `components/admin/AdminShell.tsx` | Calendar redirect; hide strip |
| `app/admin/account/page.tsx` | Re-open card |
| `components/admin/PushEnableStrip.tsx` | Show-steps link |
| tests next to the modules; register catalog in `lib/i18n/catalog-locale-integrity.test.ts` |

---

### Task 1: phoneSetup logic + Telegram in-app

**Files:**
- Modify: `lib/bookslot/inAppBrowser.ts`
- Modify: `lib/bookslot/inAppBrowser.test.ts`
- Create: `lib/bookslot/phoneSetup.ts`
- Create: `lib/bookslot/phoneSetup.test.ts`

**Interfaces:**
- Consumes: `isInAppBrowser`; `isIosDevice`, `isIosSafariBrowser`, `isDuckDuckGoUserAgent` from `webPush.ts`
- Produces: `PHONE_SETUP_SKIPPED_KEY`, `phoneSetupSurface`, `defaultPhoneSetupPlatform`, `phoneSetupNeedsWrongBrowserGate`, `phoneSetupInstallSteps`, `readPhoneSetupSkipped`, `writePhoneSetupSkipped`, `isPhoneSetupComplete`, `isPhoneSetupPath`, `phoneSetupFromAccount`, `phoneSetupExitPath`, `shouldAutoOpenPhoneSetup`, `phoneSetupAllowKind`, `initialPhoneSetupView`, types below

- [ ] **Step 1: Write the failing tests**

`lib/bookslot/inAppBrowser.test.ts` — add:

```ts
  it("detects Telegram in-app UAs", () => {
    expect(isInAppBrowser("Mozilla/5.0 (iPhone) Telegram/10.0")).toBe(true);
    expect(isInAppBrowser("Mozilla/5.0 TelegramBot")).toBe(true);
  });
```

`lib/bookslot/phoneSetup.test.ts` — full file:

```ts
import { afterEach, describe, expect, it } from "vitest";
import {
  PHONE_SETUP_SKIPPED_KEY,
  defaultPhoneSetupPlatform,
  initialPhoneSetupView,
  isPhoneSetupComplete,
  isPhoneSetupPath,
  phoneSetupAllowKind,
  phoneSetupExitPath,
  phoneSetupFromAccount,
  phoneSetupInstallSteps,
  phoneSetupNeedsWrongBrowserGate,
  phoneSetupSurface,
  readPhoneSetupSkipped,
  shouldAutoOpenPhoneSetup,
  writePhoneSetupSkipped,
} from "./phoneSetup";

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1";
const IPHONE_INSTAGRAM =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0";
const IPHONE_TELEGRAM = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) AppleWebKit/605.1.15 Telegram/11.0";
const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const ANDROID_SAMSUNG =
  "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/120.0.0.0 Mobile Safari/537.36";
const ANDROID_WV =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";

function memoryStorage(initial: Record<string, string> = {}) {
  const store = { ...initial };
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
  };
}

describe("phoneSetupSurface", () => {
  it("classifies iPhone Safari tab, Chrome, in-app, and standalone", () => {
    expect(phoneSetupSurface({ userAgent: IPHONE_SAFARI, standalone: false })).toBe("ios-safari");
    expect(phoneSetupSurface({ userAgent: IPHONE_CHROME, standalone: false })).toBe("ios-wrong-browser");
    expect(phoneSetupSurface({ userAgent: IPHONE_INSTAGRAM, standalone: false })).toBe("ios-in-app");
    expect(phoneSetupSurface({ userAgent: IPHONE_TELEGRAM, standalone: false })).toBe("ios-in-app");
    expect(phoneSetupSurface({ userAgent: IPHONE_SAFARI, standalone: true })).toBe("ios-standalone");
  });

  it("classifies Android Chrome, Samsung, WebView, and standalone", () => {
    expect(phoneSetupSurface({ userAgent: ANDROID_CHROME, standalone: false })).toBe("android-chrome");
    expect(phoneSetupSurface({ userAgent: ANDROID_SAMSUNG, standalone: false })).toBe("android-wrong-browser");
    expect(phoneSetupSurface({ userAgent: ANDROID_WV, standalone: false })).toBe("android-in-app");
    expect(phoneSetupSurface({ userAgent: ANDROID_CHROME, standalone: true })).toBe("android-standalone");
  });

  it("classifies Mac Safari as desktop", () => {
    expect(phoneSetupSurface({ userAgent: MAC_SAFARI, standalone: false })).toBe("desktop");
  });
});

describe("defaultPhoneSetupPlatform", () => {
  it("returns null on desktop and the matching OS on phones", () => {
    expect(defaultPhoneSetupPlatform("desktop")).toBe(null);
    expect(defaultPhoneSetupPlatform("ios-safari")).toBe("ios");
    expect(defaultPhoneSetupPlatform("ios-wrong-browser")).toBe("ios");
    expect(defaultPhoneSetupPlatform("android-chrome")).toBe("android");
    expect(defaultPhoneSetupPlatform("android-in-app")).toBe("android");
  });
});

describe("phoneSetupNeedsWrongBrowserGate", () => {
  it("gates only wrong-browser and in-app surfaces", () => {
    expect(phoneSetupNeedsWrongBrowserGate("ios-wrong-browser")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("ios-in-app")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("android-wrong-browser")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("android-in-app")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("ios-safari")).toBe(false);
    expect(phoneSetupNeedsWrongBrowserGate("android-chrome")).toBe(false);
    expect(phoneSetupNeedsWrongBrowserGate("desktop")).toBe(false);
  });
});

describe("phoneSetupInstallSteps", () => {
  it("uses the same five step ids for both platforms", () => {
    expect(phoneSetupInstallSteps("ios")).toEqual([
      "share-or-menu",
      "add-to-home",
      "confirm-add",
      "open-icon",
      "allow",
    ]);
    expect(phoneSetupInstallSteps("android")).toEqual(phoneSetupInstallSteps("ios"));
  });
});

describe("skip storage", () => {
  it("is per storage object so a laptop skip does not hide the phone", () => {
    const laptop = memoryStorage();
    const phone = memoryStorage();
    writePhoneSetupSkipped(laptop, true);
    expect(readPhoneSetupSkipped(laptop)).toBe(true);
    expect(readPhoneSetupSkipped(phone)).toBe(false);
    expect(PHONE_SETUP_SKIPPED_KEY).toBe("bookslot.phoneSetup.skipped");
  });

  it("treats throwing storage as not skipped", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(readPhoneSetupSkipped(broken)).toBe(false);
    expect(() => writePhoneSetupSkipped(broken, true)).not.toThrow();
  });
});

describe("paths", () => {
  it("detects the setup route and account query", () => {
    expect(isPhoneSetupPath("/admin/phone-setup")).toBe(true);
    expect(isPhoneSetupPath("/admin/phone-setup/")).toBe(true);
    expect(isPhoneSetupPath("/admin/calendar")).toBe(false);
    expect(phoneSetupFromAccount("from=account")).toBe(true);
    expect(phoneSetupFromAccount("?from=account")).toBe(true);
    expect(phoneSetupFromAccount("")).toBe(false);
    expect(phoneSetupExitPath("from=account")).toBe("/admin/account");
    expect(phoneSetupExitPath("")).toBe("/admin/calendar");
  });
});

describe("isPhoneSetupComplete", () => {
  it("requires standalone and granted permission", () => {
    expect(isPhoneSetupComplete({ standalone: true, permission: "granted" })).toBe(true);
    expect(isPhoneSetupComplete({ standalone: false, permission: "granted" })).toBe(false);
    expect(isPhoneSetupComplete({ standalone: true, permission: "default" })).toBe(false);
  });
});

describe("shouldAutoOpenPhoneSetup", () => {
  const ready = {
    pathname: "/admin/calendar",
    skipped: false,
    setupComplete: false,
    workspacePublished: true,
    workspaceKnown: true,
    platformRoute: false,
  };

  it("opens on the first published calendar visit", () => {
    expect(shouldAutoOpenPhoneSetup(ready)).toBe(true);
    expect(shouldAutoOpenPhoneSetup({ ...ready, pathname: "/admin/calendar/" })).toBe(true);
  });

  it("does not open when skipped, complete, unpublished, unknown, or not calendar", () => {
    expect(shouldAutoOpenPhoneSetup({ ...ready, skipped: true })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, setupComplete: true })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, workspacePublished: false })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, workspaceKnown: false })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, pathname: "/admin/clients" })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, pathname: "/admin/phone-setup" })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, platformRoute: true })).toBe(false);
  });
});

describe("phoneSetupAllowKind", () => {
  it("prompts in a capable installed or Android Chrome runtime", () => {
    expect(phoneSetupAllowKind({ surface: "ios-standalone", permission: "default" })).toBe("os-prompt");
    expect(phoneSetupAllowKind({ surface: "android-chrome", permission: "default" })).toBe("os-prompt");
    expect(phoneSetupAllowKind({ surface: "android-standalone", permission: "default" })).toBe("os-prompt");
  });

  it("sends denied users to Settings and everyone else to the phone", () => {
    expect(phoneSetupAllowKind({ surface: "ios-standalone", permission: "denied" })).toBe("settings-recovery");
    expect(phoneSetupAllowKind({ surface: "desktop", permission: "default" })).toBe("open-on-phone");
    expect(phoneSetupAllowKind({ surface: "ios-safari", permission: "default" })).toBe("open-on-phone");
  });
});

describe("initialPhoneSetupView", () => {
  it("picks a phone on desktop", () => {
    expect(initialPhoneSetupView({ surface: "desktop", platformOverride: null, setupComplete: false, permission: "default" })).toEqual({
      kind: "pick",
    });
  });

  it("starts iPhone Safari on the first install step", () => {
    expect(
      initialPhoneSetupView({ surface: "ios-safari", platformOverride: null, setupComplete: false, permission: "default" }),
    ).toEqual({ kind: "step", platform: "ios", step: "share-or-menu", index: 0, total: 5 });
  });

  it("gates Chrome on iPhone", () => {
    expect(
      initialPhoneSetupView({
        surface: "ios-wrong-browser",
        platformOverride: null,
        setupComplete: false,
        permission: "default",
      }),
    ).toEqual({ kind: "wrong-browser", surface: "ios-wrong-browser" });
  });

  it("jumps standalone default permission to allow, and complete to done", () => {
    expect(
      initialPhoneSetupView({
        surface: "ios-standalone",
        platformOverride: null,
        setupComplete: false,
        permission: "default",
      }),
    ).toEqual({ kind: "step", platform: "ios", step: "allow", index: 4, total: 5 });
    expect(
      initialPhoneSetupView({
        surface: "ios-standalone",
        platformOverride: null,
        setupComplete: true,
        permission: "granted",
      }),
    ).toEqual({ kind: "done" });
  });

  it("honors an Android override on desktop", () => {
    expect(
      initialPhoneSetupView({ surface: "desktop", platformOverride: "android", setupComplete: false, permission: "default" }),
    ).toEqual({ kind: "step", platform: "android", step: "share-or-menu", index: 0, total: 5 });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/bookslot/inAppBrowser.test.ts lib/bookslot/phoneSetup.test.ts`

Expected: FAIL — `phoneSetup` module missing; Telegram assertion fails.

- [ ] **Step 3: Write minimal implementation**

`lib/bookslot/inAppBrowser.ts` — add Telegram:

```ts
/** Instagram / Facebook / Telegram in-app browsers and Android WebView. */
export function isInAppBrowser(ua: string | null | undefined): boolean {
  if (!ua) return false;
  const n = ua.toLowerCase();
  if (n.includes("instagram")) return true;
  if (n.includes("fban") || n.includes("fbav")) return true;
  if (n.includes("telegram")) return true;
  if (n.includes("android") && (n.includes("; wv") || n.includes(" wv)"))) return true;
  return false;
}
```

`lib/bookslot/phoneSetup.ts`:

```ts
import { isInAppBrowser } from "@/lib/bookslot/inAppBrowser";
import {
  isDuckDuckGoUserAgent,
  isIosDevice,
  isIosSafariBrowser,
  type PushPermissionState,
} from "@/lib/bookslot/webPush";

export const PHONE_SETUP_SKIPPED_KEY = "bookslot.phoneSetup.skipped";

export type PhoneSetupPlatform = "ios" | "android";

export type PhoneSetupSurface =
  | "desktop"
  | "ios-safari"
  | "ios-standalone"
  | "ios-wrong-browser"
  | "ios-in-app"
  | "android-chrome"
  | "android-standalone"
  | "android-wrong-browser"
  | "android-in-app";

export type PhoneSetupInstallStep =
  | "share-or-menu"
  | "add-to-home"
  | "confirm-add"
  | "open-icon"
  | "allow";

export type PhoneSetupAllowKind = "os-prompt" | "settings-recovery" | "open-on-phone";

export type PhoneSetupView =
  | { kind: "pick" }
  | { kind: "wrong-browser"; surface: PhoneSetupSurface }
  | {
      kind: "step";
      platform: PhoneSetupPlatform;
      step: PhoneSetupInstallStep;
      index: number;
      total: number;
    }
  | { kind: "done" };

export type PhoneSetupStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

const INSTALL_STEPS: PhoneSetupInstallStep[] = [
  "share-or-menu",
  "add-to-home",
  "confirm-add",
  "open-icon",
  "allow",
];

function normalizePath(pathname: string): string {
  return (pathname.split("?")[0] ?? "").replace(/\/$/, "") || "/";
}

function searchParams(search: string | null | undefined): URLSearchParams {
  const raw = (search ?? "").replace(/^\?/, "");
  return new URLSearchParams(raw);
}

export function phoneSetupSurface(input: {
  userAgent: string;
  maxTouchPoints?: number;
  standalone: boolean;
}): PhoneSetupSurface {
  const ua = input.userAgent ?? "";
  const ios = isIosDevice(ua, input.maxTouchPoints ?? 0);
  const android = /Android/i.test(ua) && !ios;
  if (ios) {
    if (input.standalone) return "ios-standalone";
    if (isInAppBrowser(ua)) return "ios-in-app";
    if (isIosSafariBrowser(ua)) return "ios-safari";
    return "ios-wrong-browser";
  }
  if (android) {
    if (input.standalone) return "android-standalone";
    if (isInAppBrowser(ua)) return "android-in-app";
    if (isDuckDuckGoUserAgent(ua)) return "android-wrong-browser";
    if (/Chrome/i.test(ua) && !/SamsungBrowser/i.test(ua)) return "android-chrome";
    return "android-wrong-browser";
  }
  return "desktop";
}

export function defaultPhoneSetupPlatform(surface: PhoneSetupSurface): PhoneSetupPlatform | null {
  if (surface.startsWith("ios-")) return "ios";
  if (surface.startsWith("android-")) return "android";
  return null;
}

export function phoneSetupNeedsWrongBrowserGate(surface: PhoneSetupSurface): boolean {
  return (
    surface === "ios-wrong-browser" ||
    surface === "ios-in-app" ||
    surface === "android-wrong-browser" ||
    surface === "android-in-app"
  );
}

export function phoneSetupInstallSteps(_platform: PhoneSetupPlatform): PhoneSetupInstallStep[] {
  return INSTALL_STEPS;
}

export function readPhoneSetupSkipped(storage: PhoneSetupStorage | null | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(PHONE_SETUP_SKIPPED_KEY) === "1";
  } catch {
    return false;
  }
}

export function writePhoneSetupSkipped(storage: PhoneSetupStorage | null | undefined, skipped: boolean): void {
  if (!storage) return;
  try {
    if (skipped) storage.setItem(PHONE_SETUP_SKIPPED_KEY, "1");
    else storage.removeItem(PHONE_SETUP_SKIPPED_KEY);
  } catch {
    /* storage blocked */
  }
}

export function isPhoneSetupComplete(input: {
  standalone: boolean;
  permission: PushPermissionState;
}): boolean {
  return input.standalone && input.permission === "granted";
}

export function isPhoneSetupPath(pathname: string): boolean {
  return normalizePath(pathname) === "/admin/phone-setup";
}

export function phoneSetupFromAccount(search: string | null | undefined): boolean {
  return searchParams(search).get("from") === "account";
}

export function phoneSetupExitPath(search: string | null | undefined): string {
  return phoneSetupFromAccount(search) ? "/admin/account" : "/admin/calendar";
}

export function shouldAutoOpenPhoneSetup(state: {
  pathname: string;
  skipped: boolean;
  setupComplete: boolean;
  workspacePublished: boolean;
  workspaceKnown: boolean;
  platformRoute: boolean;
}): boolean {
  if (state.platformRoute) return false;
  if (!state.workspaceKnown || !state.workspacePublished) return false;
  if (state.setupComplete || state.skipped) return false;
  return normalizePath(state.pathname) === "/admin/calendar";
}

export function phoneSetupAllowKind(input: {
  surface: PhoneSetupSurface;
  permission: PushPermissionState;
}): PhoneSetupAllowKind {
  if (input.permission === "denied") return "settings-recovery";
  const canPrompt =
    input.surface === "ios-standalone" ||
    input.surface === "android-chrome" ||
    input.surface === "android-standalone";
  if (canPrompt) return "os-prompt";
  return "open-on-phone";
}

export function initialPhoneSetupView(input: {
  surface: PhoneSetupSurface;
  platformOverride: PhoneSetupPlatform | null;
  setupComplete: boolean;
  permission: PushPermissionState;
}): PhoneSetupView {
  if (input.setupComplete) return { kind: "done" };
  const platform = input.platformOverride ?? defaultPhoneSetupPlatform(input.surface);
  if (!platform) return { kind: "pick" };
  if (phoneSetupNeedsWrongBrowserGate(input.surface) && !input.platformOverride) {
    return { kind: "wrong-browser", surface: input.surface };
  }
  const steps = phoneSetupInstallSteps(platform);
  if (input.surface === "ios-standalone" || input.surface === "android-standalone") {
    const index = steps.indexOf("allow");
    return { kind: "step", platform, step: "allow", index, total: steps.length };
  }
  return { kind: "step", platform, step: steps[0], index: 0, total: steps.length };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run lib/bookslot/inAppBrowser.test.ts lib/bookslot/phoneSetup.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/bookslot/inAppBrowser.ts lib/bookslot/inAppBrowser.test.ts lib/bookslot/phoneSetup.ts lib/bookslot/phoneSetup.test.ts
git commit -m "$(cat <<'EOF'
feat: classify phone-setup surfaces and per-device skip

EOF
)"
```

---

### Task 2: phone-setup i18n catalog

**Files:**
- Create: `lib/i18n/phone-setup-strings.ts`
- Create: `lib/i18n/phone-setup-strings.test.ts`
- Modify: `lib/i18n/catalog-locale-integrity.test.ts` — import `phoneSetupStrings` and add it to `catalogs`

**Interfaces:**
- Consumes: `AppLocale` from `lib/i18n/locales.ts`
- Produces: `PhoneSetupCopy`, `phoneSetupStrings(locale: AppLocale): PhoneSetupCopy` with every key from the spec

- [ ] **Step 1: Write the failing tests**

`lib/i18n/phone-setup-strings.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { phoneSetupStrings, type PhoneSetupCopy } from "./phone-setup-strings";

const KEYS: (keyof PhoneSetupCopy)[] = [
  "title",
  "later",
  "back",
  "next",
  "doneCta",
  "pickTitle",
  "pickBody",
  "pickIphone",
  "pickAndroid",
  "switchToIphone",
  "switchToAndroid",
  "wrongIosTitle",
  "wrongIosBody",
  "wrongIosAction",
  "inAppIosTitle",
  "inAppIosBody",
  "inAppIosAction",
  "wrongAndroidTitle",
  "wrongAndroidBody",
  "wrongAndroidAction",
  "inAppAndroidTitle",
  "inAppAndroidBody",
  "inAppAndroidAction",
  "desktopHint",
  "iosNote",
  "stepShareTitle",
  "stepShareBody",
  "stepIosAddTitle",
  "stepIosAddBody",
  "stepIosConfirmTitle",
  "stepIosConfirmBody",
  "stepOpenIconTitle",
  "stepOpenIconBody",
  "stepAllowTitle",
  "stepAllowBody",
  "stepAllowCta",
  "stepAllowDesktopBody",
  "stepAllowDeniedIosBody",
  "stepAllowDeniedAndroidBody",
  "stepAndroidMenuTitle",
  "stepAndroidMenuBody",
  "stepAndroidAddTitle",
  "stepAndroidAddBody",
  "stepAndroidConfirmTitle",
  "stepAndroidConfirmBody",
  "doneTitle",
  "doneBody",
  "accountCardTitle",
  "accountCardBody",
  "accountCardCta",
  "stripShowSteps",
];

describe("phoneSetupStrings", () => {
  it("has every key non-empty in every locale", () => {
    for (const locale of APP_LOCALES) {
      const copy = phoneSetupStrings(locale);
      for (const key of KEYS) {
        expect(copy[key].trim().length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("keeps Ukrainian as the quality bar and English independent", () => {
    const uk = phoneSetupStrings("uk");
    const en = phoneSetupStrings("en");
    expect(uk.title).toMatch(/телефон/i);
    expect(uk.pickTitle).toMatch(/телефон/i);
    expect(uk.stepShareBody.toLowerCase()).toMatch(/квадрат/);
    expect(uk.stepOpenIconBody.toLowerCase()).toMatch(/значк/);
    expect(uk.stepOpenIconBody.toLowerCase()).not.toMatch(/вкладк[аи].*safari.*сповіщ/);
    expect(en.title.toLowerCase()).toMatch(/phone/);
    expect(en.stepShareBody.toLowerCase()).toMatch(/square/);
    expect(en.later).toBe("Later");
  });

  it("does not claim Safari-tab lock-screen alerts", () => {
    for (const locale of APP_LOCALES) {
      const copy = phoneSetupStrings(locale);
      const blob = `${copy.stepOpenIconBody} ${copy.doneBody} ${copy.stepAllowBody} ${copy.iosNote}`.toLowerCase();
      expect(blob, locale).not.toMatch(/safari tab/);
      expect(copy.stepOpenIconBody.toLowerCase(), locale).toMatch(/icon|значк|икон|ikon|símbolo|icone|ícone/);
    }
  });

  it("keeps pl different from uk and pt-BR different from es", () => {
    expect(phoneSetupStrings("pl").title).not.toBe(phoneSetupStrings("uk").title);
    expect(phoneSetupStrings("pt-BR").title).not.toBe(phoneSetupStrings("es").title);
  });
});
```

Also add `phoneSetupStrings` to the `catalogs` object in `lib/i18n/catalog-locale-integrity.test.ts`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/i18n/phone-setup-strings.test.ts lib/i18n/catalog-locale-integrity.test.ts`

Expected: FAIL — module missing.

- [ ] **Step 3: Write `lib/i18n/phone-setup-strings.ts`**

Create `PhoneSetupCopy` with exactly the keys listed in the test. Implement `phoneSetupStrings(locale)` with a `Record<AppLocale, PhoneSetupCopy>` covering **all nine** locales. Use these canonical strings (translate the others faithfully; do not copy `uk` into `pl`):

English:
- title: `Put Bookslot on your phone`
- later: `Later`
- back: `Back`
- next: `Next`
- doneCta: `Open calendar`
- pickTitle: `Which phone do you have?`
- pickBody: `Tap one big button. We will only show the steps for that phone.`
- pickIphone: `iPhone`
- pickAndroid: `Android`
- switchToIphone: `This is an iPhone`
- switchToAndroid: `This is Android`
- wrongIosTitle: `This is not Safari`
- wrongIosBody: `On iPhone you can add Bookslot only from Safari. Chrome cannot do this.`
- wrongIosAction: `Tap Share (the square with the arrow up) and tap Open in Safari. If you do not see that, copy the address at the top and open it in the Safari app.`
- inAppIosTitle: `Open this in Safari`
- inAppIosBody: `You opened Bookslot inside another app. That window cannot put Bookslot on the Home Screen.`
- inAppIosAction: `Tap the dots or the Safari icon, then Open in Safari. Then come back to this guide.`
- wrongAndroidTitle: `Open this in Chrome`
- wrongAndroidBody: `On Android, add Bookslot from Chrome. Other browsers often hide the right button.`
- wrongAndroidAction: `Tap the three dots and choose Open in Chrome. Or copy the address at the top and paste it in Chrome.`
- inAppAndroidTitle: `Open this in Chrome`
- inAppAndroidBody: `You opened Bookslot inside another app. That window cannot put Bookslot on the Home Screen.`
- inAppAndroidAction: `Tap the three dots, then Open in Chrome. Then come back to this guide.`
- desktopHint: `These buttons are on your phone, not on this computer. Read the steps here, then do them on the phone.`
- iosNote: `You need iPhone or iPad with iOS 16.4 or newer. The Share button is at the bottom on iPhone and at the top on iPad.`
- stepShareTitle: `Tap Share`
- stepShareBody: `At the bottom of the screen, tap the square with the arrow pointing up. That is Share.`
- stepIosAddTitle: `Tap Add to Home Screen`
- stepIosAddBody: `Scroll the list. Tap Add to Home Screen.`
- stepIosConfirmTitle: `Tap Add`
- stepIosConfirmBody: `At the top right, tap Add. Bookslot now sits on your Home Screen like any other app.`
- stepOpenIconTitle: `Open the Bookslot icon`
- stepOpenIconBody: `Go to your Home Screen. Find the Bookslot icon. Tap it. The next step only works from that icon, not from the Safari tab.`
- stepAllowTitle: `Allow notifications`
- stepAllowBody: `When the phone asks, tap Allow. We only send an alert when someone books.`
- stepAllowCta: `Allow notifications`
- stepAllowDesktopBody: `Now pick up your phone, open the Bookslot icon, and tap Allow when the phone asks.`
- stepAllowDeniedIosBody: `You tapped Don’t Allow. Open Settings → Notifications → Bookslot → Allow Notifications.`
- stepAllowDeniedAndroidBody: `You tapped Don’t allow. Open Settings → Apps → Bookslot → Notifications → Allow.`
- stepAndroidMenuTitle: `Tap the three dots`
- stepAndroidMenuBody: `At the top right of Chrome, tap the three dots.`
- stepAndroidAddTitle: `Tap Add to Home screen`
- stepAndroidAddBody: `Tap Add to Home screen. If you see Install app, tap that — it is the same thing.`
- stepAndroidConfirmTitle: `Tap Add`
- stepAndroidConfirmBody: `Tap Add or Install. Bookslot now sits on your Home screen like any other app.`
- doneTitle: `You are done`
- doneBody: `New bookings will appear on the lock screen. Open Bookslot from the Home Screen icon every time.`
- accountCardTitle: `Put Bookslot on your phone`
- accountCardBody: `Step by step: Home Screen icon, then lock-screen alerts. iPhone and Android.`
- accountCardCta: `Show steps`
- stripShowSteps: `Show steps`

Ukrainian (quality bar — use exactly):
- title: `Постав Bookslot на телефон`
- later: `Пізніше`
- back: `Назад`
- next: `Далі`
- doneCta: `Відкрити календар`
- pickTitle: `Який у тебе телефон?`
- pickBody: `Натисни одну велику кнопку. Далі покажемо лише кроки для цього телефону.`
- pickIphone: `iPhone`
- pickAndroid: `Android`
- switchToIphone: `Це iPhone`
- switchToAndroid: `Це Android`
- wrongIosTitle: `Це не Safari`
- wrongIosBody: `На iPhone додаток можна поставити лише з Safari. Chrome цього не вміє.`
- wrongIosAction: `Натисни Поділитися (квадрат зі стрілкою вгору) і вибери «Відкрити в Safari». Якщо цього пункту немає — скопіюй адресу зверху і відкрий її в програмі Safari.`
- inAppIosTitle: `Відкрий це в Safari`
- inAppIosBody: `Bookslot відкрився всередині іншої програми. У цьому вікні додаток на екран не поставити.`
- inAppIosAction: `Натисни «…» або значок Safari і вибери «Відкрити в Safari». Потім повернись до цієї інструкції.`
- wrongAndroidTitle: `Відкрий це в Chrome`
- wrongAndroidBody: `На Android додаток ставлять із Chrome. Інші браузери часто ховають потрібну кнопку.`
- wrongAndroidAction: `Натисни три крапки і вибери «Відкрити в Chrome». Або скопіюй адресу зверху і встав її в Chrome.`
- inAppAndroidTitle: `Відкрий це в Chrome`
- inAppAndroidBody: `Bookslot відкрився всередині іншої програми. У цьому вікні додаток на екран не поставити.`
- inAppAndroidAction: `Натисни три крапки, потім «Відкрити в Chrome». Потім повернись до цієї інструкції.`
- desktopHint: `Ці кнопки треба натискати на телефоні, не на цьому комп’ютері. Прочитай кроки тут, потім зроби їх на телефоні.`
- iosNote: `Потрібен iPhone або iPad з iOS 16.4 або новішим. Кнопка «Поділитися» внизу на iPhone і вгорі на iPad.`
- stepShareTitle: `Натисни «Поділитися»`
- stepShareBody: `Внизу екрана натисни квадрат зі стрілкою вгору. Це «Поділитися».`
- stepIosAddTitle: `Натисни «На екран Додому»`
- stepIosAddBody: `Прокрути список. Натисни «На екран Додому».`
- stepIosConfirmTitle: `Натисни «Додати»`
- stepIosConfirmBody: `Справа вгорі натисни «Додати». Bookslot з’явиться на екрані «Додому», як інші програми.`
- stepOpenIconTitle: `Відкрий значок Bookslot`
- stepOpenIconBody: `Перейди на екран «Додому». Знайди значок Bookslot. Натисни його. Далі працює лише з цього значка, не з вкладки Safari.`
- stepAllowTitle: `Дозволь сповіщення`
- stepAllowBody: `Коли телефон запитає, натисни «Дозволити». Ми пишемо лише коли хтось запишеться.`
- stepAllowCta: `Дозволити сповіщення`
- stepAllowDesktopBody: `Візьми телефон, відкрий значок Bookslot і натисни «Дозволити», коли телефон запитає.`
- stepAllowDeniedIosBody: `Ти натиснула «Заборонити». Відкрий Налаштування → Сповіщення → Bookslot → дозволити сповіщення.`
- stepAllowDeniedAndroidBody: `Ти натиснула «Заборонити». Відкрий Налаштування → Програми → Bookslot → Сповіщення → дозволити.`
- stepAndroidMenuTitle: `Натисни три крапки`
- stepAndroidMenuBody: `Справа вгорі в Chrome натисни три крапки.`
- stepAndroidAddTitle: `Натисни «Додати на головний екран»`
- stepAndroidAddBody: `Натисни «Додати на головний екран». Якщо бачиш «Установити програму» — натисни це, це те саме.`
- stepAndroidConfirmTitle: `Натисни «Додати»`
- stepAndroidConfirmBody: `Натисни «Додати» або «Установити». Bookslot з’явиться на головному екрані, як інші програми.`
- doneTitle: `Готово`
- doneBody: `Нові записи з’являтимуться на екрані блокування. Завжди відкривай Bookslot зі значка на екрані «Додому».`
- accountCardTitle: `Постав Bookslot на телефон`
- accountCardBody: `Крок за кроком: значок на екрані «Додому», потім сповіщення. iPhone і Android.`
- accountCardCta: `Показати кроки`
- stripShowSteps: `Показати кроки`

Russian, German, French, Spanish, Portuguese (Brazil), Czech, and Polish must be complete unique translations of the English catalog (OS button names in that language: e.g. de `Zum Home-Bildschirm`, cs `Přidat na plochu`, pl `Dodaj do ekranu początkowego`, es `Añadir a pantalla de inicio`, pt-BR `Adicionar à tela inicial`, fr `Sur l’écran d’accueil`, ru `На экран «Домой»`).

Follow the same `const byLocale` + `export function phoneSetupStrings(locale: AppLocale)` pattern as `onboarding-strings.ts`.

- [ ] **Step 4: Run tests**

Run: `npx vitest run lib/i18n/phone-setup-strings.test.ts lib/i18n/catalog-locale-integrity.test.ts`

Expected: PASS (Latin locales have no Cyrillic).

- [ ] **Step 5: Commit**

```bash
git add lib/i18n/phone-setup-strings.ts lib/i18n/phone-setup-strings.test.ts lib/i18n/catalog-locale-integrity.test.ts
git commit -m "$(cat <<'EOF'
feat: add aunt-level phone-setup copy in every locale

EOF
)"
```

---

### Task 3: Wizard page + SVG callouts

**Files:**
- Create: `components/admin/phoneSetup/PhoneSetupArt.tsx`
- Create: `components/admin/phoneSetup/PhoneSetupWizard.tsx`
- Create: `lib/bookslot/phoneSetupCopy.ts` (pure mapper from view → title/body/art/cta; tested)
- Create: `lib/bookslot/phoneSetupCopy.test.ts`
- Create: `app/admin/phone-setup/page.tsx`

**Interfaces:**
- Consumes: Task 1 view machine + Task 2 `phoneSetupStrings` + `ensureAdminPushSubscription` + `shouldTreatPushAsEnabled` + `currentAdminWorkspaceId`
- Produces: `/admin/phone-setup` client page; `phoneSetupStepCopy(copy, view, allowKind, isDesktop)` helper

- [ ] **Step 1: Write failing tests for the copy mapper**

`lib/bookslot/phoneSetupCopy.ts` maps a `PhoneSetupView` + allow-kind to `{ title, body, action, art }` using `PhoneSetupCopy` keys only.

```ts
import { describe, expect, it } from "vitest";
import { phoneSetupStrings } from "@/lib/i18n/phone-setup-strings";
import { phoneSetupStepCopy } from "./phoneSetupCopy";

const copy = phoneSetupStrings("en");

describe("phoneSetupStepCopy", () => {
  it("uses Share copy for the first iPhone step", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "share-or-menu", index: 0, total: 5 },
      "open-on-phone",
    );
    expect(screen.title).toBe(copy.stepShareTitle);
    expect(screen.body).toBe(copy.stepShareBody);
    expect(screen.art).toBe("share");
  });

  it("uses three-dots copy for the first Android step", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "android", step: "share-or-menu", index: 0, total: 5 },
      "os-prompt",
    );
    expect(screen.title).toBe(copy.stepAndroidMenuTitle);
    expect(screen.art).toBe("menu");
  });

  it("uses denied Settings copy when allow-kind is settings-recovery", () => {
    const ios = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "allow", index: 4, total: 5 },
      "settings-recovery",
    );
    expect(ios.body).toBe(copy.stepAllowDeniedIosBody);
    const android = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "android", step: "allow", index: 4, total: 5 },
      "settings-recovery",
    );
    expect(android.body).toBe(copy.stepAllowDeniedAndroidBody);
  });

  it("uses desktop allow body when allow-kind is open-on-phone", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "allow", index: 4, total: 5 },
      "open-on-phone",
    );
    expect(screen.body).toBe(copy.stepAllowDesktopBody);
  });

  it("maps wrong-browser surfaces to the matching copy", () => {
    const chrome = phoneSetupStepCopy(
      copy,
      { kind: "wrong-browser", surface: "ios-wrong-browser" },
      "open-on-phone",
    );
    expect(chrome.title).toBe(copy.wrongIosTitle);
    expect(chrome.action).toBe(copy.wrongIosAction);
    const inApp = phoneSetupStepCopy(
      copy,
      { kind: "wrong-browser", surface: "ios-in-app" },
      "open-on-phone",
    );
    expect(inApp.title).toBe(copy.inAppIosTitle);
    const android = phoneSetupStepCopy(
      copy,
      { kind: "wrong-browser", surface: "android-in-app" },
      "open-on-phone",
    );
    expect(android.title).toBe(copy.inAppAndroidTitle);
  });
});
```

- [ ] **Step 2: Run mapper tests — expect FAIL**

Run: `npx vitest run lib/bookslot/phoneSetupCopy.test.ts`

- [ ] **Step 3: Implement mapper + art + wizard + page**

`lib/bookslot/phoneSetupCopy.ts`:

```ts
import type { PhoneSetupCopy } from "@/lib/i18n/phone-setup-strings";
import type { PhoneSetupAllowKind, PhoneSetupView } from "./phoneSetup";

export type PhoneSetupArtId =
  | "phones"
  | "share"
  | "menu"
  | "add-to-home"
  | "confirm"
  | "icon"
  | "allow"
  | "safari"
  | "chrome";

export type PhoneSetupScreenCopy = {
  title: string;
  body: string;
  action: string | null;
  note: string | null;
  art: PhoneSetupArtId;
};

export function phoneSetupStepCopy(
  copy: PhoneSetupCopy,
  view: PhoneSetupView,
  allowKind: PhoneSetupAllowKind,
): PhoneSetupScreenCopy {
  if (view.kind === "pick") {
    return { title: copy.pickTitle, body: copy.pickBody, action: null, note: null, art: "phones" };
  }
  if (view.kind === "done") {
    return { title: copy.doneTitle, body: copy.doneBody, action: null, note: null, art: "icon" };
  }
  if (view.kind === "wrong-browser") {
    if (view.surface === "ios-in-app") {
      return { title: copy.inAppIosTitle, body: copy.inAppIosBody, action: copy.inAppIosAction, note: null, art: "safari" };
    }
    if (view.surface === "ios-wrong-browser") {
      return { title: copy.wrongIosTitle, body: copy.wrongIosBody, action: copy.wrongIosAction, note: null, art: "safari" };
    }
    if (view.surface === "android-in-app") {
      return {
        title: copy.inAppAndroidTitle,
        body: copy.inAppAndroidBody,
        action: copy.inAppAndroidAction,
        note: null,
        art: "chrome",
      };
    }
    return {
      title: copy.wrongAndroidTitle,
      body: copy.wrongAndroidBody,
      action: copy.wrongAndroidAction,
      note: null,
      art: "chrome",
    };
  }
  const ios = view.platform === "ios";
  if (view.step === "share-or-menu") {
    return ios
      ? { title: copy.stepShareTitle, body: copy.stepShareBody, action: null, note: copy.iosNote, art: "share" }
      : { title: copy.stepAndroidMenuTitle, body: copy.stepAndroidMenuBody, action: null, note: null, art: "menu" };
  }
  if (view.step === "add-to-home") {
    return ios
      ? { title: copy.stepIosAddTitle, body: copy.stepIosAddBody, action: null, note: null, art: "add-to-home" }
      : { title: copy.stepAndroidAddTitle, body: copy.stepAndroidAddBody, action: null, note: null, art: "add-to-home" };
  }
  if (view.step === "confirm-add") {
    return ios
      ? { title: copy.stepIosConfirmTitle, body: copy.stepIosConfirmBody, action: null, note: null, art: "confirm" }
      : {
          title: copy.stepAndroidConfirmTitle,
          body: copy.stepAndroidConfirmBody,
          action: null,
          note: null,
          art: "confirm",
        };
  }
  if (view.step === "open-icon") {
    return { title: copy.stepOpenIconTitle, body: copy.stepOpenIconBody, action: null, note: null, art: "icon" };
  }
  const body =
    allowKind === "settings-recovery"
      ? ios
        ? copy.stepAllowDeniedIosBody
        : copy.stepAllowDeniedAndroidBody
      : allowKind === "open-on-phone"
        ? copy.stepAllowDesktopBody
        : copy.stepAllowBody;
  return { title: copy.stepAllowTitle, body, action: null, note: null, art: "allow" };
}
```

`PhoneSetupArt.tsx`: one exported `PhoneSetupArt({ id }: { id: PhoneSetupArtId })` with inline SVGs (min 160px tall, `aria-hidden`). Shapes:

- `share` — rounded rectangle toolbar with a square and an arrow pointing up, plus a finger/arrow marker
- `menu` — three vertical dots in the top-right of a phone chrome
- `add-to-home` — a list row with a plus-on-rounded-square icon labeled by surrounding title (no tiny SVG text that must match locale)
- `confirm` — a large Add pill top-right
- `icon` — rounded app tile with a simple mark
- `allow` — a system-like card with a large Allow pill
- `safari` / `chrome` / `phones` — simple phone outline(s)

Stroke/fill use `currentColor` so theme contrast works.

`PhoneSetupWizard.tsx` (client):

- Read `useSearchParams()`, `useRouter()`, `useAppLocale()`, `useBookslotTranslation` not needed; use `phoneSetupStrings(locale)`.
- On mount, compute `surface` from `navigator.userAgent`, `navigator.maxTouchPoints`, `isStandaloneDisplay()`.
- State: `platformOverride: PhoneSetupPlatform | null`, `stepIndex: number | null` (null = use `initialPhoneSetupView`).
- `view` from `initialPhoneSetupView` then local next/back that walks `phoneSetupInstallSteps`.
- Header: title from copy; Later `btn-ghost` writes skip via `writePhoneSetupSkipped(window.localStorage, true)` then `router.replace(phoneSetupExitPath(search))`.
- Pick: two large buttons (`min-h-16 w-full`) setting override to `ios` / `android`.
- Wrong-browser: show action paragraph; no Next that claims they installed. Later still works. Quiet switcher still available.
- Steps: art, title, body, optional note, desktopHint when surface is `desktop`, Next/Back. Next on last install step (`allow`):
  - if `os-prompt`: call `ensureAdminPushSubscription(workspaceId, { requestPermission: true })`; if `shouldTreatPushAsEnabled`, go done; if denied, stay and re-render with settings-recovery; if fail, stay
  - else go done
- Done: `doneCta` writes skip and `router.replace(phoneSetupExitPath(search))`.
- Quiet text buttons at bottom: `switchToIphone` / `switchToAndroid` (the one that is not current).
- Primary/ghost min tap 44px. Wrapper: `glass-panel-strong mx-auto max-w-lg rounded-[1.75rem] p-8 md:p-10`.

`app/admin/phone-setup/page.tsx`:

```tsx
"use client";

import { PhoneSetupWizard } from "@/components/admin/phoneSetup/PhoneSetupWizard";

export default function AdminPhoneSetupPage() {
  return <PhoneSetupWizard />;
}
```

Follow existing admin client pages (`app/admin/account/page.tsx`). Do not add a nav item.

- [ ] **Step 4: Run tests**

Run: `npx vitest run lib/bookslot/phoneSetupCopy.test.ts lib/bookslot/phoneSetup.test.ts lib/i18n/phone-setup-strings.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/bookslot/phoneSetupCopy.ts lib/bookslot/phoneSetupCopy.test.ts components/admin/phoneSetup/PhoneSetupArt.tsx components/admin/phoneSetup/PhoneSetupWizard.tsx app/admin/phone-setup/page.tsx
git commit -m "$(cat <<'EOF'
feat: add full-page phone setup wizard

EOF
)"
```

---

### Task 4: Calendar gate, Account card, strip link

**Files:**
- Modify: `components/admin/AdminShell.tsx`
- Modify: `lib/admin/adminGate.ts` (optional — prefer calling `shouldAutoOpenPhoneSetup` directly from the shell; do not duplicate the predicate)
- Modify: `app/admin/account/page.tsx`
- Modify: `components/admin/PushEnableStrip.tsx`
- Modify: `lib/admin/adminGate.test.ts` only if you add a wrapper; otherwise add `lib/bookslot/phoneSetupGate.test.ts` **only if** you extract a shell helper — default is no extra file; shell uses Task 1 functions.

**Interfaces:**
- Consumes: `shouldAutoOpenPhoneSetup`, `readPhoneSetupSkipped`, `isPhoneSetupComplete`, `isPhoneSetupPath`, `isStandaloneDisplay`
- Produces: calendar auto-replace; account card; strip “Show steps”

- [ ] **Step 1: Write failing tests for strip href helper**

Add to `lib/bookslot/phoneSetup.test.ts`:

```ts
import { phoneSetupGuideHref } from "./phoneSetup";

describe("phoneSetupGuideHref", () => {
  it("opens the wizard from account", () => {
    expect(phoneSetupGuideHref()).toBe("/admin/phone-setup?from=account");
  });
});
```

And in `phoneSetup.ts`:

```ts
export function phoneSetupGuideHref(): string {
  return "/admin/phone-setup?from=account";
}
```

Do this TDD inside this task (add the function + test first, then wire UI).

- [ ] **Step 2: Run — expect FAIL** (missing export), then add the one-liner, re-run PASS.

- [ ] **Step 3: Wire AdminShell**

In `AdminShell`:

1. Change workspace fetch so publication is unknown until the request settles:

```ts
const [workspaceKnown, setWorkspaceKnown] = useState(false);
```

Keep `workspacePublished` but set `workspaceKnown` true in both `then` and `catch` of `fetchAdminWorkspace`. On `workspaceId` change, set `workspaceKnown` false before fetch.

2. New effect:

```ts
useEffect(() => {
  if (!mounted || platformRoute) return;
  if (isPhoneSetupPath(pathname)) return;
  const skipped = readPhoneSetupSkipped(window.localStorage);
  const permission =
    typeof Notification === "undefined" ? "unsupported" : Notification.permission;
  const setupComplete = isPhoneSetupComplete({
    standalone: isStandaloneDisplay(),
    permission,
  });
  if (
    shouldAutoOpenPhoneSetup({
      pathname,
      skipped,
      setupComplete,
      workspacePublished,
      workspaceKnown,
      platformRoute,
    })
  ) {
    router.replace("/admin/phone-setup");
  }
}, [mounted, pathname, platformRoute, workspaceKnown, workspacePublished, router]);
```

3. Render strip only when not on the setup path:

```ts
{isPhoneSetupPath(pathname) ? null : <PushEnableStrip />}
```

- [ ] **Step 4: Account card + strip link**

In `app/admin/account/page.tsx`, **above** the delete section, add a `glass-panel rounded-2xl p-6` card:

- h2: `phoneSetupStrings(locale).accountCardTitle`
- body: `accountCardBody`
- `Link` `btn-primary focus-ring min-h-11` to `phoneSetupGuideHref()` with `accountCardCta`

In `PushEnableStrip.tsx`, under the instruction line, add:

```tsx
<Link href={phoneSetupGuideHref()} className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline">
  {phoneSetupStrings(locale).stripShowSteps}
</Link>
```

Use `useAppLocale()` for `locale` or pass via existing `useBookslotTranslation` page — wizard strings are a separate catalog; import `phoneSetupStrings` + `useAppLocale`.

- [ ] **Step 5: Run tests + commit**

Run: `npx vitest run lib/bookslot/phoneSetup.test.ts lib/bookslot/phoneSetupCopy.test.ts lib/i18n/phone-setup-strings.test.ts lib/i18n/catalog-locale-integrity.test.ts lib/admin/adminGate.test.ts lib/bookslot/webPush.test.ts`

Expected: PASS

```bash
git add lib/bookslot/phoneSetup.ts lib/bookslot/phoneSetup.test.ts components/admin/AdminShell.tsx app/admin/account/page.tsx components/admin/PushEnableStrip.tsx
git commit -m "$(cat <<'EOF'
feat: open phone-setup after publish and from account

EOF
)"
```

---

## Self-review (plan vs spec)

| Spec requirement | Task |
|---|---|
| Full page `/admin/phone-setup` | 3 |
| Pick iPhone/Android; auto-skip picker on phones | 1 view machine + 3 wizard |
| Wrong Safari/Chrome/in-app gates including Telegram | 1 + 3 |
| Five install steps + SVG art | 3 |
| Later per-device localStorage | 1 + 3 |
| Laptop skip ≠ phone skip | 1 tests |
| Account re-open `?from=account` | 1 exit path + 4 card |
| Calendar auto-open after published | 4 |
| Keep PushEnableStrip + Show steps | 4 |
| Hide strip on setup page | 4 |
| Allow kinds: os-prompt / desktop / Settings | 1 + 3 |
| All APP_LOCALES, no Safari-tab push claim | 2 |
| No server changes | all |
