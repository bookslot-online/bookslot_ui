# Visual spec — optional phone + calendar alerts

**Intent:** A calm booking tool with plenty of air, one accent, and the existing glass + pill language. If a control needs a tooltip, the control is wrong. Prefer chips, one helper line, and an obvious next button.

Copy lives in [2026-12-06-copy-table.md](./2026-12-06-copy-table.md). This spec names **keys only**. Do not invent product sentences.

Do not invent a new visual language. Reuse classes already in `app/globals.css` and the auth/admin surfaces below.

---

## Foundations

### Surfaces

| Token / class | Where it already lives | Use |
| --- | --- | --- |
| `glass-panel-strong` + `rounded-[1.75rem]` + `p-8 md:p-10` | `LoginForm`, `RegisterForm` | Auth shells |
| `glass-panel` + `rounded-2xl` / `rounded-xl` | `SequentialAccountVerification`, empty calendar | Nested OTP card, push strip, empty states |
| `app-confirm-dialog` + `app-confirm-dialog-panel` | `ConfirmDialog`, `CalendarEventDialog` | All confirm + event details. No new modal system. |
| `app-event-dialog-panel` | `BusyBlockDialog` | Only if event details need the wider/scroll panel; cancel trio stays on the default 24rem panel |

### Controls

| Class | Role |
| --- | --- |
| `field-control focus-ring` | All text / tel / OTP inputs. Invalid: `aria-invalid="true"` (existing red border). |
| `btn-primary focus-ring` | The one obvious next action (register, verify, login, Allow, filled New chip equivalent). |
| `btn-secondary` | Safe/keep, outline pills, calendar add-busy. |
| `btn-ghost` | Skip / Later / quiet dismiss. Never a second filled primary. |
| `btn-danger` | Strongest destructive only (`cancelAndRemove`). |
| `control-pill` | Calendar **view** switcher (week/month/list) — keep as-is. Status filters are a **separate** chip row, not stuffed into this control. |

Accent is `var(--accent)` only. Danger is `var(--danger)` only. Helpers: `text-sm text-muted-foreground`. Errors: `text-sm text-[var(--danger)]` + `role="alert"`.

### Air and thumbs

- Auth forms keep `space-y-4` / `space-y-5` and the existing header stack (`section-label`, title, subtitle). Do not add cards-inside-cards on login/register except the existing nested `glass-panel` on OTP.
- Primary and ghost actions that must be reachable on a phone: min tap **44×44** (`min-h-11` or existing `h-10` plus padding). OTP code field stays `text-lg` + `tracking-[0.35em]` (already on SequentialAccountVerification).
- No tooltips, no `title=` on chips, no icon-only filters, no tab bars for login identity.

### Motion

Reuse existing `active:scale` / `focus-ring` / `btn-primary` hover. Deep-link highlight may use a short (≤400ms) accent ring; no looping glow on the calendar.

---

## 1. Register — optional phone field

**Shell:** unchanged `RegisterForm` — `section.glass-panel-strong.w-full.rounded-[1.75rem].p-8.shadow-xl.md:p-10`.

**Placement:** one extra field **after password + `PasswordRequirements`**, **before** the error line and `btn-primary` submit. Do not insert between name/email. Phone is optional garnish, not the hero.

**Anatomy**

```
[label] registerPhoneOptional
[input] field-control focus-ring mt-2
[helper] registerPhoneHelper     ← one line under the field
[error]  existing phone keys if any (phoneInvalidFormat, phoneVerificationPhoneTaken)
[submit] btn-primary w-full      ← registerSubmit, unchanged
[skip]   btn-ghost or accent text link, full width or centered under submit
[login]  existing loginLink
```

**Input**

- `type="tel"`, `inputMode="tel"`, `autoComplete="tel"`.
- Placeholder: existing onboarding key `phonePlaceholder` (`+420 555 010 404`). Do not invent a shorter `+420` string.
- Empty is valid. Filled value uses existing phone normalize/validate from `lib/phone/phoneVerificationApi.ts`.
- `aria-describedby` points at the helper (and error when present).

**Skip (`registerPhoneSkip`)**

- Quiet: `btn-ghost w-full` **or** the same muted/accent text-link pattern as `copy.loginLink` (`text-center text-sm` + `font-medium text-muted-foreground` or `text-[var(--accent)] underline-offset-4 hover:underline`).
- **Never** `btn-primary` or `btn-secondary`. One filled button on the form: submit.
- Skip clears/leaves phone empty and continues the existing register → email verify path (same as submitting with a blank phone).
- Do not put Skip beside the input as a second CTA; it sits **below** the primary so the next action stays obvious.

**Do not**

- Country-picker widgets, flag chips, or dual email/phone tabs.
- Helper duplicated in a tooltip.

---

## 2. Phone OTP step

