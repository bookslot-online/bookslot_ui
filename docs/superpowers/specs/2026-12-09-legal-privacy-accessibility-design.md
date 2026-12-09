# Bookslot legal, privacy, and accessibility — design

Date: 2026-12-09  
Repos: `bookslot_ui`, `bookslot_server`

This is the product design for a full pass so Bookslot is not an obvious GDPR / ePrivacy / consumer-law / accessibility / copyright target. It is **not** a lawyer’s opinion and does **not** claim the operator will never be sued.

## Problem

The live product has no privacy, terms, refund, or cookie pages; no cookie choice; no consent on register or guest booking; no account-delete control in the UI; no public imprint beyond `© 2026 Bookslot`; Google Maps Places can load without asking; account purge does not touch Bookslot collections; demo salon photos have no license; some landing claims overreach; contrast and alt/keyboard gaps exist.

## Decisions already made

| Topic | Decision |
|---|---|
| Approach | Product-truth compliance: policies match code; no fake analytics; no Cookiebot/OneTrust |
| Operator | Natural person **Denys Panasiuk** |
| Contact | `support@bookslot.online` |
| Postal address | Not confirmed. Public line: “Contact address: available on request at support@bookslot.online.” Replace in one place when Denys sends a publishable address |
| Czech IČO | Planned later. **Do not** put a friend’s IČO on the site. Add IČO + Czech address only when Denys (or a company he actually controls) has one |
| Markets | Worldwide visitors; write for **GDPR + EU ePrivacy + Ukrainian personal-data rules** as the strict baseline. Do **not** claim CCPA, LGPD, UK GDPR, or “compliant in every country” |
| Refunds (SaaS) | No subscription charges today. Email before billing starts. **14-day money-back on the first paid charge.** Then **cancel at period end** only, except where law requires more |
| Guest appointments | Salon’s rules, not Bookslot refunds |
| Cookie UI | Banner that actually asks: Necessary only vs Accept optional. Not a full-screen wall |
| Form consent | Required checkbox on register, guest booking, admin new-client, **and publish**. Not on login / password reset / logged-in account edit |
| Data export portal | Out of scope. Email access/correction is enough |
| Demo photos | No licenses → **replace** with assets we can defend |
| Fake reviews | None on the landing; do not add any. Demo is labeled demo |
| Salon content | **The salon owner is the publisher.** Everything on `{hostLabel}.bookslot.online` (photos, text, prices, claims, client data they enter) is their responsibility. Bookslot is hosting software, not the editor of that site. Publish is blocked until they tick a responsibility box. Salon footer names the salon, not Bookslot, as the site operator. Report-content + unpublish exists so Bookslot stays a host (notice-and-takedown), not a publisher who ignores illegal content |

## 1. Roles

**Platform (`bookslot.online`)** — Denys Panasiuk is **controller** of salon-owner accounts (name, email, phone, password, workspace, later Stripe customer ids).

**Salon sites (`{hostLabel}.bookslot.online`)** — the **salon owner is the publisher and the controller** of that site: all photos, text, prices, claims, and guest booking data. Bookslot is **hosting software and a processor** (stores bytes so the calendar and page work). Bookslot does **not** preview, approve, or editorially select salon content. Terms, the publish checkbox, and the salon footer all say this in plain language. Owners must only save people who asked to be booked, and must delete a client on request (admin already has Delete client).

**Imprint**

- **Platform** (`bookslot.online`) and legal pages: `Denys Panasiuk · Bookslot · support@bookslot.online` / “Contact address: available on request at support@bookslot.online.”
- **Salon storefront:** the **salon** is named as the site operator (see publisher section). Bookslot is named only as the software, so a visitor with a complaint about a photo goes after the salon, not after Denys as if he published it.

**Governing law / courts:** operator’s place of residence; will switch to Czech law and Czech courts when a real IČO exists. Stated plainly on Terms. No “we comply with all laws worldwide.”

## 2. Information architecture

