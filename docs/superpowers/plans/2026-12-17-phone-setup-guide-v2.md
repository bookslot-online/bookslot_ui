# Phone setup guide v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the aunt-level phone-setup wizard with adult copy, iOS 18-accurate Safari steps (anonymized real screenshots), Android Chrome steps, and a Google help search.

**Architecture:** Keep the existing `/admin/phone-setup` machine, skip storage, and auto-open. Change install step lists (iOS 4 / Android 3), map copy+art per step, bake gold outlines into iOS PNGs, add `phoneSetupHelpSearchUrl`.

**Tech Stack:** Next.js App Router, React client wizard, vitest, existing `glass-panel-strong` / `btn-*` tokens.

## Global Constraints

- Ukrainian is the quality bar. Every `APP_LOCALES` entry is a real translation (not a copy of `uk`). Latin locales must not contain Cyrillic.
- iOS install labels in UK: «Поширити», «Переглянути ще», «На Початковий екран», «Додати». Do not teach the old bottom-toolbar Share square as the iPhone path.
- Help: one button, `https://www.google.com/search?q=` + OS-specific “install web app to home screen” query. iOS query includes `Safari`; Android includes `Chrome`.
- iOS art: anonymized screenshots only. No owner contact photos or names.
- URL in copy/art: `bookslot.online`.
- No “ти натиснула” / “tap one big button”. Gender-neutral deny copy.
- Persistence, auto-open, Account `?from=account`, wrong-browser gates, `ensureAdminPushSubscription` on Allow: keep.
- UI-only. No `bookslot_server`.
- Tests: vitest. TDD. No Testing Library.
- Work from: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/phone-setup-guide-v2`

## File structure

- Modify: `lib/bookslot/phoneSetup.ts` — platform step lists; standalone Allow as `total: 1`
- Create: `lib/bookslot/phoneSetupHelp.ts` — Google URL
- Modify: `lib/i18n/phone-setup-strings.ts` + tests
- Modify: `lib/bookslot/phoneSetupCopy.ts` + tests
- Create: `public/phone-setup/ios-1-share.png` … `ios-4-add.png` (copy from already-anonymized sources below)
- Modify: `components/admin/phoneSetup/PhoneSetupArt.tsx`
- Modify: `components/admin/phoneSetup/PhoneSetupWizard.tsx`
- Modify: `lib/bookslot/phoneSetup.test.ts`

Anonymized PNG sources (copy, do not commit the brainstorm originals with faces):

- `/Users/s4mdeveloper/git/bookslot_ui/.superpowers/brainstorm/91165-1797493183/content/ios-anon-1.png`
- `…/ios-anon-2.png`
- `…/ios-anon-3.png`
- `…/ios-anon-4.png`

---

### Task 1: Step lists and Google help URL

**Files:**
- Modify: `lib/bookslot/phoneSetup.ts`
- Create: `lib/bookslot/phoneSetupHelp.ts`
- Create: `lib/bookslot/phoneSetupHelp.test.ts`
- Modify: `lib/bookslot/phoneSetup.test.ts`

**Interfaces:**
- Consumes: existing `PhoneSetupPlatform`, `PhoneSetupView`
- Produces: `phoneSetupInstallSteps(platform)` iOS = 4 steps including `see-more`; Android = 3; `allow` not in install lists. `phoneSetupHelpSearchUrl({ platform, locale })`. Standalone initial view `{ step: "allow", index: 0, total: 1 }`.

- [ ] **Step 1: Write the failing tests**

In `lib/bookslot/phoneSetup.test.ts` replace the install-steps describe with:

```ts
describe("phoneSetupInstallSteps", () => {
  it("uses four iOS Safari steps including see-more, without allow", () => {
    expect(phoneSetupInstallSteps("ios")).toEqual([
      "share-or-menu",
      "see-more",
      "add-to-home",
      "confirm-add",
    ]);
  });

  it("uses three Android Chrome steps, without see-more or allow", () => {
    expect(phoneSetupInstallSteps("android")).toEqual([
      "share-or-menu",
      "add-to-home",
      "confirm-add",
    ]);
  });

  it("returns a copy so callers cannot mutate the module list", () => {
    const steps = phoneSetupInstallSteps("ios");
    steps.pop();
    expect(phoneSetupInstallSteps("ios")).toHaveLength(4);
    expect(phoneSetupInstallSteps("android")).toHaveLength(3);
  });
});
```

Change the Safari start total from 5 to 4, Android override total from 5 to 3, standalone allow to `{ kind: "step", platform: "ios", step: "allow", index: 0, total: 1 }`.

Create `lib/bookslot/phoneSetupHelp.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { phoneSetupHelpSearchUrl } from "./phoneSetupHelp";

