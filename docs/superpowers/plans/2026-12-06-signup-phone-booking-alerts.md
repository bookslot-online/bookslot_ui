# Bookslot: optional phone, login by phone, new-booking alerts, calendar deep-link + filters

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development.
> Subagents MUST use superpowers:test-driven-development (failing test first).
> Model: `cursor-grok-4.6-medium` only.

**Goal:** Optional verified phone at signup, first-class phone login, notify the salon admin of new PENDING bookings (email + web push, SMS fallback), calendar deep-link + New-first chip filters, cancel-with-optional-delete.

**Repos:**
- UI: `/Users/s4mdeveloper/git/bookslot_ui` (Next.js) branch `feat/signup-phone-booking-alerts`
- Server: `/Users/s4mdeveloper/git/bookslot_server` (Spring Boot) branch `feat/signup-phone-booking-alerts`

Work **in these paths** (no extra git worktrees). Do not commit `docs/DEPLOY-POKROKOVO-UA.md`. Never `git add -A`; stage only task files.

## Global Constraints

- Do **not** invent product copy in UI/backend components. Strings come from Task 1 copy files. If a string is missing, stop and add it to i18n — never hardcode Ukrainian or English in JSX/Java except interpolating placeholders.
- Do **not** invent a new visual language. Follow Task 2 visual spec: `glass-panel-strong`, `field-control`, `btn-primary` / `btn-secondary` / `btn-ghost`, `app-confirm-dialog`, `rounded-[1.75rem]`, muted helper, one accent primary.
- Nested visual rule: “Design this like a calm booking tool, not a dashboard full of widgets. Plenty of air, one accent, existing glass + pill language. If a control needs a tooltip to be understood, the control is wrong. Prefer chips, one helper line, and an obvious next button.”
- Audience: salon/business **admin**, not the guest. Never guilt the user for skipping phone.
- Locales: unique copy for **uk, en, cs, ru, de, fr**. Repo also has es, pt-BR, pl — follow existing alias pattern (`es`/`pt-BR` → en, `pl` → uk) unless a dedicated object already exists. Server `i18n/email_*.properties` must get keys for **all** files already present (uk, ru, en, de, fr, es, pt-BR, cs, pl).
- Reuse: RegisterForm, SequentialAccountVerification, AccountContactVerify, `buildRegisterPayload`, `loginIdentifier`, `phoneVerificationApi`, AuthServiceImpl, AdminCalendar, CalendarEventDialog, EmailTemplateService / I18nService, TransactionalSmsService. Do not rebuild auth, OTP, or calendar from scratch.
- Status values stay `PENDING | CONFIRMED | CANCELLED | NO_SHOW | BLOCKED`. Error codes stay (`PHONE_TAKEN`, `guest_phone_invalid`, etc.).
- New reservation = `PENDING`. Notify **workspace owner/admin(s)**, never the guest (do not expand guest notify).
- Channel policy: Email always (if admin email). Push always if subscription exists. SMS **only** when verified admin phone AND `app.notifications.sms.enabled=true` AND (no active push subscription OR push send failed). Default SMS flag **false** in dev.
- Never fail `requestReservation` if notifier/email/push/SMS throws. Log and continue. Reservation stays PENDING. Idempotent on reservation id.
- Deep link: `/admin/calendar?event={reservationId}&at={ISO}&filter=pending`. Logged-out → login `next=` via existing `safeNextPath`.
- Confirm booking: one tap PENDING→CONFIRMED. Cancel: extra dialog (keep / cancel in place / cancel+delete).
- Default chip: **New bookings** (PENDING) is first and visually primary. Notification links use `filter=pending`.
- Push: Web Push for Next admin PWA. Permission on **admin calendar/account**, never public salon site, never during register.
- Out of scope: guest notify expansion, BookingSheet redesign, mandatory phone, mock workspace notification log as a real channel.
- TDD. Commit per task on the feature branch. Compile Java after server changes (`IntelliJ-bundled mvn -o -DskipTests compile` if PATH lacks mvn). UI component edits rely on fast refresh unless middleware/config changed.

