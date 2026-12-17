# Phone setup guide v2 — design

Date: 2026-12-17  
Repo: `bookslot_ui`  
Branch: `feat/phone-setup-guide-v2`  
Approved: iPhone Safari iOS 18 mockup (anonymized owner screenshots) + implement-now.

Supersedes the aunt-level copy and outline-SVG art in `2026-12-16-phone-setup-guide-design.md`. Persistence, auto-open, Account re-entry, and wrong-browser gates stay.

## Problem

The shipping `/admin/phone-setup` wizard talks down, repeats every label twice, names the wrong Safari control (old square-with-arrow toolbar), and uses cheap finger SVGs. Real iOS 18 Safari is: address-bar **☰** → **Поширити** → **Переглянути ще** → **На Початковий екран** → **Додати** (keep **Відкрити як вебпрограму** on).

## Goal

A 12/10 install guide: adult copy, real OS labels, iPhone steps look like the real UI, one Google-search escape hatch if a control is missing.

## Out of scope

- Native App Store / Play apps
- Server / Web Push protocol
- Guest storefront guide
- Platform-admin `/admin/platform/*`
- Auto-open / skip / Account entry behavior (keep)

## Decisions

| Topic | Decision |
|---|---|
| iPhone install | **4 screens**, one tap each, **anonymized real screenshots** with gold outline on the control |
| Android install | Same wizard chrome, **3 screens** (⋮ → Add to Home screen / Install app → Add / Install). No owner Android photos; high-fidelity Chrome mock, not finger SVGs |
| Standalone + permission | Skip install; existing **Allow** screen (`os-prompt` / Settings recovery) |
| OS labels | Bookslot UI language; current iOS 18 / Chrome. Chrome names both **Add to Home screen** and **Install app** |
| Safari emphasis | Persistent banner on every iPhone install / wrong-browser screen |
| Help | One button every install, wrong-browser, and Allow screen. `https://www.google.com/search?q=` with OS-specific “install web app to home screen” query |
| Contacts in art | Never ship owner photos or names. Generic avatars only |
| URL in art | `bookslot.online` |
| Copy | Adult, no repeats, no “tap one big button”, no feminine “ти натиснула”. Ukrainian quality bar |
| Persistence | Unchanged: `bookslot.phoneSetup.skipped`, auto-open calendar after publish, `?from=account` |

## Screens

### Pick (desktop / unknown)

Two large buttons: iPhone / Android. Body: which phone — we show that OS only. No baby talk.

### Wrong browser / in-app

Keep gates. Banner: iPhone must be **Safari**; Android must be **Chrome**. Help button uses that OS’s search query.

### iPhone Safari — 4 steps

Gold outline is **baked into the PNG** (not a CSS overlay that clips).

1. **Поширити** — Address bar ☰ next to `bookslot.online`, then **Поширити**. Art: `ios-1-share.png`.
2. **Переглянути ще** — Bottom-row down-chevron. Without it, **На Початковий екран** is often hidden. Art: `ios-2-see-more.png`.
3. **На Початковий екран** — Last row in the expanded list, plus-in-square. Art: `ios-3-home-screen.png`.
4. **Додати** — Blue top-right. Leave **Відкрити як вебпрограму** on. Then open the Bookslot icon, sign in, allow notifications. Art: `ios-4-add.png`. Last-step CTA: **Готово** → existing Done screen.

### Android Chrome — 3 steps

1. Three dots, top right in Chrome.
2. **Додати на головний екран** or **Установити програму**.
3. **Додати** or **Установити**. Then open the icon, sign in, allow notifications. CTA **Готово**.

### Allow (standalone only)

Unchanged behavior: `os-prompt` calls `ensureAdminPushSubscription`; denied → Settings path, gender-neutral.

### Done

Short confirmation. Open calendar.

## Help search

`phoneSetupHelpSearchUrl({ platform, locale })` → Google.

Ukrainian:

- iOS: `як встановити веб-додаток на початковий екран iPhone Safari`
- Android: `як встановити веб-додаток на головний екран Android Chrome`

