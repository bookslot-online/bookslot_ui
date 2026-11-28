# Bookslot billing — when to charge (design)

Date: 2026-11-28  
Repos: `bookslot_ui`, `bookslot_server`  
Prompt: `docs/prompts/2026-11-28-billing-when-to-charge.md`

This is the product decision for implementation. The original prompt asked for design-only until confirmation; the owner asked to **pick a variant and implement it**.

## 1. As-is

- Wizard is Host → Brand → Services → Publish. No card, no Stripe, no subscription.
- `POST .../onboarding/workspaces/{id}:publish` sets `published=true`. Site is live immediately.
- Landing (`platform-strings`) already shows one monthly price ($5.99 / 5.99 € / 149.99 Kč / 299.99 ₴) and `priceNoCard` (“card not required to publish”).
- `/admin/billing` exists only as `redirect("/admin/calendar")`. `menuBilling` copy exists; Account menu and `adminNav` do not link it.
- `BookslotWorkspace` has no billing fields. Stripe in this codebase is **shop/booking Checkout** (`mode=payment`) plus `/api/v1/stripe/webhook`. There is no SaaS subscription aggregate.
- `PRODUCTION.md` still says “MVP is unpaid”. That is no longer true after this change.
- Demo salon `ws_oksananails` / `velvetnails` is seeded published.

## 2. Variants and recommendation

| Variant | When money | Pros | Cons |
|---|---|---|---|
| A. Card at end of wizard | After Publish, before live | Honest, paid from day 1 | Violates “do not stretch onboarding with 3-D Secure”; kills conversion |
| B. N days then hard unpublish | Clock after publish | Simple story | Looks like we stole the site; SEO/share links die |
| C. Soft pay wall after live, skippable | After success screen | Fast onboarding, first pay moment is real | Easy to skip forever if nothing else happens |
| D. Billing page + nag only | Never blocks | Least friction | “Forever free” belief stays |
| **E. Hybrid (chosen)** | Soft pay after live + 14-day trial + freeze **new bookings** after trial/unpaid | Matches landing promise; pay moment exists; site stays as brochure | Bookings stop if they never pay |

**Chosen: E.** Do not collect a card in the wizard. Publish stays instant. Immediately after “site is live”, show a skippable Pay CTA with the 14-day deadline. Trial starts on first publish (existing published workspaces: first billing GET starts a fresh 14-day trial — do not backdate to old `createdAt`). After trial without an `ACTIVE` (or in-grace `PAST_DUE`) subscription, **guest booking requests fail**; the public site stays published. Admin stays fully usable so they can pay.

## 3. Happy path (user)

1. Landing: monthly price + “card not required to publish” + “14 days after publish, then billed monthly”.
2. Register → wizard (unchanged: Host, Brand, Services, Publish). No card.
3. Publish → live URL screen (existing next-step cards stay).
4. On that same screen: price reminder, **Pay now** (opens Checkout), **Continue without paying** (skip; trial already running).
5. Owner uses admin. Banner: “Trial — N days left. Pay to keep bookings.”
6. `/admin/billing`: plan, status, trial end, Pay / Manage / Cancel.
7. Checkout (hosted, when Stripe price IDs are configured) → webhook → `ACTIVE` → banner gone.
8. Recurring monthly. Failed invoice → `PAST_DUE` (7-day grace, bookings still on) → then freeze bookings. Cancel at period end stays `ACTIVE` until `currentPeriodEnd`, then `CANCELED` and freeze.

Closed tab after publish: trial already started server-side. Return later → admin banner + billing page. Second device: same workspace subscription. Pay then return: `?checkout=success` on billing. Rejected card: Checkout error on Stripe’s page; we do not mark paid. Owner after a week: still in trial if <14d.

## 4. Billing page and statuses

URL: `/admin/billing` (keep; do not invent a second path).

Statuses: `NONE` | `TRIAL` | `ACTIVE` | `PAST_DUE` | `CANCELED` | `UNPAID` | `COMPED`.