Copy table (source of truth after Task 1): `docs/superpowers/plans/2026-12-06-copy-table.md`  
Visual spec (after Task 2): `docs/superpowers/plans/2026-12-06-visual-spec.md`

---

### Task 1: Copy table + i18n files

**Files (UI):** `docs/superpowers/plans/2026-12-06-copy-table.md`, `lib/i18n/onboarding-strings.ts`, `lib/i18n/bookslotTranslations.ts`, tests (`lib/i18n/bookslotTranslations.test.ts`, onboarding strings tests if present)

**Files (Server):** `src/main/resources/i18n/email_{uk,en,cs,ru,de,fr,es,pt-BR,pl}.properties`

**You are the COPY AGENT.** Do not change React/Java behavior. Do not invent visual widgets.

Voice: short, calm, everyday **Ukrainian-first**, then the same meaning in every required locale. No hype, no emoji spam, no “exciting updates”, no legalese walls.

Rules:
- SMS: as few characters as possible. Service name + time. Prefer one SMS segment. Shape: `{Service} {dd.mm} {HH:mm}. Confirm: {link}` with placeholders `{service}`, `{date}`, `{time}`, `{link}`.
- Push: short title + one-line body. Title is the news. Body is the action.
- Email: greeting, what was booked, when, who (guest name/phone if present), one primary button.
- UI labels: 1–4 words. Helper: one sentence. Dialogs: title + one sentence + clear buttons.
- Phone verification why: we check the number so we can text you when someone books a service through Bookslot. Skipping is fine; they still get email and in-app push if those work.
- Never guilt the user for skipping phone.

Deliver:
1. Copy table markdown: key → locale → string covering **every** new string below.
2. Wire keys into existing i18n homes (type + every locale object that is not an alias).
3. Tests: new keys non-empty for uk,en,cs,ru,de,fr; Ukrainian register helper mentions notify/text/SMS meaning without guilt.

**Required keys (use these exact names):**

Onboarding (`onboarding-strings.ts`):
- `registerPhoneOptional` — label for optional phone (1–4 words)
- `registerPhoneHelper` — why we verify; skip is fine
- `registerPhoneSkip` — Skip (quiet)
- `phoneVerifySkip` — skip phone OTP step
- `phoneVerifySkipHint` — one sentence: still email + push

Auth (`t.auth.*`):
- Keep `identifier` meaning email/phone/login. Add `identifierPlaceholder` (country-friendly, include `+420` pattern already used)
- `identifierHint` — one sentence: sign in with email or phone

Admin calendar (`t.admin.*`):
- `filterNew` — New bookings (chip)
- `filterAll` — All
- `noNewReservations` — empty state for New
- `cancelBookingTitle`
- `cancelBookingBody` — about to cancel; can also remove from calendar now
- `cancelBookingKeep` — Back / keep
- `cancelBookingOnly` — Cancel booking (stays on calendar)
- `cancelAndRemove` — Cancel and remove
- Reuse existing `statusConfirmed`, `statusCancelled`, `statusNoShow`, `statusBlocked`, `confirm`, `cancel` where they still fit. If chip labels need shorter than `statusPending`, `filterNew` is the New chip.

Account / push (`t.account.*` or `t.admin.*` — pick one home and document it in the table):
- `pushEnableTitle`
- `pushEnableBody` — we can ping you here when someone books
- `pushEnableAllow` — primary
- `pushEnableLater` — quiet skip
- `pushEnabled` — short status

Server properties (all email_*.properties), keys:
- `newBooking.subject` — placeholders `{service}` `{when}`
- `newBooking.greeting`
- `newBooking.intro`
- `newBooking.serviceLabel`
- `newBooking.whenLabel`
- `newBooking.guestLabel`
- `newBooking.guestPhoneLabel`
- `newBooking.workspaceLabel`
- `newBooking.button` — Open in calendar
- `newBooking.sms` — `{service} {date} {time}. {link}` (tiny)
- `newBooking.pushTitle`
- `newBooking.pushBody`