Public routes (platform **and** salon hosts — must **not** be rewritten to `/salon/...`):

| Path | Page |
|---|---|
| `/privacy` | Privacy policy |
| `/terms` | Terms of use |
| `/cookies` | Cookie policy + “Change cookie choices” |
| `/refund` | Refund policy |
| `/privacy/delete-request` | Guest deletion request (no login) |
| `/licenses` | Fonts, icons, and **platform** photo credits (not salon uploads) |
| `/report` | Report illegal or infringing salon content (notice-and-takedown) |

Shared chrome: `components/legal/LegalShell.tsx` (title, effective date `2026-12-09`, imprint, back link). Copy: `lib/i18n/legal-strings.ts` in **all** `APP_LOCALES` (`uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`). English is the drafting language; other locales are full translations, not machine-garbled stubs.

Middleware: `lib/bookslot/salonHostPaths.ts` — `shouldRewriteSalonHostPath` returns false for `/privacy`, `/terms`, `/cookies`, `/refund`, `/licenses`, `/report` and their subpaths. Tests in `salonHostPaths.test.ts`.

Footer links:

- **Platform** (`PlatformLanding` + auth): Privacy, Terms, Cookies, Refunds, Licenses. Cookie banner “Cookies” link opens `/cookies`.
- **Salon storefront:** the **salon name** as operator; Bookslot named only as the software provider; links to `/report` plus platform Privacy/Terms. Do **not** put `© Bookslot` as if Bookslot published the salon page.

## 3. Policy content (must match the product)

Policies describe **this** app’s data, not a generic SaaS template.

### Privacy

- Operator identity (section 1).
- What we collect: owner register (first name, email, phone, password); guest booking (first name, last name, phone, consent time, slot, service); admin client records (name, phone, optional email/note); locale; theme in `localStorage`; optional Google Maps Places queries when the owner accepted Maps; web-push endpoint if they allowed the OS prompt; Stripe customer/subscription ids **when billing is live**; server logs (IP, user-agent) for security, short retention.
- What we do **not** collect today: payment card numbers on Bookslot pages (Stripe Checkout when live); guest email on booking; analytics pixels; ad profiles.
- Purposes: account, salon site, appointments, security, later billing, optional Maps autocomplete, optional booking alerts / web push.
- Recipients: hosting (UI + API + Mongo + Redis), email/SMS providers for verification and booking mail, Google Maps **only if consented**, Stripe **when billing is live**. No sale of data.
- Roles: owner account = Denys controller; guest bookings = salon controller, Bookslot processor.
- Retention: account until deletion + 30-day grace; reservations until the salon deletes the client or the owner account is purged; logs time-limited.
- Rights: access and correction via `support@bookslot.online`; deletion via Account page, admin Delete client, or `/privacy/delete-request`.
- Transfers: hosting may be in the EU (Frankfurt called out in deploy docs as typical). No pretence of unique SCCs paperwork we have not signed — say we use processors and keep data to run the service.
- Children: Bookslot accounts are for adult business operators. Salons must not use the product to collect children’s data beyond a parent booking a kids’ service in the parent’s name.

### Terms

- Who may use the platform (salon owners) vs a salon site (their guests).
- **Salon owner is the publisher (non-negotiable):** everything they put on `{hostLabel}.bookslot.online` is theirs — photos, logos, text, prices, claims, reviews, personal data of their clients, and any sensitive or illegal material. Bookslot does not check, edit, or approve that content before it goes live. If a third party sues over that content, the claim is against the salon owner. The owner **indemnifies** Denys Panasiuk / Bookslot (legal fees and damages) for content they published.
- Photo/upload warranty: they own it or have a license; they have the right to show people in the photos.
- No fake reviews or invented testimonials.
- Acceptable use: no malware, no scraping personal data, no illegal services, no content that is illegal to host (hate, child sexual abuse material, etc.). Bookslot may unpublish or delete a site after a notice, without becoming the editor of other sites.
- Processor clause for guest data (salon = controller).
- Service described honestly: booking site + calendar; some admin routes may be unfinished — do not promise “every conceivable feature.”
- Billing: none today; email before first charge; then refunds section.
- Limitation of liability **for the software**: the amount the owner paid Bookslot in the last 12 months, or **zero** while unpaid. This cap is about outages and the tool. It does not make Bookslot the publisher of salon content. Death/personal-injury and Bookslot’s own fraud are not disclaimed.
- Contact: support@bookslot.online.