English:

- iOS: `how to add a web app to the Home Screen iPhone Safari`
- Android: `how to install a web app on the home screen Android Chrome`

Other locales: equivalent in that language + `iPhone Safari` / `Android Chrome`. `target="_blank"` `rel="noopener noreferrer"`.

## Step model

```ts
type PhoneSetupInstallStep =
  | "share-or-menu"
  | "see-more"      // iOS only
  | "add-to-home"
  | "confirm-add"
  | "allow";        // standalone / recovery only; not in the Safari/Chrome install list
```

`phoneSetupInstallSteps("ios")` → `share-or-menu`, `see-more`, `add-to-home`, `confirm-add`  
`phoneSetupInstallSteps("android")` → `share-or-menu`, `add-to-home`, `confirm-add`  
Standalone `initialPhoneSetupView` still jumps to `allow` (append `allow` to the list for that view’s `total`, or treat Allow as its own view). Prefer: install lists as above; when standalone, view is `{ kind: "step", step: "allow", index: 0, total: 1 }`.

## Copy (Ukrainian source)

Exact UK strings for install:

- `safariBanner`: `Лише Safari на iPhone / iPad. Chrome, Telegram чи Instagram цього меню не дають.`
- `helpCta`: `Не виходить? Знайти в Google`
- `stepShareTitle`: `Поширити`
- `stepShareBody`: `У рядку адреси Safari натисни ☰ біля bookslot.online, потім «Поширити».`
- `stepIosSeeMoreTitle`: `Переглянути ще`
- `stepIosSeeMoreBody`: `У нижньому ряду іконок — стрілка вниз. Без цього «На Початковий екран» часто не видно.`
- `stepIosAddTitle`: `На Початковий екран`
- `stepIosAddBody`: `Останній пункт розгорнутого списку. Іконка — квадрат із плюсом.`
- `stepIosConfirmTitle`: `Додати`
- `stepIosConfirmBody`: `Синя кнопка справа вгорі. «Відкрити як вебпрограму» лиши увімкненим. Далі відкрий іконку Bookslot, увійди в кабінет і дозволь сповіщення.`
- `finishCta`: `Готово`
- Deny copy: drop «Ти натиснула». Use «Сповіщення вимкнені.» + Settings path.

English Share/See More/Add to Home Screen/Add must match iOS 18 English. Do not keep “square with the arrow up” as the primary iPhone instruction.

## Architecture

UI-only. No `bookslot_server`.

| Unit | Responsibility |
|---|---|
| `lib/bookslot/phoneSetup.ts` | Surfaces, step lists (iOS 4 / Android 3), skip I/O, auto-open, allow-kind |
| `lib/bookslot/phoneSetupHelp.ts` | Google URL builder |
| `lib/bookslot/phoneSetupCopy.ts` | Screen title/body/art + help |
| `lib/i18n/phone-setup-strings.ts` | All `APP_LOCALES` |
| `public/phone-setup/ios-*.png` | Anonymized iPhone art |
| `components/admin/phoneSetup/PhoneSetupArt.tsx` | `<img>` for iOS steps; Chrome mock for Android |
| `components/admin/phoneSetup/PhoneSetupWizard.tsx` | Machine + banner + help |

Visual: keep `glass-panel-strong`, `rounded-[1.75rem]`, `btn-primary` / `btn-ghost` / `btn-secondary`, `min-h-11`, `focus-ring`. Screenshot column ~320px, gold outline already in the PNG.

## Testing

Pure vitest.

- iOS steps: 4, includes `see-more`, excludes `allow`
- Android steps: 3, no `see-more`
- Standalone initial view: `allow`
- Help URLs: Google + encoded query; iOS query contains Safari; Android contains Chrome
- Catalog: every locale every key; Latin no Cyrillic; `pl` ≠ `uk`
- Copy: iOS bodies do not teach the old bottom-toolbar Share square as the only path; UK uses Поширити / Переглянути ще / На Початковий екран / Додати
- No Safari-tab lock-screen alert claims