- [ ] Write copy table markdown
- [ ] Add types + strings; no raw copy in components
- [ ] Tests for keys
- [ ] Commit UI: `feat: i18n copy for optional phone and booking alerts`
- [ ] Commit server: `feat: i18n templates for new-booking email sms push`

---

### Task 2: Visual spec only

**Files:** `docs/superpowers/plans/2026-12-06-visual-spec.md` in the UI repo only.

**You are the UX/UI VISUAL AGENT.** Do not write product sentences (reference Task 1 keys). Do not implement code.

Nested prompt to follow literally:
“Design this like a calm booking tool, not a dashboard full of widgets. Plenty of air, one accent, existing glass + pill language. If a control needs a tooltip to be understood, the control is wrong. Prefer chips, one helper line, and an obvious next button.”

Specify layout for:
1. Register phone field: `tel` inputMode, `+420` placeholder from copy, helper under field, primary submit unchanged, Skip as `btn-ghost` or text link — never a second primary.
2. Phone OTP step: primary Verify; Skip as quiet control; thumbs on mobile.
3. Login: **one field** (not tabs). `inputMode` text (or tel when value looks like a number — optional). Existing glass panel.
4. Calendar chips: horizontal wrap/scroll pill row; first chip New is the hero (accent filled); others ghost/outline. Small count on New if cheap.
5. Deep-link: event highlighted in grid; details dialog already open; no extra click.
6. Cancel dialog: extend `ConfirmDialog` / `app-confirm-dialog` — title, body, three actions: keep (secondary), cancel booking (danger), cancel+remove (ghost danger or second danger — one visual primary among destructives: cancel+remove is stronger destructive, cancel-only is secondary danger). Do not add a new modal system.
7. Push permission: first calendar visit or account — calm strip, not a blocking modal on load. One Allow primary, Later ghost.

- [ ] Write visual spec with class names and interaction notes
- [ ] Commit `docs: visual spec for phone signup and calendar alerts`

---

### Task 3: Server new-booking notifier (email + SMS policy)

**Files (server):** reservation service hook; new `BookslotNewBookingNotifier` (name may match package style); email template `templates/email/new-booking.html` + EmailTemplateService method; `app.notifications.sms.enabled` (default false in `application.yml` and test yml); tests including `BookslotReservationServiceTest`.

Behavior:
- After successful public `requestReservation`, notify workspace owner/admin(s) (find how workspace owner is stored — User id on workspace).
- Email always if admin has email. Use I18nService + velocity like password-reset. CTA URL: `{app.public-ui-origin or existing bookslot public URL}/admin/calendar?event={id}&at={startsAt ISO}&filter=pending`
- SMS via TransactionalSmsService only per policy: verified admin phone AND sms enabled AND (no push subscriptions OR push send failed). For this task, inject a `BookslotPushSender` interface; if Task 4 is not merged yet, a no-op/empty implementation that reports “no subscription” is OK **only if** Task 4 replaces it in the same branch — prefer defining the interface here and a stub that returns no subscriptions so SMS still respects the flag (flag off → no SMS).
- Catch all notifier exceptions in `requestReservation`; reservation still persists PENDING.
- Idempotent: do not send twice for the same reservation id (store notified flag on reservation or a small collection).
- Tests (TDD):
  1. `requestReservation` succeeds if notifier throws
  2. email send invoked
  3. SMS skipped when flag off
  4. SMS skipped when no admin phone
  5. SMS skipped when push would succeed (mock push sender with active sub + ok send) even if flag on
  6. SMS sent when flag on, verified phone, no push sub
  7. Existing AuthServiceImplTest still green (run that class)

- [ ] TDD then implement
- [ ] Compile
- [ ] Commit `feat: email admin on new public booking with sms fallback policy`

---

### Task 4: Server web-push subscriptions + send