### Salon owner is the publisher (product, not only Terms)

Code must match the Terms so a plaintiff cannot say Bookslot acted like an editor.

1. **Publish checkbox (required, stored).** Onboarding `StepPublish` and any later re-publish: required box, submit disabled until checked: “I am responsible for everything on this site, including photos, text, and client information. I have the right to use every image. Bookslot only provides the software.” Store `contentResponsibilityAcceptedAt` on the workspace. `POST .../workspaces/{id}:publish` returns **400** without it.
2. **Salon footer** (`StorefrontView`): `© {year} {salon title}`. Line: “This website is operated by {salon title}. Bookslot provides the booking software.” Links: Report content (`/report`), Bookslot Terms, Bookslot Privacy. **Remove** `© Bookslot · bookslot.online` as the salon copyright line (that currently makes Bookslot look like the publisher).
3. **Report content** (`/report`): URL or host label, what is wrong (copyright / personal data / illegal / other), reporter email, details. POST `/api/v1/bookslot/public/content-reports` → store `bookslot_content_reports` + email `support@bookslot.online`. No login. Rate-limit by IP. Admin/platform may **unpublish** the workspace after review. This is notice-and-takedown (EU hosting / DSA-style). Ignoring notices is how a host becomes liable; a “we are never responsible” sentence without a report button is weaker, not stronger.
4. **Upload surfaces** (onboarding visual, admin gallery/logo/service photos): short persistent note under the file picker: “Only upload photos you own or have a license to use. You are responsible for this site.” Not a second blocking checkbox on every file (the publish box is the legal gate).

### Refund

- **Today:** no subscription charges. Publishing does not take a card.
- **When billing starts:** we email first. Existing “free until we tell you” landing line stays true until that email.
- **First paid charge:** 14-day money-back (full refund of that first charge). After 14 days, **cancel at period end** — the paid month continues, then stops. No prorated refund except where mandatory law says otherwise.
- Stripe / chargebacks: we cooperate; fraud is not a refund.
- **Not covered:** guest no-shows, salon service quality, deposits a salon might take later. Those are the salon’s.

### Cookies

Table of names, purpose, expiry, type:

| Name / storage | Type | Purpose | Consent |
|---|---|---|---|
| `at` | Necessary | Login session | Always |
| OAuth `oauth_*` | Necessary | Google/OAuth handshake (if used) | Always |
| `app_locale` | Necessary | Language the user picked (or first-visit detection) | Always |
| `theme` (`localStorage`) | Necessary | Light/dark/system they picked | Always |
| `bookslot_cookie_consent` | Necessary | Remembers cookie choice | Always |
| Google Maps Places JS | Optional functional | Address autocomplete for owners | Opt-in |
| Analytics | — | **Not used** | Shown as off, cannot enable |
| Ads / marketing pixels | — | **Not used** | Shown as off, cannot enable |
| Web push subscription | Separate | OS notification permission, not a cookie | Browser prompt |

### Licenses

- Plus Jakarta Sans: SIL Open Font License, via `next/font/google`.
- Lucide icons: ISC.
- Bookslot wordmark/mark in `public/brand/`: operator-owned.
- Demo salon visuals: **only** replacement assets created for this pass (see §8).
- Next.js / React: their OSS licenses, one-line pointer.

## 4. Cookie banner and Maps gate

`components/legal/CookieBanner.tsx` mounted from root `Providers` (platform, salon, auth, admin). Not a modal wall: bottom bar, page stays readable.