| Status | Page | CTA |
|---|---|---|
| NONE (unpublished) | “Publish first” | link onboarding |
| TRIAL | days left, price | Pay now |
| ACTIVE | current period end; cancel-at-period-end note | Manage billing (portal) |
| PAST_DUE | grace remaining | Update payment (portal) |
| UNPAID / CANCELED | bookings paused | Pay now |
| COMPED | demo, not billed | none |

Entry: onboarding Pay now, Account menu, admin nav (Settings, under Account), banner.

## 5. What stays free vs what we cut

**Always (if published):** public brochure (hero, services, photos, hours), admin editing, calendar of **existing** reservations.

**Needs entitlement (`bookingsEnabled`):** new **guest** `POST .../reservations:request`. Admin-created reservations stay allowed (owner can still run the book).

**Never this sprint:** unpublish, read-only admin, Connect/marketplace, multi-tier, card in wizard, sending dunning email (copy only).

**Demo:** `ws_oksananails` and host `velvetnails` (and legacy `oksananails`) are `COMPED`.

## 6. Copy (uk + en)

Landing: keep `priceNoCard`. Add `priceTrial`.

- en `priceTrial`: “14 days after you publish, then billed monthly”
- uk `priceTrial`: “14 днів після публікації, далі щомісячна оплата”

Live screen:

- en `livePayTitle`: “Keep bookings after 14 days”
- en `livePayBody`: “Your site is live. Bookings stay open for 14 days, then a monthly plan is required. You can pay now or later from Billing.”
- en `livePayCta`: “Pay now”
- en `livePaySkip`: “Continue without paying”
- uk: “Записи після 14 днів”; “Сайт уже в мережі. Записи відкриті 14 днів, далі потрібен щомісячний план. Можна оплатити зараз або пізніше в Оплаті.”; “Оплатити”; “Продовжити без оплати”

Banner:

- trial: “Trial: {n} days left to keep guest bookings.” / “Пробний період: ще {n} дн., щоб гості могли записуватись.”
- unpaid: “Guest bookings are paused until you subscribe.” / “Записи гостей зупинені, поки немає підписки.”
- past_due: “Payment failed. Update the card to keep bookings.” / “Оплата не пройшла. Оновіть картку, щоб записи лишилися.”

Billing page titles use `menuBilling`. Email templates (not sent): “Trial ends in 3 days” / “Пробний період закінчується за 3 дні”; “Guest bookings are paused” / “Записи гостей зупинені”.

Tone: do not scare during Host/Brand/Services. Do not claim forever-free.

## 7. Server data and events

Separate document `bookslot_subscriptions` keyed by `workspaceId` (do not bloat `BookslotWorkspace` with Stripe ids).

Fields: `workspaceId`, `status`, `trialEndsAt`, `pastDueSince`, `stripeCustomerId`, `stripeSubscriptionId`, `currentPeriodEnd`, `cancelAtPeriodEnd`, `priceId`.

`GET /api/v1/bookslot/admin/billing` — ensure trial for published workspaces missing a row (grandfather). Returns status + `bookingsEnabled` + `checkoutConfigured` + ISO dates.

`POST /api/v1/bookslot/admin/billing/checkout` `{ successUrl, cancelUrl }` → `{ url }` (503 `checkout_not_configured` if no price id for workspace currency).

`POST /api/v1/bookslot/admin/billing/portal` `{ returnUrl }` → `{ url }` (409 if no Stripe customer).

Webhooks on existing `/api/v1/stripe/webhook` after signature + idempotency: if Checkout `mode=subscription` or metadata `purpose=bookslot_billing`, apply billing; else existing shop handler. Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`.

Public `WorkspacePublicDto.bookingsEnabled`. Reservation request: 402 `subscription_required` when false.

PSP is Stripe behind a small port (`BookslotBillingCheckoutPort`) so tests never hit the network.

## 8. Deliberately not doing

- Card / 3-D Secure in the wizard
- Forever-free plan or multi-tier
- Connect / guest-pays-platform
- Hard unpublish
- Actual email send
- Live Stripe merchant setup (price IDs via env)

## 9. Open questions (resolved so we can ship)

1. Trial length → **14 days**.
2. After trial → **freeze guest bookings**, keep site published.
3. Existing sites → **new 14-day trial on first billing GET**, not backdated.
4. Demo → **comped**.
5. Emails → **copy only**.