**Files (server):** Mongo entity for push subscription (userId, workspaceId, endpoint, p256dh, auth, createdAt); REST under `/api/bookslot/admin/push-subscriptions` (auth required); `BookslotPushSender` Web Push implementation (nl.martijndwars webpush or equivalent already on classpath — if none, add a well-known Java web-push lib); VAPID keys in config (`app.notifications.webpush.*`); GET public VAPID key for the UI; unregister on delete.

Tests: save/list/delete subscription; send uses stored subscription; send failure is returned so SMS policy can run; never throws out to reservation.

- [ ] TDD then implement
- [ ] Compile
- [ ] Commit `feat: web push subscriptions for booking alerts`

---

### Task 5: UI register optional phone + skip

**Files:** `components/auth/RegisterForm.tsx`, `lib/auth/buildRegisterPayload.ts`, `lib/auth/registerFieldErrors.ts`, `components/auth/SequentialAccountVerification.tsx`, tests under `lib/auth/` or component tests.

Wire phone field (optional) using existing normalize/validate from `lib/phone/phoneVerificationApi.ts`. If phone entered: availability + OTP required. Empty phone OR Skip on phone step: register with email verification only; pass empty phone. Pass `phone` + `phoneVerificationToken` into `buildRegisterPayload` (today always empty). Skip visible, low-friction, `btn-ghost`/link per visual spec. Copy keys only.

- [ ] TDD: skip vs verify payload shape; SequentialAccountVerification skip completes with empty phone token
- [ ] Implement
- [ ] Commit `feat: optional verified phone at register with skip`

---

### Task 6: UI login phone-first identifier

**Files:** `components/auth/LoginForm.tsx`, `lib/auth/loginIdentifier.ts` (+ existing tests).

One field. Fix `inputMode` so typing a phone is natural (`inputMode="text"` or switch to `tel` when digits/`+` dominate). `autoComplete="username"`. Placeholder/hint from copy. Do not split tabs. Keep MFA.

- [ ] Tests for loginIdentifier already; add input helper if you extract `identifierInputMode`
- [ ] Implement
- [ ] Commit `fix: login identifier accepts phone typing`

---

### Task 7: ConfirmDialog body + cancel vs cancel-and-remove

**Files:** `components/admin/ConfirmDialog.tsx`, `components/admin/CalendarEventDialog.tsx`, tests.

Extend ConfirmDialog: optional `body`, optional third action (`extraLabel`/`onExtra`/`extraClassName`). Cancel in CalendarEventDialog must NOT instantly patch CANCELLED. Flow: Back (keep), Cancel booking (CANCELLED, stays), Cancel and remove (cancel if needed + `deleteReservation`). Confirm stays one tap.

- [ ] TDD dialog actions
- [ ] Implement per visual spec
- [ ] Commit `feat: cancel booking confirm with optional remove`

---

### Task 8: Calendar chips + event deep-link

**Files:** `components/admin/AdminCalendar.tsx`, `app/admin/calendar/page.tsx` if needed, `lib/bookslot/` helpers, tests.

Replace status `<select>` with chip row. Order: New (PENDING, default, hero), All, Confirmed, Cancelled, then No-show, Blocked. Count on New = PENDING in current range. Empty `noNewReservations` vs `noReservations`. URL: `?filter=pending|all|confirmed|cancelled|no_show|blocked` and `?event=` and `?at=`. On load: set range to event day, select event, open CalendarEventDialog. Invalid id: load calendar, no crash, no dialog.

- [ ] TDD query parsing + filter
- [ ] Implement
- [ ] Commit `feat: calendar new-booking chips and event deep link`

---

### Task 9: UI web-push subscribe

**Files:** service worker if the app already has PWA (`public/`), admin calendar or account setting, API client, tests.

Register/unregister against Task 4 endpoints for logged-in user + workspace. Ask permission calmly on first calendar visit or account (visual spec), not public site, not register. Click of push uses same calendar URL (payload `url`).

- [ ] TDD client helper (permission/subscribe payload)
- [ ] Implement
- [ ] Commit `feat: admin web push for new bookings`

---
