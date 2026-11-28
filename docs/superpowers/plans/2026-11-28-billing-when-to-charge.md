# Billing when-to-charge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After publish, start a 14-day trial and a skippable Pay CTA; after trial without an entitled subscription, freeze guest bookings; add `/admin/billing` with Stripe Checkout/Portal when configured.

**Architecture:** Domain policy `BookslotBillingAccess` is pure Instant math. Persistence is `bookslot_subscriptions` keyed by `workspaceId`. Admin REST under `/api/v1/bookslot/admin/billing`. Stripe lives behind `BookslotBillingCheckoutPort`. Existing `/api/v1/stripe/webhook` routes subscription events to billing after idempotency, shop `mode=payment` unchanged. Public DTO exposes `bookingsEnabled`.

**Tech Stack:** Spring Boot + Mongo + JUnit 5 (server), Next.js 16 + Vitest (UI), Stripe Checkout subscriptions + Customer Portal. Maven: `/Users/s4mdeveloper/git/bookslot_server/scripts/mvn.sh` or `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` with `-o -DskipTests` only when compiling; tests run without skip.

## Global Constraints

- Work in `/Users/s4mdeveloper/git/bookslot_ui` and `/Users/s4mdeveloper/git/bookslot_server` in place (no extra worktrees). Feature branches: `feat/billing-when-to-charge`.
- Do not commit unrelated dirty files already on `main`.
- Do not collect a card in the onboarding wizard (Host → Brand → Services → Publish).
- One monthly plan; no forever-free tier; no Connect; owner pays Bookslot.
- Trial is **14 days**. Past-due grace is **7 days**. Demo `ws_oksananails` / host `velvetnails` / host `oksananails` is **COMPED**.
- After trial unpaid: **guest bookings freeze**; public site stays **published**; admin stays writable.
- Existing published workspaces: start a **fresh 14-day trial** on first `GET` billing (or publish), never backdate to `createdAt`.
- Do not send dunning email this sprint.
- Ukrainian + English for new UI copy; other locales get the same keys (uk/en/ru/cs/de/fr as existing catalogs).
- Keep landing `priceNoCard`; add `priceTrial`.
- Stripe price IDs from env; if missing, checkout returns 503 `checkout_not_configured` — status/trial still work.
- Tests must assert behavior (policy math, HTTP reasons, UI copy, freeze). No tests that only mock collaborators and assert the mock was called.
- TDD: failing test first for each task’s logic.
- Maven tests: `cd /Users/s4mdeveloper/git/bookslot_server && ./scripts/mvn.sh -q -Dtest=ClassName test` (retry without `-o` if needed).
- UI tests: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run path`.
- Commits per task in **both** repos when the task touches both; message focuses on why.
- Spec: `docs/superpowers/specs/2026-11-28-billing-when-to-charge-design.md`

---

### Task 1: Billing access policy (pure Java)

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingStatus.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingAccess.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingAccessTest.java`

**Interfaces:**
- Consumes: nothing
- Produces: `BookslotBillingStatus` enum `NONE, TRIAL, ACTIVE, PAST_DUE, CANCELED, UNPAID, COMPED`; `BookslotBillingAccess.TRIAL_DAYS = 14`; `PAST_DUE_GRACE_DAYS = 7`; `effectiveStatus(status, trialEndsAt, pastDueSince, now)`; `bookingsEnabled(...)` using effective status (`COMPED`/`ACTIVE`/`TRIAL` in window/`PAST_DUE` in grace → true; else false)

- [ ] **Step 1: Write the failing test**

