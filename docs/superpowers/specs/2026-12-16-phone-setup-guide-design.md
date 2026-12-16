# Phone setup guide — design

Date: 2026-12-16  
Repo: `bookslot_ui`  
Approved in session: post-publish first calendar visit; skip allowed; repeat from Account; full iPhone/Android paths even on desktop; aunt-level tap-by-tap.

## Problem

Salon owners need lock-screen alerts for new bookings. On iPhone that **only** works after Safari → Add to Home Screen → open that icon (iOS 16.4+). On Android they should install Chrome’s Home Screen / Install-app shortcut so Bookslot looks like a real app.

Today `PushEnableStrip` is one short banner. An owner with no phone skill will not find Share, Add to Home Screen, or Allow.

## Goal

After the salon is published, the first visit to the calendar opens a full-page guide so a person with zero phone experience can:

1. Put Bookslot on the Home Screen (iPhone or Android).
2. Turn on notifications.
3. Skip and do it later from Account.

Success: they can follow only the pictures and one sentence per screen, without a helper in the room.

## Out of scope

- Native App Store / Google Play apps
- Server or Web Push protocol changes
- SMS
- Blocking the product without Skip
- Guest / public storefront install guide
- Platform-admin `/admin/platform/*` (no salon)

## Decisions

| Topic | Decision |
|---|---|
| Form | Full page `/admin/phone-setup` inside `AdminShell` (nav stays) |
| First auto-open | After salon **published**, first `/admin/calendar` visit on this device |
| Desktop | Two huge buttons iPhone / Android; steps are a reading guide; hint that taps happen on the phone |
| Phone | Skip the picker: iPhone starts iPhone steps (quiet “This is Android”); Android the reverse |
| Skip | “Later” on every screen → calendar. Remembered **per device** in `localStorage` |
| Other devices | Skip on a laptop does **not** hide the guide on the phone |
| Account | Always reopen the same page (`?from=account`), even after skip or success |
| Calendar strip | Keep `PushEnableStrip`. Add “Show steps” → `/admin/phone-setup?from=account` |
| Trap | Other admin nav items are not intercepted. Next calendar visit re-opens the guide until skip/complete |
| Pictures | Large SVG callouts of the real button shapes, not iOS/Android screenshots |
| iOS truth | Never claim lock-screen push from a Safari **tab** |
| Last step | If already in a capable PWA: real `Notification.requestPermission`. If desktop / Safari tab: tell them to open the icon. If denied: Settings path |
| Telegram | Treat as in-app browser (extend `isInAppBrowser`) |

## Screens

### 1. Pick phone

Shown when platform is unknown (desktop, or user tapped the switcher).

- Title: put Bookslot on the phone
- Two `min-h-11` (prefer much larger) buttons: **iPhone** / **Android**
- Later (ghost)

### 2. Wrong browser / in-app (before install steps)

| Surface | Screen |
|---|---|
| iPhone Safari tab | Skip this gate; install steps |
| iPhone Chrome / Firefox / Edge / DuckDuckGo | Not Safari → Share → Open in Safari (or paste URL into Safari app) |
| iPhone Instagram / Facebook / Telegram / WebView | Open in Safari via … or Safari icon |
| Android Chrome (not standalone) | Skip this gate; install steps |
| Android Samsung / other / DuckDuckGo | Open in Chrome |
| Android in-app | … → Open in Chrome |
| Desktop | No gate; `desktopHint` on every install step |
| Already standalone | Skip install steps; go to Allow (or Done if permission already granted) |

Do not advance past this gate until the runtime is Safari-on-iOS or Chrome-on-Android (or desktop reading mode). Desktop reading mode **is** allowed to tap Next through install steps.

### 3. Install steps (one action per screen)

**iPhone (Safari):**

1. Tap Share (square, arrow up). iPhone: bottom. iPad: top. Note: iOS 16.4+.
2. Scroll. Tap Add to Home Screen (localized OS label in copy).
3. Tap Add (top right).
4. Open the Bookslot icon on the Home Screen. Next step **only** from that icon.
5. Allow notifications.

**Android (Chrome):**

1. Tap the three dots (top right).
2. Tap Add to Home screen **or** Install app (both valid).
3. Tap Add / Install.
4. Open the Bookslot icon.
5. Allow notifications.

Back + Next + Later on every step. Quiet switcher at the bottom to the other OS.

### 4. Done

Short confirmation. Primary: Open calendar (also writes skipped/dismissed for **this** device so the laptop does not loop).

## Persistence

Key: `bookslot.phoneSetup.skipped` in `localStorage` (`"1"`).

- Later → write skipped, go `/admin/calendar`
- Done / Open calendar on this device → write skipped (same: this computer is finished with the auto-open)
- Real **complete** (do not auto-open even without skipped): `standalone` display **and** notification permission `granted`
- `?from=account` ignores skipped for showing the wizard
- Exit path: `/admin/account` when `from=account`, otherwise `/admin/calendar` (`phoneSetupExitPath`)

Not on the server. Not `sessionStorage`.

## Auto-open gate

`shouldAutoOpenPhoneSetup`:

- `pathname` is `/admin/calendar` (query allowed)
- workspace **known** and `published === true`
- not a platform route
- not `setupComplete`
- not `skipped`
- not `from=account` (irrelevant on calendar)