describe("phoneSetupHelpSearchUrl", () => {
  it("opens Google with an iPhone Safari install query", () => {
    const url = phoneSetupHelpSearchUrl({ platform: "ios", locale: "uk" });
    expect(url.startsWith("https://www.google.com/search?q=")).toBe(true);
    const q = decodeURIComponent(new URL(url).searchParams.get("q") ?? "");
    expect(q).toBe("як встановити веб-додаток на початковий екран iPhone Safari");
  });

  it("opens Google with an Android Chrome install query", () => {
    const q = decodeURIComponent(
      new URL(phoneSetupHelpSearchUrl({ platform: "android", locale: "uk" })).searchParams.get("q") ?? "",
    );
    expect(q).toBe("як встановити веб-додаток на головний екран Android Chrome");
  });

  it("uses English queries for en", () => {
    const q = decodeURIComponent(
      new URL(phoneSetupHelpSearchUrl({ platform: "ios", locale: "en" })).searchParams.get("q") ?? "",
    );
    expect(q).toBe("how to add a web app to the Home Screen iPhone Safari");
  });
});
```

- [ ] **Step 2: Run tests, expect FAIL**

Run: `npm test -- lib/bookslot/phoneSetup.test.ts lib/bookslot/phoneSetupHelp.test.ts`

Expected: FAIL (`see-more` missing, help module missing, totals still 5).

- [ ] **Step 3: Minimal implementation**

In `phoneSetup.ts` extend the step union with `"see-more"`. Split lists:

```ts
const IOS_INSTALL_STEPS: PhoneSetupInstallStep[] = [
  "share-or-menu",
  "see-more",
  "add-to-home",
  "confirm-add",
];
const ANDROID_INSTALL_STEPS: PhoneSetupInstallStep[] = [
  "share-or-menu",
  "add-to-home",
  "confirm-add",
];

export function phoneSetupInstallSteps(platform: PhoneSetupPlatform): PhoneSetupInstallStep[] {
  return [...(platform === "ios" ? IOS_INSTALL_STEPS : ANDROID_INSTALL_STEPS)];
}
```

In `initialPhoneSetupView`, when standalone:

```ts
return { kind: "step", platform, step: "allow", index: 0, total: 1 };
```

Create `lib/bookslot/phoneSetupHelp.ts`:

```ts
import type { PhoneSetupPlatform } from "./phoneSetup";

const QUERIES: Record<string, Record<PhoneSetupPlatform, string>> = {
  uk: {
    ios: "як встановити веб-додаток на початковий екран iPhone Safari",
    android: "як встановити веб-додаток на головний екран Android Chrome",
  },
  en: {
    ios: "how to add a web app to the Home Screen iPhone Safari",
    android: "how to install a web app on the home screen Android Chrome",
  },
  ru: {
    ios: "как установить веб-приложение на экран Домой iPhone Safari",
    android: "как установить веб-приложение на главный экран Android Chrome",
  },
  de: {
    ios: "Web-App auf den Home-Bildschirm legen iPhone Safari",
    android: "Web-App auf den Startbildschirm installieren Android Chrome",
  },
  fr: {
    ios: "ajouter une application web sur l'écran d'accueil iPhone Safari",
    android: "installer une application web sur l'écran d'accueil Android Chrome",
  },
  es: {
    ios: "añadir una web app a la pantalla de inicio iPhone Safari",
    android: "instalar una web app en la pantalla de inicio Android Chrome",
  },
  "pt-BR": {
    ios: "adicionar um web app à tela inicial iPhone Safari",
    android: "instalar um web app na tela inicial Android Chrome",
  },
  cs: {
    ios: "jak přidat webovou aplikaci na plochu iPhone Safari",
    android: "jak nainstalovat webovou aplikaci na plochu Android Chrome",
  },
  pl: {
    ios: "jak dodać aplikację webową do ekranu początkowego iPhone Safari",
    android: "jak zainstalować aplikację webową na ekranie głównym Android Chrome",
  },
};