```java
package com.panasiuk.pidkati.service.bookslot.billing;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BookslotBillingAccessTest {

    private static final Instant T0 = Instant.parse("2026-11-28T10:00:00Z");

    @Test
    void trialStillOpen_bookingsEnabled() {
        Instant end = T0.plusSeconds(86400);
        assertEquals(BookslotBillingStatus.TRIAL,
                BookslotBillingAccess.effectiveStatus(BookslotBillingStatus.TRIAL, end, null, T0));
        assertTrue(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.TRIAL, end, null, T0));
    }

    @Test
    void trialExpired_becomesUnpaid_andFreezesBookings() {
        Instant end = T0.minusSeconds(1);
        assertEquals(BookslotBillingStatus.UNPAID,
                BookslotBillingAccess.effectiveStatus(BookslotBillingStatus.TRIAL, end, null, T0));
        assertFalse(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.TRIAL, end, null, T0));
    }

    @Test
    void pastDueInsideGrace_bookingsEnabled() {
        Instant since = T0.minusSeconds(2 * 86400);
        assertEquals(BookslotBillingStatus.PAST_DUE,
                BookslotBillingAccess.effectiveStatus(BookslotBillingStatus.PAST_DUE, null, since, T0));
        assertTrue(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.PAST_DUE, null, since, T0));
    }

    @Test
    void pastDueAfterGrace_freezes() {
        Instant since = T0.minusSeconds(8 * 86400L);
        assertEquals(BookslotBillingStatus.UNPAID,
                BookslotBillingAccess.effectiveStatus(BookslotBillingStatus.PAST_DUE, null, since, T0));
        assertFalse(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.PAST_DUE, null, since, T0));
    }

    @Test
    void activeAndCompedAlwaysBook() {
        assertTrue(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.ACTIVE, null, null, T0));
        assertTrue(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.COMPED, null, null, T0));
    }

    @Test
    void canceledAndNoneDoNotBook() {
        assertFalse(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.CANCELED, null, null, T0));
        assertFalse(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.NONE, null, null, T0));
        assertFalse(BookslotBillingAccess.bookingsEnabled(BookslotBillingStatus.UNPAID, null, null, T0));
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/s4mdeveloper/git/bookslot_server && ./scripts/mvn.sh -q -Dtest=BookslotBillingAccessTest test`

Expected: FAIL compile — class not found.

- [ ] **Step 3: Write minimal implementation**

`BookslotBillingStatus.java`: enum with the seven values.

`BookslotBillingAccess.java`:

```java
package com.panasiuk.pidkati.service.bookslot.billing;

import java.time.Duration;
import java.time.Instant;

public final class BookslotBillingAccess {
    public static final int TRIAL_DAYS = 14;
    public static final int PAST_DUE_GRACE_DAYS = 7;

    private BookslotBillingAccess() {}

    public static BookslotBillingStatus effectiveStatus(
            BookslotBillingStatus status,
            Instant trialEndsAt,
            Instant pastDueSince,
            Instant now) {
        if (status == null || status == BookslotBillingStatus.NONE) {
            return BookslotBillingStatus.NONE;
        }
        if (status == BookslotBillingStatus.COMPED || status == BookslotBillingStatus.ACTIVE) {
            return status;
        }
        if (status == BookslotBillingStatus.TRIAL) {
            if (trialEndsAt != null && now.isBefore(trialEndsAt)) {
                return BookslotBillingStatus.TRIAL;
            }
            return BookslotBillingStatus.UNPAID;
        }
        if (status == BookslotBillingStatus.PAST_DUE) {
            if (pastDueSince == null) {
                return BookslotBillingStatus.PAST_DUE;
            }
            Instant graceEnd = pastDueSince.plus(Duration.ofDays(PAST_DUE_GRACE_DAYS));
            if (now.isBefore(graceEnd)) {
                return BookslotBillingStatus.PAST_DUE;
            }
            return BookslotBillingStatus.UNPAID;
        }
        return status;
    }

    public static boolean bookingsEnabled(
            BookslotBillingStatus status,
            Instant trialEndsAt,
            Instant pastDueSince,
            Instant now) {
        BookslotBillingStatus effective = effectiveStatus(status, trialEndsAt, pastDueSince, now);
        return effective == BookslotBillingStatus.COMPED
                || effective == BookslotBillingStatus.ACTIVE
                || effective == BookslotBillingStatus.TRIAL
                || effective == BookslotBillingStatus.PAST_DUE;
    }
}
```

- [ ] **Step 4: Run tests and make sure they pass**

Run: `cd /Users/s4mdeveloper/git/bookslot_server && ./scripts/mvn.sh -q -Dtest=BookslotBillingAccessTest test`

Expected: PASS

- [ ] **Step 5: Commit** (server only)

```bash
cd /Users/s4mdeveloper/git/bookslot_server
git add src/main/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingStatus.java \
  src/main/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingAccess.java \
  src/test/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingAccessTest.java
git commit -m "$(cat <<'EOF'
Add Bookslot billing entitlement rules.

Trial, past-due grace, and demo-comped access must be decided in one place before persistence or Stripe.
EOF
)"
```

---