**Shell:** keep `SequentialAccountVerification` nested card: `glass-panel space-y-4 rounded-2xl p-4` inside the register `glass-panel-strong`.

**When phone was entered:** phone step matches email OTP visually (title + `codeSentHint` + centered 6-digit `field-control`).

**Actions row** (`flex flex-wrap items-center gap-3`, stack on narrow: `flex-col sm:flex-row`):

| Order | Control | Copy key | Class |
| --- | --- | --- | --- |
| 1 | Verify | existing `mfaVerify` | `btn-primary focus-ring` — full width on mobile (`w-full sm:w-auto`), min height 40–44px |
| 2 | Resend | existing resend keys | existing accent text link (not a button) |
| 3 | Skip | `phoneVerifySkip` | `btn-ghost` **or** muted text link like `onBack` (`text-sm font-medium text-muted-foreground underline-offset-4`) |
| 4 | Back | existing `back` | keep current muted text link |

**Skip hint:** one line under the actions (or under the code field, not both): `phoneVerifySkipHint` as `text-sm text-muted-foreground`. Skip is allowed; do not guilt or hide it.

**Thumbs:** code input `inputMode="numeric"` `autoComplete="one-time-code"` stays large and centered. Primary Verify is the first/largest control. Skip is visually lighter and **below or after** Verify, never competing width as a second pill primary.

If phone was skipped on the form, **do not show** this step.

---

## 3. Login — one field

**Shell:** unchanged `LoginForm` — `section.glass-panel-strong.w-full.rounded-[1.75rem].p-8.shadow-xl.md:p-10`. Header stays `section-label` + `section-title` + `loginSubtitle`.

**Identity:** a **single** `field-control`. No tabs, no segmented `control-pill`, no “email | phone” switch.

```
[label]       t.auth.identifier          (existing)
[input]       field-control focus-ring mt-1.5
[placeholder] t.auth.identifierPlaceholder
[helper]      t.auth.identifierHint      ← one line, text-sm text-muted-foreground mt-1.5
[password]    AuthPasswordInput
[submit]      btn-primary w-full         t.auth.submit
```

**inputMode:** default `text` (covers email). Optional: if the current value looks like a number / leading `+`, switch to `tel`. Do not change `autoComplete="username"`.

MFA step unchanged (`tracking-[0.35em]`, `inputMode="numeric"`).

---

## 4. Calendar status chips

Replace the status `<select class="field-control field-control-select">` with a **pill row**. Keep the view `control-pill` (week/month/list) on the title row. Keep the date navigator `glass-panel … rounded-full`. Do not add KPI widgets, counts-for-every-status, or a second toolbar.

**Row:** `flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto pb-1` (horizontal scroll on narrow, wrap on sm+). `-webkit-overflow-scrolling: touch`. No visible scrollbar chrome required.

**Chip order (first is the hero):**

1. `filterNew` → PENDING — **accent filled** (same recipe as `control-pill button[data-active="true"]` or Today: `bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_4px_12px_color-mix(in_srgb,var(--accent)_30%,transparent)] rounded-full`)
2. `filterAll`
3. `statusConfirmed`
4. `statusCancelled`
5. `statusNoShow`
6. `statusBlocked`

Unselected chips: ghost/outline — `rounded-full border border-[var(--surface-border)] bg-transparent` or `btn-ghost` / `btn-secondary` height compact (`text-xs font-semibold px-3 py-1.5`). Selected non-New chips: outline + light accent wash (`border-color mix accent`, `background color-mix accent 8%`), **not** a second solid accent fill. Only **New** uses the filled accent when selected. If the user selects All or another status, New becomes outline; the selected chip is the single emphasized one.

**Count on New:** optional small badge in the chip (`tabular-nums`, `text-[0.65rem]`, pill-in-pill) when pending count is cheap (already in memory). Hide at `0`. Do not fetch a dedicated count endpoint for the badge.

**Empty New filter:** existing empty treatment — `glass-panel rounded-xl px-4 py-6 text-sm text-foreground/70` with `noNewReservations` (not `noReservations`).

Default filter when landing from a new-booking link: New (`filter=pending`). Default when opening calendar otherwise: New if any pending exist; otherwise All. (Behavior for implementers; visually New should read as the starting chip.)

---

## 5. Deep-link highlight + details already open

URL shape (from the product plan): `/admin/calendar?event={id}&at={startsAt}&filter=pending`.

**On load, no extra click:**

1. Range/`at` already scrolled so the event is in view.
2. Filter chip New selected when `filter=pending`.
3. `CalendarEventDialog` open with that event (`app-confirm-dialog` + `app-confirm-dialog-panel space-y-3`), same as a grid tap today.
4. Grid/month/list block for that id gets a highlight **on top of** existing `eventBlockStyle(status)`:

   - `ring-2 ring-[var(--accent)] ring-offset-2` (offset uses page background)
   - `z-[2]`
   - `scrollIntoView({ block: "center", inline: "nearest" })` once