Wait for workspace fetch. If fetch fails, do **not** auto-open.

`publishedPlatformAdminUrl` stays `/admin/calendar`. The calendar gate is the single auto-open.

Hide `PushEnableStrip` on `/admin/phone-setup`.

## Architecture

UI-only. No `bookslot_server` changes.

| Unit | Responsibility |
|---|---|
| `lib/bookslot/inAppBrowser.ts` | Also detect Telegram (`Telegram`) |
| `lib/bookslot/phoneSetup.ts` | Surfaces, default platform, step lists, skip I/O, auto-open, allow-kind |
| `lib/i18n/phone-setup-strings.ts` | All `APP_LOCALES`; register in catalog integrity test |
| `components/admin/phoneSetup/PhoneSetupArt.tsx` | SVG callouts per step |
| `components/admin/phoneSetup/PhoneSetupWizard.tsx` | Screen machine + copy + Allow |
| `app/admin/phone-setup/page.tsx` | Client page |
| `components/admin/AdminShell.tsx` | Calendar → phone-setup replace; hide strip on this path |
| `app/admin/account/page.tsx` | Card linking to the guide |
| `components/admin/PushEnableStrip.tsx` | “Show steps” link |

Reuse `webPushRuntimeKind`, `isStandaloneDisplay`, `ensureAdminPushSubscription`. Do not duplicate UA iOS/Safari detection; import from `webPush.ts` / `inAppBrowser.ts`.

Visual: `glass-panel-strong`, `rounded-[1.75rem]`, `btn-primary`, `btn-ghost`, `btn-secondary`, `min-h-11`, `focus-ring`, accent `var(--accent)` only. No tooltips, no new modal system.

## Initial view

`initialPhoneSetupView`:

- `setupComplete` → `done`
- no platform (desktop, no override) → `pick`
- wrong-browser / in-app → `wrong-browser`
- already standalone → `allow` step (or `done` if permission granted)
- else first install step

## Allow kind

`phoneSetupAllowKind({ surface, permission })`:

- `os-prompt` — runtime can request permission now (`ios-standalone`, `android-chrome`, `android-standalone`) and permission is `default`
- `settings-recovery` — permission `denied`
- `open-on-phone` — desktop, iOS Safari tab, wrong-browser, in-app

`os-prompt` CTA calls `ensureAdminPushSubscription(workspaceId, { requestPermission: true })`. Enabled only if granted **and** subscribe ok (existing `shouldTreatPushAsEnabled`).

## Copy rules

- Aunt-level: one action per sentence. Name the button. No jargon (PWA, Web Push, VAPID).
- Ukrainian is the quality bar. Every `APP_LOCALES` entry is a real translation (not a copy of `uk`). Latin locales must not contain Cyrillic (catalog integrity).
- iOS body must not say alerts work from the Safari tab.
- OS labels in the owner’s UI language: e.g. uk «На екран Додому», en “Add to Home Screen”.

Canonical English + Ukrainian strings live in the implementation plan and `phone-setup-strings.ts`. Keys:

`title, later, back, next, doneCta, pickTitle, pickBody, pickIphone, pickAndroid, switchToIphone, switchToAndroid, wrongIosTitle, wrongIosBody, wrongIosAction, inAppIosTitle, inAppIosBody, inAppIosAction, wrongAndroidTitle, wrongAndroidBody, wrongAndroidAction, inAppAndroidTitle, inAppAndroidBody, inAppAndroidAction, desktopHint, iosNote, stepShareTitle, stepShareBody, stepIosAddTitle, stepIosAddBody, stepIosConfirmTitle, stepIosConfirmBody, stepOpenIconTitle, stepOpenIconBody, stepAllowTitle, stepAllowBody, stepAllowCta, stepAllowDesktopBody, stepAllowDeniedIosBody, stepAllowDeniedAndroidBody, stepAndroidMenuTitle, stepAndroidMenuBody, stepAndroidAddTitle, stepAndroidAddBody, stepAndroidConfirmTitle, stepAndroidConfirmBody, doneTitle, doneBody, accountCardTitle, accountCardBody, accountCardCta, stripShowSteps`

## Testing

Pure vitest (no Testing Library in this repo).

- Telegram UA → in-app
- Surface matrix: iPhone Safari / Chrome / Instagram / Telegram; Android Chrome / Samsung / in-app; Mac Safari desktop; iPhone Safari standalone
- Auto-open true only for published + calendar + not skipped + not complete
- Skip on storage A does not affect storage B
- `from=account` does not auto-open; wizard still renders
- `phoneSetupAllowKind` for standalone default / denied / desktop
- Catalog: every locale every key non-empty; Latin locales no Cyrillic; `pl` ≠ `uk`; `pt-BR` ≠ `es`
- Copy tests: iOS bodies do not claim Safari-tab lock-screen alerts

## Error handling

- `localStorage` throws → treat as not skipped (show guide); Later no-ops storage
- Workspace fetch fail → no auto-open
- Subscribe fail after Allow → stay on allow step, use existing failed meaning (retry CTA), do not mark complete
- Permission denied → switch allow body to Settings recovery, no looping OS prompt