### Task 2: Subscription persistence, trial on publish, GET billing

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotSubscription.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotSubscriptionRepository.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/dto/bookslot/BookslotBillingDto.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/bookslot/BookslotBillingProperties.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingService.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingServiceTest.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/controller/bookslot/BookslotAdminBillingRestController.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/resources/application.yml` — add `bookslot.billing` keys
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotOnboardingService.java` — after successful publish call `billingService.startTrialIfAbsent(workspace)`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotOnboardingServiceTest.java` — mock `BookslotBillingService`, verify `startTrialIfAbsent` on publish

**Interfaces:**
- Consumes: `BookslotBillingAccess`, `BookslotWorkspaceRepository`, `BookslotWorkspaceGuard`
- Produces: `BookslotBillingService.getOrCreateForWorkspace(workspaceId)` → `BookslotBillingDto`; `startTrialIfAbsent(BookslotWorkspace)`; `bookingsEnabled(workspaceId)`; `isCompedWorkspace(id, hostLabel)`
- DTO JSON: `workspaceId`, `status` (effective), `storedStatus`, `bookingsEnabled`, `trialEndsAt` (ISO-8601 or null), `currentPeriodEnd`, `cancelAtPeriodEnd`, `checkoutConfigured`, `priceLabel`
- Demo: id `ws_oksananails` OR host `velvetnails` OR `oksananails` → persist/return `COMPED`, never expire
- Unpublished + no row → `NONE`, `bookingsEnabled=false`, do not create trial
- Published + no row → insert `TRIAL` with `trialEndsAt = now + 14 days`
- Idempotent: second GET does not move `trialEndsAt`
- `checkoutConfigured` is true iff `bookslot.billing.price-ids` has a non-blank value for workspace `defaultCurrency` (USD/EUR/CZK/UAH)

`BookslotSubscription` Mongo `@Document(collection = "bookslot_subscriptions")` with unique index on `workspaceId`.

`BookslotBillingProperties`:

```yaml
bookslot:
  billing:
    trial-days: 14
    past-due-grace-days: 7
    price-ids:
      USD: ${BOOKSLOT_STRIPE_PRICE_USD:}
      EUR: ${BOOKSLOT_STRIPE_PRICE_EUR:}
      CZK: ${BOOKSLOT_STRIPE_PRICE_CZK:}
      UAH: ${BOOKSLOT_STRIPE_PRICE_UAH:}
```

Controller:

```
GET /api/v1/bookslot/admin/billing
```

`@PreAuthorize` same as other bookslot admin. Uses guard’s current user’s workspace id. 404 if none.

- [ ] **Step 1: Failing tests** in `BookslotBillingServiceTest` (Mockito, inject Clock.fixed):
  - published workspace without subscription → GET creates TRIAL ending T0+14d, bookings true
  - second GET same trialEndsAt
  - unpublished → NONE, no save
  - velvetnails published → COMPED, bookings true
  - TRIAL with trialEndsAt in the past → effective UNPAID, bookings false (do not have to rewrite stored status in this task)

Include constructor Clock: `BookslotBillingService(..., Clock clock)`.

Also add failing onboarding test verifying `startTrialIfAbsent` after publish (mock).

- [ ] **Step 2: Run** `BookslotBillingServiceTest` — FAIL
- [ ] **Step 3: Implement** entity, repo (`Optional<BookslotSubscription> findByWorkspaceId(String)`), properties `@ConfigurationProperties(prefix = "bookslot.billing")` + `@EnableConfigurationProperties` on the properties class, service, GET controller, wire onboarding publish, yaml.
- [ ] **Step 4: Run** `BookslotBillingServiceTest,BookslotOnboardingServiceTest` — PASS
- [ ] **Step 5: Commit** server

```
Start a 14-day Bookslot trial on publish and expose billing status.

Owners need a durable subscription row before Checkout exists so skip-pay still starts the clock.
```

---

### Task 3: Checkout, portal, webhook apply

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingCheckoutPort.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/billing/StripeBookslotBillingCheckout.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingWebhookHandler.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/billing/BookslotBillingWebhookHandlerTest.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/controller/bookslot/BookslotAdminBillingRestController.java` — POST checkout, POST portal
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/stripe/impl/ShopStripeWebhookServiceImpl.java` — after `tryAcquire`, if `BookslotBillingWebhookHandler.handles(event)` then handle and return
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/stripe/impl/ShopStripeWebhookServiceImplTest.java` — constructor gets extra handler mock; `handles=false` so existing tests still run