export function phoneSetupHelpSearchUrl(input: { platform: PhoneSetupPlatform; locale: string }): string {
  const byLocale = QUERIES[input.locale] ?? QUERIES.en;
  const q = byLocale[input.platform];
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}
```

- [ ] **Step 4: Run tests, expect PASS**

Run: `npm test -- lib/bookslot/phoneSetup.test.ts lib/bookslot/phoneSetupHelp.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/bookslot/phoneSetup.ts lib/bookslot/phoneSetup.test.ts lib/bookslot/phoneSetupHelp.ts lib/bookslot/phoneSetupHelp.test.ts
git commit -m "$(cat <<'EOF'
fix: split iOS and Android phone-setup steps and add Google help URLs

EOF
)"
```

---

### Task 2: Adult copy and real OS labels

**Files:**
- Modify: `lib/i18n/phone-setup-strings.ts`
- Modify: `lib/i18n/phone-setup-strings.test.ts`

**Interfaces:**
- Consumes: Task 1 step ids
- Produces: `PhoneSetupCopy` with `safariBanner`, `helpCta`, `stepIosSeeMoreTitle`, `stepIosSeeMoreBody`, `finishCta`. UK Share = Поширити. Remove dependence on `stepOpenIcon*` (keep keys if needed for catalog, or delete them and update KEYS — **delete unused open-icon keys**).

- [ ] **Step 1: Write the failing copy tests**

Replace the Ukrainian quality-bar assertions in `phone-setup-strings.test.ts`:

```ts
it("keeps Ukrainian as the quality bar and English independent", () => {
  const uk = phoneSetupStrings("uk");
  const en = phoneSetupStrings("en");
  expect(uk.stepShareTitle).toBe("Поширити");
  expect(uk.stepIosSeeMoreTitle).toBe("Переглянути ще");
  expect(uk.stepIosAddTitle).toBe("На Початковий екран");
  expect(uk.stepIosConfirmTitle).toBe("Додати");
  expect(uk.helpCta).toBe("Не виходить? Знайти в Google");
  expect(uk.safariBanner).toMatch(/Safari/);
  expect(uk.stepShareBody).toMatch(/bookslot\.online/);
  expect(uk.stepShareBody.toLowerCase()).not.toMatch(/квадрат зі стрілкою вгору/);
  expect(uk.stepAllowDeniedIosBody.toLowerCase()).not.toMatch(/натиснула/);
  expect(en.stepShareTitle).toBe("Share");
  expect(en.stepIosSeeMoreTitle).toBe("See More");
  expect(en.later).toBe("Later");
});
```

Add `safariBanner`, `helpCta`, `stepIosSeeMoreTitle`, `stepIosSeeMoreBody`, `finishCta` to `KEYS`. Remove `iosNote`, `stepOpenIconTitle`, `stepOpenIconBody` from the type and KEYS. Update the Safari-tab test blob to use `stepIosConfirmBody` + `doneBody` + `stepAllowBody` instead of `stepOpenIconBody`.

- [ ] **Step 2: Run, expect FAIL** (missing keys / old Share copy)

Run: `npm test -- lib/i18n/phone-setup-strings.test.ts`

- [ ] **Step 3: Update every locale**

Add the new fields. Canonical UK (must match exactly):

```
safariBanner: "Лише Safari на iPhone / iPad. Chrome, Telegram чи Instagram цього меню не дають."
helpCta: "Не виходить? Знайти в Google"
finishCta: "Готово"
stepShareTitle: "Поширити"
stepShareBody: "У рядку адреси Safari натисни ☰ біля bookslot.online, потім «Поширити»."
stepIosSeeMoreTitle: "Переглянути ще"
stepIosSeeMoreBody: "У нижньому ряду іконок — стрілка вниз. Без цього «На Початковий екран» часто не видно."
stepIosAddTitle: "На Початковий екран"
stepIosAddBody: "Останній пункт розгорнутого списку. Іконка — квадрат із плюсом."
stepIosConfirmTitle: "Додати"
stepIosConfirmBody: "Синя кнопка справа вгорі. «Відкрити як вебпрограму» лиши увімкненим. Далі відкрий іконку Bookslot, увійди в кабінет і дозволь сповіщення."
stepAllowDeniedIosBody: "Сповіщення вимкнені. Відкрий Налаштування → Сповіщення → Bookslot → дозволити сповіщення."
stepAllowDeniedAndroidBody: "Сповіщення вимкнені. Відкрий Налаштування → Програми → Bookslot → Сповіщення → дозволити."
```

Canonical EN:

```
safariBanner: "Safari only on iPhone / iPad. Chrome, Telegram, or Instagram will not show this menu."
helpCta: "Can't find it? Search on Google"
finishCta: "Done"
stepShareTitle: "Share"
stepShareBody: "In Safari's address bar, tap ☰ next to bookslot.online, then Share."
stepIosSeeMoreTitle: "See More"
stepIosSeeMoreBody: "Bottom row of icons — the down arrow. Without it, Add to Home Screen is often hidden."
stepIosAddTitle: "Add to Home Screen"
stepIosAddBody: "Last item in the expanded list. The icon is a square with a plus."
stepIosConfirmTitle: "Add"
stepIosConfirmBody: "Blue button, top right. Leave Open as Web App on. Then open the Bookslot icon, sign in, and allow notifications."
```

Translate the other 7 locales for real. Shorten pickBody (no “tap one big button”). Android titles: keep real Chrome labels (UK «Додати на головний екран» / «Установити програму»).

- [ ] **Step 4: Run `npm test -- lib/i18n/phone-setup-strings.test.ts lib/i18n/catalog-locale-integrity.test.ts` — PASS**

- [ ] **Step 5: Commit** `fix: rewrite phone-setup copy for iOS 18 labels`

---

### Task 3: Art mapping and iOS screenshots

**Files:**
- Create: `public/phone-setup/ios-1-share.png` (copy ios-anon-1.png)
- Create: `public/phone-setup/ios-2-see-more.png`
- Create: `public/phone-setup/ios-3-home-screen.png`
- Create: `public/phone-setup/ios-4-add.png`
- Modify: `lib/bookslot/phoneSetupCopy.ts`
- Modify: `lib/bookslot/phoneSetupCopy.test.ts`
- Modify: `components/admin/phoneSetup/PhoneSetupArt.tsx`

**Interfaces:**
- Consumes: Task 1 step ids; Task 2 copy keys
- Produces: `phoneSetupStepCopy` maps `see-more` → ios see-more copy + art `ios-see-more`. `PhoneSetupArt` renders `<img src="/phone-setup/ios-N-….png">` for iOS step arts. Android keeps a Chrome-looking mock (not finger SVGs).

- [ ] **Step 1: Failing tests** for see-more mapping and ios confirm art id:

```ts
it("uses See More copy for the iOS see-more step", () => {
  const uk = phoneSetupStrings("uk");
  const screen = phoneSetupStepCopy(
    uk,
    { kind: "step", platform: "ios", step: "see-more", index: 1, total: 4 },
    "open-on-phone",
  );
  expect(screen.title).toBe("Переглянути ще");
  expect(screen.art).toBe("ios-see-more");
});
```

Update existing tests: iOS share art `ios-share`; totals 4; allow index 0 total 1 is not required here.

- [ ] **Step 2: Run FAIL**

- [ ] **Step 3: Copy PNGs and implement art**

```bash
mkdir -p public/phone-setup
cp /Users/s4mdeveloper/git/bookslot_ui/.superpowers/brainstorm/91165-1797493183/content/ios-anon-1.png public/phone-setup/ios-1-share.png
cp /Users/s4mdeveloper/git/bookslot_ui/.superpowers/brainstorm/91165-1797493183/content/ios-anon-2.png public/phone-setup/ios-2-see-more.png
cp /Users/s4mdeveloper/git/bookslot_ui/.superpowers/brainstorm/91165-1797493183/content/ios-anon-3.png public/phone-setup/ios-3-home-screen.png
cp /Users/s4mdeveloper/git/bookslot_ui/.superpowers/brainstorm/91165-1797493183/content/ios-anon-4.png public/phone-setup/ios-4-add.png
```

Extend `PhoneSetupArtId` with `ios-share` | `ios-see-more` | `ios-home-screen` | `ios-add`. Render:

```tsx
const IOS_SRC: Partial<Record<PhoneSetupArtId, string>> = {
  "ios-share": "/phone-setup/ios-1-share.png",
  "ios-see-more": "/phone-setup/ios-2-see-more.png",
  "ios-home-screen": "/phone-setup/ios-3-home-screen.png",
  "ios-add": "/phone-setup/ios-4-add.png",
};
```

`<img src={…} alt="" className="mx-auto w-full max-w-[320px] rounded-[28px] shadow-lg" />`

Map iOS steps in `phoneSetupCopy.ts`. Android `share-or-menu` → `menu`, `add-to-home` → `add-to-home`, `confirm-add` → `confirm`. Replace finger SVGs for those Android ids with a tighter Chrome mock (dark sheet, three dots / list row / Add button) — still SVG/HTML, not photos.

- [ ] **Step 4: Tests PASS** `npm test -- lib/bookslot/phoneSetupCopy.test.ts`

- [ ] **Step 5: Commit** `feat: add anonymized iOS Safari screenshots to phone-setup`

---

### Task 4: Wizard chrome — banner, help, Done CTA

**Files:**
- Modify: `components/admin/phoneSetup/PhoneSetupWizard.tsx`
- Modify: `app/globals.css` only if a small `.phone-setup-shot` class is needed

**Interfaces:**
- Consumes: Task 1 URL helper, Task 2 `safariBanner` / `helpCta` / `finishCta`, Task 3 art
- Produces: Wizard shows Safari banner on iOS install + wrong-browser; Help opens Google in a new tab; last install step primary label is `finishCta` and advances to done (existing `onNext`).

- [ ] **Step 1: There is no component test runner. Add a pure helper test in `phoneSetupHelp.test.ts` is already done. For the wizard, implement directly then run `npm test` (full vitest) and `npx tsc --noEmit`.**

- [ ] **Step 2: Implement wizard**

- Import `phoneSetupHelpSearchUrl`.
- `currentPlatform` for help: `view.kind === "step" ? view.platform : currentPlatform ?? "ios"` (wrong-browser: ios surfaces → ios, android → android).
- Banner: show `copy.safariBanner` when `currentPlatform === "ios"` and view is step (not allow) or wrong-browser ios.
- Help `<a className="btn-secondary …" href={phoneSetupHelpSearchUrl({ platform, locale })} target="_blank" rel="noopener noreferrer">{copy.helpCta}</a>` on step, wrong-browser, and allow.
- Primary label: if last install step (`view.step === "confirm-add"`) use `copy.finishCta`; if allow + os-prompt use `stepAllowCta`; else `next`.
- Remove `iosNote` / `desktopHint` duplication if the banner covers it. Keep a one-line `desktopHint` on desktop only.
- Screenshot art already includes the gold outline — do not add a second CSS ring.

- [ ] **Step 3: `npm test` and `npx tsc --noEmit` PASS**

- [ ] **Step 4: Commit** `feat: restyle phone-setup wizard with Safari banner and Google help`

---

## Plan self-review

- Spec iOS 4 steps / Android 3 / Allow standalone / Google help / anonymized PNGs / adult copy: Tasks 1–4.
- No TBD.
- `see-more` and `phoneSetupHelpSearchUrl` names consistent across tasks.