- First visit with no stored choice: show banner.
- Buttons, equal visual weight, **Necessary only** is the first/default action; **Accept optional** is the second; text link **Customize**.
- Customize: Necessary always on; **Google Maps Places** toggle (default off); Analytics row “Not used”; Ads row “Not used”.
- Persist `localStorage` key `bookslot_cookie_consent`: `{ v: 1, maps: boolean, decidedAt: string }`.
- Footer “Cookies” and `/cookies` “Change choices” reopen customize.
- `lib/legal/cookieConsent.ts`: `readCookieConsent()`, `setCookieConsent()`, `hasMapsConsent()`.
- `loadGoogleMapsPlaces` in `lib/bookslot/googleMapsLoader.ts` **returns without injecting the script** unless `hasMapsConsent()`. `AddressPlacesFields` shows a short “Enable Maps in cookie settings” note and keeps the plain address text fields working.
- Guests never load Maps on the storefront (already true: Maps search is an outbound link). Do not add a map embed on public salon pages.

No third-party CMP.

## 5. Form consent

Reusable `components/legal/ConsentCheckbox.tsx`: labeled checkbox, links to `/privacy` and `/terms` as needed, `required`, submit disabled until checked, `aria-invalid` when they try without it.

| Form | Box copy (EN, then translate) | Stored |
|---|---|---|
| Register | “I agree to the Terms and Privacy Policy.” | User `termsAcceptedAt` Instant; reject register without it |
| Guest booking | “I agree that this salon and Bookslot may use my name and phone to make this appointment.” | Reservation `guestConsentAt`; API **400** if missing |
| Admin add client | “I have this person’s permission to save their details.” | Patron `staffAttestedConsentAt`; API **400** on create if missing. Edit of an existing client does not re-prompt |
| Publish site | “I am responsible for everything on this site, including photos, text, and client information. I have the right to use every image. Bookslot only provides the software.” | Workspace `contentResponsibilityAcceptedAt`; publish **400** without it |
| Login, forgot, reset, account profile edit | None | Privacy link on auth screens |

Web push stays the browser `Notification.requestPermission` flow. Do not add a second cookie-style box.

## 6. Data minimization

Do **not** add fields. Keep:

- Register (`POST /api/auth/register`): existing fields only (name, email, phone, password), plus `termsAcceptedAt`. Do not add birthday, gender, or other profile fields.
- Booking: given name, family name, phone (no guest email).
- Admin client: existing given/family/phone/email/note — email and note stay optional.

Do not add birthday, gender, tracking ids, or newsletter signup in this pass.

## 7. Deletion

### Owner account

Account page (`app/admin/account/page.tsx`): danger zone **Delete my account**. Confirm dialog (type-to-confirm email or explicit “Delete”). Calls existing `DELETE` `/api/v1/users/me` (`UserRestController.deleteMe`). Copy explains 30-day grace and cancel-via-email already sent by `AccountDeletionService`.

### Purge must cover Bookslot (today it does not)

`AccountDeletionPurgeServiceImpl` only deletes shop orders, address book, challenges, MFA, and the user. It **must** also, for `ownerUserId = login`:

- Find workspaces with `ownerUserId = login`. Delete their `bookslot_treatments`, `bookslot_reservations`, `bookslot_patrons`, `bookslot_portfolio_assets`, `bookslot_workspace_settings`, `bookslot_push_subscriptions`, `bookslot_subscriptions`, `bookslot_workspace_claims`, `bookslot_translation_jobs`, then delete the `bookslot_workspaces` documents. `hostLabel` becomes free. Do not leave guest names or phones in Mongo for that owner.

Tests: `AccountDeletionPurgeServiceImplTest` extended with Bookslot collections. If a collection is missed, the task is not done.

### Salon client

Keep existing Delete client in admin. Privacy policy points salons to it.

### Guest without an account

`/privacy/delete-request`: salon host or name, phone (required), optional name, optional message. POST `/api/v1/bookslot/public/privacy-deletion-requests`. Server stores a record (`bookslot_privacy_deletion_requests`) and emails `support@bookslot.online`. No login. Rate-limit by IP. This is the paper trail; a human (Denys or the salon) completes deletion using admin Delete client / reservation tools.