**Interfaces:**
- `BookslotBillingCheckoutPort.createSubscriptionCheckout(workspaceId, customerEmail, priceId, successUrl, cancelUrl, existingCustomerId)` → record `{ sessionUrl, sessionId, customerId }`
- `createPortal(customerId, returnUrl)` → url
- Implementation uses `StripeClient` like shop checkout. Session `mode=subscription`, metadata `purpose=bookslot_billing`, `workspaceId`. Success/cancel URLs from request body (must be http(s) same-site-ish: allow `http://localhost`, `http://*.localhost`, `https://bookslot.online`, `https://*.bookslot.online`). Invalid URL → 400 `return_url_invalid`.
- Missing price id → 503 `checkout_not_configured`
- No customer on portal → 409 `customer_missing`
- Webhook `handles`: event type in `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed` AND (session mode subscription OR metadata purpose/workspaceId OR subscription object present). Shop payment events must **not** be claimed (`mode=payment` with bookingId).
- Apply:
  - checkout.session.completed (subscription): set ACTIVE, store customer + subscription ids
  - invoice.payment_failed: PAST_DUE, set pastDueSince if null
  - invoice.paid: ACTIVE, clear pastDueSince
  - subscription.deleted: CANCELED
  - subscription.updated: map Stripe status `active`→ACTIVE, `past_due`→PAST_DUE, `canceled`→CANCELED, `unpaid`→UNPAID; set `cancelAtPeriodEnd`, `currentPeriodEnd` from the object
- Lookup workspace: metadata `workspaceId` else findByStripeSubscriptionId / findByStripeCustomerId (add repo methods)

- [ ] **Step 1: Failing webhook handler tests** with a fake Event isn’t easy; test a package-visible `applySubscriptionUpdate(BookslotSubscription, BookslotBillingStatus, Instant periodEnd, boolean cancelAtPeriodEnd, Instant now)` on the handler or on `BookslotBillingService.applyStripeStatus(...)`. Prefer adding `BookslotBillingService.applyFromStripe(...)` and unit test that:
  - TRIAL + ACTIVE → stored ACTIVE, bookings true
  - ACTIVE + payment_failed → PAST_DUE bookings true at T0
  - PAST_DUE + deleted → CANCELED bookings false
  Use mocked repository.

Checkout service test: when price id blank, `createCheckout` throws `ResponseStatusException` 503 `checkout_not_configured` (no Stripe client call — inject port mock).

- [ ] **Step 2: Run tests — FAIL**
- [ ] **Step 3: Implement** port, Stripe adapter (empty price map still compiles), service methods `createCheckout(successUrl, cancelUrl)`, `createPortal(returnUrl)`, webhook handler, wire shop webhook. POST bodies:

```java
public class BillingReturnUrlRequest { private String successUrl; private String cancelUrl; private String returnUrl; }
public class BillingCheckoutResponse { private String url; }
```

- [ ] **Step 4: Tests PASS** including existing `ShopStripeWebhookServiceImplTest`
- [ ] **Step 5: Commit** server

```
Route Stripe subscription events into Bookslot billing.

Checkout and portal must update the same subscription row the trial created, without breaking shop payments.
```

---

### Task 4: Freeze guest bookings + public `bookingsEnabled`

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspacePublicDto.java` — `Boolean bookingsEnabled`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotStorefrontService.java` — set flag via billing service
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotStorefrontServiceTest.java` — mock billing, assert true/false
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotReservationService.java` — after published workspace load, if `!billingService.bookingsEnabled(id)` throw 402 `subscription_required`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotReservationServiceTest.java` — mock billing default true; one test false → 402

**Interfaces:**
- Consumes: `BookslotBillingService.bookingsEnabled(String workspaceId)`
- Produces: public DTO field; reservation error reason `subscription_required` with `HttpStatus.PAYMENT_REQUIRED` (402)
- Missing subscription for published non-demo: `bookingsEnabled` uses getOrCreate trial rules (so public site during first 14 days after this ships still books). **Do not** create COMPED for random hosts.

`@InjectMocks` on storefront will break (new collaborator) — switch to explicit constructor in tests like other services if needed.

- [ ] **Step 1: Failing tests** (402 + DTO false)
- [ ] **Step 2: Run — FAIL**
- [ ] **Step 3: Implement**
- [ ] **Step 4: `BookslotStorefrontServiceTest,BookslotReservationServiceTest` PASS**
- [ ] **Step 5: Commit** server

```
Stop public Bookslot bookings when the trial or subscription is not entitled.