Do not add a toast, banner, or “you have a new booking” widget. The open dialog + ring is the notification landing.

If the id is missing: chips + range still apply; no dialog; no error modal.

---

## 6. Cancel dialog — extend ConfirmDialog

**Do not** add a new modal. Extend `ConfirmDialog` / `app-confirm-dialog` so this flow can pass a **body** and a **third action**. Other callers stay two-button.

**Panel:** `app-confirm-dialog-panel` (default width `min(100%, 24rem)`). Title `text-base font-semibold tracking-tight`. Body `mt-2 text-sm text-muted-foreground` (or `text-foreground/80`). Actions `mt-6 flex flex-col-reverse sm:flex-row sm:flex-wrap sm:justify-end gap-2` so the strong destructive is thumb-reachable on mobile without looking like a dashboard footer.

| Action | Key | Visual | Class |
| --- | --- | --- | --- |
| Keep | `cancelBookingKeep` | Safe / secondary | `btn-secondary` (same slot as today’s cancel) |
| Cancel booking | `cancelBookingOnly` | Secondary danger — outline, not filled | `rounded-full border border-[color-mix(in_srgb,var(--danger)_45%,var(--surface-border))] bg-transparent text-[var(--danger)]` or `btn-ghost` + danger text. **Not** `btn-danger`. |
| Cancel and remove | `cancelAndRemove` | Strong destructive — **one** filled danger | `btn-danger` (default `confirmClassName`) |

Title: `cancelBookingTitle`. Body: `cancelBookingBody`. No extra explanation, checkboxes, or “are you sure” subtitle.

**Hierarchy:** among destructives, **cancel+remove is the visual primary**; cancel-only is quieter. Keep is the non-destructive way out (Esc / backdrop already call `onCancel`).

Pending: disable all three; confirm buttons show `…` as today.

---

## 7. Push permission — calm strip

**Not** `app-confirm-dialog` on first paint. Not on the public salon site. Not on register.

**Where:** top of admin calendar (`AdminCalendar` column, above the title row or immediately below it) **or** `app/admin/account/page.tsx` stack (`mx-auto max-w-xl space-y-4`). Same strip component; calendar is the first-visit home.

**Strip:** `glass-panel rounded-xl px-4 py-3 sm:px-5 sm:py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`. Plenty of air; no icons required. If an icon is used, it is decorative (`aria-hidden`), not a tooltip target.

```
[title] pushEnableTitle     text-sm font-semibold tracking-tight
[body]  pushEnableBody      text-sm text-muted-foreground  (one helper line)
[row]   pushEnableAllow     btn-primary
        pushEnableLater     btn-ghost
```

On `sm+`, title+body left, buttons right (`shrink-0 flex gap-2`). On mobile, buttons full-width stack: Allow first (`w-full sm:w-auto`).

**After allow:** replace strip with a quiet one-liner `pushEnabled` (`text-sm text-muted-foreground`) then dismiss after a beat, or collapse immediately. Do not leave a persistent success widget.

**Later:** hide the strip this session (and persist “don’t nag” per account/workspace as product task). No second prompt modal.

Browser permission UI is native; our strip is only the in-app ask.

---

## Anti-patterns

- Tabs on login; country select + separate national-number field; Skip as `btn-primary`.
- Tooltips on chips or on Skip.
- Dashboard cards, unread badges on every filter, charts.
- A second modal library or a blocking push dialog on calendar load.
- Two filled danger buttons in the cancel trio.
- New CSS language (gradients, neon, extra radii) besides `rounded-full` pills and existing `rounded-[1.75rem]` / `1.35rem` dialog panels.

---

## QA (visual review)

- [ ] Register: one `btn-primary`; Skip is ghost/link; helper is `registerPhoneHelper` under a `tel` field with `phonePlaceholder`.
- [ ] Phone OTP: Verify primary, Skip quiet, hint `phoneVerifySkipHint`, code field thumb-sized.
- [ ] Login: one identifier field; `identifierPlaceholder` + `identifierHint`; glass shell unchanged.
- [ ] Calendar: New chip first and filled; other chips outline; row scrolls on a 375px viewport; no status `<select>`.
- [ ] Deep-link: dialog open + accent ring on the event; no extra click; no toast.
- [ ] Cancel: `app-confirm-dialog`; three actions; `cancelAndRemove` is the only `btn-danger`.
- [ ] Push: strip not modal; Allow primary; Later ghost; never on public salon pages.
- [ ] No new product copy; keys match the copy table.
- [ ] Light and dark: glass, accent fill, danger outline still contrast (WCAG AA).