## 8. Demo photos and copyright

Replace every file under `public/assets/demo/*.jpg` (heroes, service shots, velvet logos) with **original** assets: brand letter-marks and simple geometric/salon-neutral PNG/SVG generated for Bookslot, plus existing `public/brand/bookslot-*.png` where a logo is needed.

Update:

- UI public files.
- Server seed (`BookslotSeedRunner` / velvetnails) to the new paths.
- Tests that hardcode `/assets/demo/velvet-mark.jpg` etc.

Do not keep unlicensed nail photography in the repo. Demo copy must stay obviously a demo (already “View the demo”).

## 9. Marketing claims

- **Do not** add testimonials, star ratings, or “customers say.”
- Change `priceIncluded` (“Every feature on Bookslot is included”) to a true line: the live product is the site, services, calendar, and bookings. Unfinished admin stubs are not “included.”
- Keep price figures, “card not required to publish,” and “we will tell you before billing starts” — they match billing design.
- Footer copyright: `© 2026 Denys Panasiuk · Bookslot`.

## 10. Accessibility (WCAG 2.2 AA)

Scope: every **user-reachable** route (landing, legal, auth, onboarding, salon storefront + booking sheet, admin items in the nav). Routes not in nav still inherit global contrast.

- **Contrast:** raise `--muted-foreground` (and any footer/placeholder mix that fails) so normal text is ≥ 4.5:1 on `--background` in light and dark. Check `--accent` on buttons too.
- **Alt:** content images use a real `alt` (salon name, service name). Decorative `alt=""`. `BookslotImage` already requires `alt`.
- **Keyboard:** tab order, visible `focus-ring`, Escape closes dialogs/booking sheet, no keyboard trap. Date/time widgets reachable.
- **Buttons:** icon-only controls have `aria-label` with the action. Primary submits use the action (“Create account”, “Book appointment”, “Delete my account”), not a generic “OK.”
- **Forms:** every input has a visible label (or `aria-label`); errors use `aria-invalid` + `aria-describedby` (booking phone already does).
- **Motion:** existing `prefers-reduced-motion` on invite pulse stays.
- **Lang:** legal pages set `lang` from locale; root `html lang` should follow the detected locale (already a known gap if still hardcoded `uk`).

Verification: Vitest/axe on landing, register, login, booking sheet, `/privacy`, admin calendar; plus a keyboard pass of those. Contrast documented with the token values chosen.

## 11. Tracking inventory (authoritative)

| Mechanism | Status after this work |
|---|---|
| Google Analytics / Meta / Hotjar / etc. | Not present; do not add |
| Google Maps Places | Owner address fields only, after Maps consent |
| Outbound Google Maps link on salon contact | User-initiated navigation; not our cookie |
| Stripe.js / Checkout | Only when billing is actually started; then listed on Cookie + Privacy |
| Web push / FCM | Opt-in via OS; listed in Privacy |
| Auth + locale cookies | Necessary |

## 12. Components and data flow

```
Root Providers
  CookieBanner → localStorage bookslot_cookie_consent
  AddressPlacesFields → hasMapsConsent() → loadGoogleMapsPlaces
RegisterForm → ConsentCheckbox → POST register + termsAcceptedAt
BookingSheet → ConsentCheckbox → POST reservations:request + guestConsentAt
Admin clients create → ConsentCheckbox → POST patron + staffAttestedConsentAt
StepPublish → responsibility checkbox → POST publish + contentResponsibilityAcceptedAt
Account page → DELETE /users/me → grace → AccountDeletionPurgeService (Bookslot collections)
Guest form → POST privacy-deletion-requests → email support
/report → POST content-reports → email support → optional unpublish
```

Server rejects register / reservation create / patron create without the consent timestamp. UI cannot be the only gate.

## 13. Error handling

