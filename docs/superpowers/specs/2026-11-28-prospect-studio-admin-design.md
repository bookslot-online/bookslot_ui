# Prospect studio admin

Date: 2026-11-28. Operator: platform SUPERADMIN building an unclaimed client site.

## Problem

1. **Taken address is easy to miss.** `/admin/platform/sites/new` has no live availability check. A taken host is a generic submit error. The operator needs to see **this exact URL is taken** before they hit Create.
2. **The 3-service “Finish site” form is the wrong editor.** Sales needs the real studio: any number of services, hero copy and photos, per-service photos and descriptions, hours. That UI already exists under `/admin/*`.
3. **Onboarding cannot be that editor.** `POST /onboarding/workspaces` **binds `workspaceId` on the logged-in user**. Sam would become the salon owner (billing, claim). The wizard is also capped at three services and has no hero/service media.

## Decision

Reuse onboarding’s **live host check**, not the onboarding wizard. After a free address is provisioned as **UNCLAIMED**, open the **real salon admin** for that workspace. SUPERADMIN already passes `BookslotWorkspaceGuard`. The UI today only reads workspace from the JWT, which is empty for Sam.

## Flow

1. Queue → **New site**.
2. Type a host. Debounced public availability (same API as onboarding). Taken → invalid field + alert `{label}.bookslot.online is already taken. Pick another address.` Create disabled until `reason === "ok"`.
3. Create via **platform provision** (`createPlatformWorkspace`). Never `createOnboardingWorkspace`.
4. Land on `/admin/calendar?workspaceId={id}` with salon chrome.
5. Glass banner: this is an unclaimed client site · **Back to Client sites** (clears the support workspace and returns to `/admin/platform/sites`).
6. Queue **Draft** primary is **Continue** → same studio URL. Waiting / expired / claimed stay copy / new link / open storefront.
7. `/admin/platform/sites/[workspaceId]` redirects to `/admin/calendar?workspaceId=`.

## Support workspace (UI only)

- Query `workspaceId` on any `/admin/*` page (except `/admin/platform/*`) is accepted **only if** `hasPlatformAdminAccess`.
- Persist in `sessionStorage` key `bookslot.platformSupportWorkspaceId` so calendar → services → site keep the same tenant.
- `currentAdminWorkspaceId()` for platform admin: support id if set, else JWT (usually empty).
- Salon owners ignore the query and storage.
- **Do not write** `user.parameters.workspaceId` on Sam.
- AdminShell must **not** bounce platform admin to `/admin/platform/sites` when a support workspace is active.

## Taken-address UI

Reuse `.field-control[aria-invalid="true"]`. `role="alert"` when taken, reserved, or invalid. Available: muted success line with the same URL. Checking: “Checking address…”. Fetch fail: retry. Submit stays off while checking or not `ok`.

## Copy (EN / UK)

- Taken: `{label}.bookslot.online is already taken. Pick another address.` / `{label}.bookslot.online вже зайнята. Оберіть іншу адресу.`
- Free: `{label}.bookslot.online is free.` / `{label}.bookslot.online вільна.`
- Continue: `Continue` / `Продовжити`
- Banner: `You are building {host}.bookslot.online. The client has not claimed it.` / `Ви збираєте {host}.bookslot.online. Клієнт ще не забрав сайт.`
- Banner back: `Client sites` / `Сайти для клієнтів`

## Out of scope

- Binding Sam’s JWT to the prospect workspace.
- Rewriting onboarding for owners.
- New server APIs (guard already allows SUPERADMIN).
- Claim TTL, billing, storefront claim banner.
- Committing unrelated dirty files on `feat/billing-when-to-charge`.