The brochure site stays up; only new guest requests are refused.
```

---

### Task 5: Admin billing page, nav, API client

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/billingApi.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/billingApi.test.ts` (pure URL join / type guard if any helper; otherwise test `billingStatusLabel` helper)
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/billing-strings.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/billing-strings.test.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/components/admin/BillingPageClient.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/admin/billing/page.tsx` — render client page, **remove redirect**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/adminNav.ts` + `adminNav.test.ts` — add `/admin/billing` after `/admin/account` in every locale; update `MVP_HREFS`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/platform/AccountMenu.tsx` — MenuLink `/admin/billing` with CreditCard icon after Account
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/docs/PRODUCTION.md` — replace “MVP is unpaid” with trial + monthly billing summary

**Interfaces:**
- `GET ${API}/api/v1/bookslot/admin/billing` via `fetchJSON`
- `POST .../checkout` body `{ successUrl, cancelUrl }` where URLs are `window.location.origin + "/admin/billing?checkout=success|cancel"`
- `POST .../portal` `{ returnUrl: origin + "/admin/billing" }`
- `billingStrings(locale)` keys: `title`, `planName` (“Bookslot monthly”), `statusTrial`, `statusActive`, `statusPastDue`, `statusUnpaid`, `statusCanceled`, `statusNone`, `statusComped`, `daysLeft`, `payNow`, `manage`, `checkoutMissing`, `publishFirst`, `success`, `cancelReturn`, `loadError`
- Page: heading, status, trial end, CTA buttons, error/empty. Polished: `btn-primary` / `btn-secondary`, loading on click, `role=alert` on errors.
- If `checkoutConfigured` false, Pay disabled + `checkoutMissing` text (do not fake a Stripe URL).

- [ ] **Step 1: Failing vitest** for billing-strings (uk/en pay CTA, no forever-free) and adminNav includes billing after account
- [ ] **Step 2: FAIL**
- [ ] **Step 3: Implement**
- [ ] **Step 4: `npx vitest run lib/i18n/billing-strings.test.ts lib/i18n/adminNav.test.ts` PASS**
- [ ] **Step 5: Commit** UI only

```
Give owners a Billing page and navigation to it.

Status and Pay must live in admin, not inside the publish wizard.
```

---

### Task 6: Post-publish pay panel, admin banner, public freeze, landing trial line

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/platform-strings.ts` + test — `priceTrial` on all catalogs; landing renders it under `priceNoCard`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/onboarding-strings.ts` + test — `livePayTitle`, `livePayBody`, `livePayCta`, `livePaySkip` (uk, en, ru at minimum; cs/de/fr if those catalogs exist in this file)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/onboarding/StepPublish.tsx` — when `liveUrl`, show pay panel: Pay now → `/admin/billing`, skip is just remaining next-step cards (no extra route)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/platform/PlatformLanding.tsx` — show `priceTrial`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/components/admin/BillingBanner.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/admin/AdminShell.tsx` — fetch billing once, render banner above `{children}` unless pathname is `/admin/billing` and status is ACTIVE or COMPED (hide when entitled)
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/types.ts` — `bookingsEnabled?: boolean`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/ui-strings.ts` — `errSubscriptionRequired`, `bookingsPaused`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/mapReservationError.ts` + test — map `subscription_required`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/SalonBookingMount.tsx` and the storefront parent that has workspace — pass `bookingsEnabled`; if false, do not open sheet; show `bookingsPaused` near booking CTA
- Find the booking button (likely `StorefrontView` / salon header) and disable it when `workspace.bookingsEnabled === false` (treat undefined as true for old payloads)

**Interfaces:**
- Banner copy from billing-strings; link to `/admin/billing`
- Wizard still has **no** card field
- `priceNoCard` text stays; tests that it remains

- [ ] **Step 1: Failing tests** — platform-strings `priceTrial` matches /14/; onboarding-strings live pay keys; mapReservationError `subscription_required`
- [ ] **Step 2: FAIL**
- [ ] **Step 3: Implement UI**
- [ ] **Step 4: vitest those files PASS; `npx vitest run lib/i18n/platform-strings.test.ts lib/i18n/onboarding-strings.test.ts lib/bookslot/mapReservationError.test.ts`**
- [ ] **Step 5: Commit** UI

```
Surface the pay moment after publish and freeze the public book button.

Owners can skip Checkout; guests cannot book once the trial is over.
```

---

## Self-review

1. Spec coverage: policy, persist/trial/GET, checkout/webhook, reservation freeze, billing page, post-publish/banner/landing — all tasked.
2. No TBD placeholders.
3. Names: `BookslotBillingAccess`, `BookslotBillingService`, `bookingsEnabled`, `subscription_required` used consistently.