- Banner storage missing (private mode): treat as no choice; show banner; Maps stays off.
- Deletion API 401: send to login.
- Deletion API fail: show error, do not claim the account is deleted.
- Guest request fail: show error; mailto fallback `support@bookslot.online`.
- Register/booking without checkbox: native/required + inline error; no network call.

## 14. Testing

- `salonHostPaths.test.ts`: legal URLs not rewritten on salon hosts.
- `cookieConsent.test.ts`: default Maps off; necessary-only vs accept-optional.
- `googleMapsLoader` / AddressPlacesFields: no script tag without consent.
- Register / BookingSheet / clients page: submit disabled without checkbox; enabled with.
- Reservation API: 400 without `guestConsentAt`.
- Patron create: 400 without `staffAttestedConsentAt`.
- Publish API: 400 without `contentResponsibilityAcceptedAt`.
- Salon footer: salon name as operator; no `© Bookslot` as the salon copyright.
- `/report` exists on salon hosts (not rewritten to `/salon/report`).
- Purge: Bookslot workspace + reservation + patron rows gone.
- Legal pages render for `en` and `uk` at least; footer contains imprint name.
- Contrast tokens: unit test or computed-style assertion that muted text ratio ≥ 4.5.
- No remaining `public/assets/demo/*.jpg` nail photos (file glob test or seed path test).

## 15. Non-goals

- Lawyer-certified documents; CCPA/LGPD/UK addenda; OneTrust.
- Full GDPR data-export ZIP.
- Per-salon custom policy CMS.
- Blocking cookie wall.
- Using a friend’s IČO.
- Adding analytics so the banner has something extra to sell.

## 16. Honest limits (cannot be 90%+ sure)

These stay true after implementation:

1. Policy wording is careful and matched to the code; it is **not** a substitute for a lawyer if a regulator or plaintiff shows up. Anyone can **file** a lawsuit; the point of the publisher split + indemnity + notice-and-takedown is that Bookslot is the **host**, not the salon’s editor — not that the inbox stays empty forever.
2. **Salon-uploaded** files: Bookslot cannot cryptographically prove the owner has a license. That is why the owner is the publisher, ticks a responsibility box at publish, indemnifies Bookslot, and the salon footer names **them**. If they upload stolen photos or illegal content, the product position is: that is their site. Bookslot still **must** act on a valid notice (unpublish) or EU hosting protection does not apply.
3. **Postal address** is “on request” until Denys confirms a publishable address — weaker than a full EU imprint.
4. **Worldwide** visitors: we apply EU/UA as the strict baseline; we do not certify every country’s law.
5. **Stripe live behaviour** (tax invoices, cooling-off for digital services once billing exists) needs a pass the day billing is switched on — the Refund page already states the commercial rule.
6. Purge completeness is only as good as the collections we list; a later Mongo collection must be added to the purge checklist.

## Coverage matrix (user checklist)

| Ask | Where |
|---|---|
| Privacy policy page | `/privacy` |
| Terms and conditions | `/terms` |
| Refund policy | `/refund` |
| Cookie policy | `/cookies` |
| Cookie banner that actually asks | CookieBanner + Maps gate |
| Consent box on every form | Register, booking, new client; documented exceptions |
| Only collect the data you need | §6 |
| Way to delete it on request | Account delete + client delete + guest form + purge fix |
| Check what’s tracking people | §11 |
| Color contrast | §10 |
| Alt text on every image | §10 + demo replacement |
| Keyboard-friendly forms | §10 |
| Buttons that say what they do | §10 |
| Full accessibility pass | §10 scope |
| Remove fake reviews | None present; Terms forbid |
| Remove claims you can’t prove | `priceIncluded` rewrite |
| Real business name and address | Name yes; address on request until confirmed |
| Copyright on every image | Replace **platform** demo assets; salon uploads are the owner’s (publish warranty + footer + `/report`) |
| Licenses for fonts and photos | `/licenses` |
| Check laws where customers live | EU/UA baseline; no worldwide-compliance claim |
