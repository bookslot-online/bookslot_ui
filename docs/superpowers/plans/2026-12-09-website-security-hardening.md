# Website security hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Subagents MUST use superpowers:test-driven-development (failing test first). Defensive only: never write exploit PoCs, payloads, or attack procedures.

**Goal:** Close Bookslot’s hardening bar so mutating APIs require auth and workspace ownership, browsers get security headers, CORS is least-privilege in production, webhooks stay signed, deletes are rate-limited and snapshotted, client env is an allowlist, and CI fails on production npm high/critical vulns.

**Architecture:** Spring remains the security gate (`SecurityConfig` + `BookslotWorkspaceGuard` + method security). Next.js adds browser headers and a public-env allowlist. Mongo has no Postgres RLS — `BookslotWorkspaceGuard` is the tenant boundary. Destructive deletes keep hard-delete (GDPR) but write an audit row with a JSON snapshot first. Account deletion already has a 30-day grace period — do not change that product behavior.

**Tech Stack:** Next.js 16 / Vitest in `bookslot_ui`. Spring Boot / JUnit / Mongo in `bookslot_server`. No new UI kit, no WAF product, no Snyk SaaS.

**Repos (this worktree):**

- UI: `/Users/s4mdeveloper/git/bookslot_ui-website-security`
- Server: `/Users/s4mdeveloper/git/bookslot_server-website-security`

Work **in these paths**. Never `git add -A`. Do not commit `.env`, `.env.local`, or secret values. Stage only task-listed files. Java: IntelliJ Maven `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` with `-o` when possible. UI: `npx vitest run <file>`.

**Source checklist:** OWASP Top 10 + the 10-item agent hardening bar (auth, ownership, no client secrets, tenant isolation, rate-limit+audit, backup-before-delete, webhook signatures, npm audit CI, headers+CORS, secrets in env).

## Global Constraints

- Dual-repo; commit on `feat/website-security-hardening` in each repo the task touches.
- TDD. Watch the test fail for the right reason before production code.
- Defensive only. No exploit PoCs, no attacking live systems, no printing secret values in tests, reports, or commits.
- Production CORS origins: `https://bookslot.online` and `https://*.bookslot.online` plus local `http://localhost:3000` and `http://*.localhost:3000`. Dev-tunnel origins (`*.ngrok-free.dev`, `*.trycloudflare.com`) only when `app.cors.allow-dev-tunnels=true` (dev profile).
- Remove the specific ngrok hostname from CORS. Use the wildcard only in dev.
- NEXT_PUBLIC allowlist (exact): `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN`. Maps key is a browser key restricted by HTTP referrer — allowed. No service-role / JWT signing / Stripe secret in the UI.
- `resolveAdminWorkspaceId` must not fall back to `NEXT_PUBLIC_DEV_WORKSPACE_ID`.
- Browser headers (exact values):
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), autoplay=*`
  - `Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob: https:; font-src 'self' https://fonts.gstatic.com data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://maps.googleapis.com https://maps.gstatic.com; connect-src 'self' https://bookslot.online https://*.bookslot.online http://127.0.0.1:9999 http://localhost:9999 https://maps.googleapis.com https://maps.gstatic.com; worker-src 'self'; upgrade-insecure-requests`
- Next image `remotePatterns` must not use hostname `**`. Allowed hosts: `localhost`, `127.0.0.1`, `bookslot.online`, `**.bookslot.online`.
- Public API allowlist must match today’s intended anonymous surface; do not newly expose `/api/v1/**`.
- Tenant isolation: non-platform users may only act on `user.parameters.workspaceId` (or `bookslotWorkspaceId`). Mismatch → 403 `workspace_forbidden`.
- Destructive audit collection: `bookslot_security_audit`. Rate limit: 30 deletes per actor per hour.
- `application-dev.yml` must not contain `sk-`, `sk-proj-`, or a raw SMTP password. Use `${ENV}` placeholders. Do not write real secret values into the plan, tests, or commits.
- CI: `npm audit --omit=dev --audit-level=high` (production deps only). Do not major-bump vitest in this plan.
- Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn`. Retry without `-o` if offline fails.

## File structure

**Create (UI)**

- `lib/security/httpHeaders.ts` — header list consumed by `next.config.ts`
- `lib/security/httpHeaders.test.ts`
- `lib/security/publicEnvAllowlist.ts`
- `lib/security/publicEnvAllowlist.test.ts`
- `.github/workflows/security.yml`

**Modify (UI)**

- `next.config.ts` — headers + tightened `images.remotePatterns`

**Create (server)**

- `PublicEndpointPolicy.java` + test
- `BookslotCorsOrigins.java` + test
- `BookslotWorkspaceGuardTest.java`
- `StripeWebhookSignatureVerifier.java` + `StripeWebhookControllerTest.java`
- `BookslotSecurityAuditEvent.java`, repository, `BookslotSecurityAuditService.java` + test
- `KeyedHourlyRateLimiter.java` (package-visible OK) + test, used by deletes
- `PublicEndpointPolicyTest.java`, `BookslotCorsOriginsTest.java`

**Modify (server)**

- `SecurityConfig.java` — use policy + CORS helper + `app.cors.allow-dev-tunnels`
- `application-dev.yml` — `app.cors.allow-dev-tunnels: true`; strip embedded live secrets
- `application-prod.yml` — `app.cors.allow-dev-tunnels: false` (or omit, default false)
- `application.yml` — default `app.cors.allow-dev-tunnels: false`
- `StripeWebhookController.java` — call verifier
- `BookslotAdminTreatmentService.delete`, `BookslotPatronService.delete`, `BookslotReservationService.delete`, `BookslotAdminPortfolioService.delete` — rate limit + audit snapshot then delete
- Existing treatment/patron/reservation/portfolio tests — IDOR: guard failure must skip `deleteById`

---

### Task 1: Mutating `/api/v1` routes require authentication

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/config/security/PublicEndpointPolicy.java`
- Create: `bookslot_server/src/test/java/com/panasiuk/pidkati/config/security/PublicEndpointPolicyTest.java`
- Modify: `bookslot_server/src/main/java/com/panasiuk/pidkati/config/security/SecurityConfig.java`

**Interfaces:**

- Produces: `PublicEndpointPolicy.isPublic(String method, String path): boolean`
- Consumes: current `SecurityConfig` permitAll list (do not add new public routes)

Anonymous (only these):

- Any `OPTIONS /**`
- `/api/auth/**`
- `/api/log`, `/actuator/health`, `/error`
- `/api/v1/stripe/webhook` (signature, not JWT)
- `GET /api/v1/shop/products`, `GET /api/v1/shop/products/**`
- `GET /api/v1/shop/reviews`, `GET /api/v1/shop/reviews/**`
- `GET /api/v1/bookslot/public/host-labels/*/available`
- `GET /api/v1/bookslot/public/**`
- `POST /api/v1/bookslot/public/reservations:request`
- `POST /api/v1/bookslot/public/privacy-deletion-requests`
- `POST /api/v1/bookslot/public/content-reports`

Everything else, including `POST/PUT/PATCH/DELETE /api/v1/bookslot/admin/**` and `DELETE /api/v1/users/me`, is not public.

- [ ] **Step 1: Write the failing test**

`PublicEndpointPolicyTest.java`:

```java
package com.panasiuk.pidkati.config.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PublicEndpointPolicyTest {

    @Test
    void adminMutationsAreNotPublic() {
        assertFalse(PublicEndpointPolicy.isPublic("DELETE", "/api/v1/bookslot/admin/treatments/t1"));
        assertFalse(PublicEndpointPolicy.isPublic("POST", "/api/v1/bookslot/admin/treatments"));
        assertFalse(PublicEndpointPolicy.isPublic("PATCH", "/api/v1/bookslot/admin/workspaces/ws_x"));
        assertFalse(PublicEndpointPolicy.isPublic("DELETE", "/api/v1/users/me"));
        assertFalse(PublicEndpointPolicy.isPublic("GET", "/api/v1/bookslot/admin/treatments"));
    }

    @Test
    void intendedAnonymousSurfaceIsPublic() {
        assertTrue(PublicEndpointPolicy.isPublic("OPTIONS", "/api/v1/bookslot/admin/treatments"));
        assertTrue(PublicEndpointPolicy.isPublic("POST", "/api/auth/login"));
        assertTrue(PublicEndpointPolicy.isPublic("GET", "/actuator/health"));
        assertTrue(PublicEndpointPolicy.isPublic("POST", "/api/v1/stripe/webhook"));
        assertTrue(PublicEndpointPolicy.isPublic("GET", "/api/v1/bookslot/public/storefront"));
        assertTrue(PublicEndpointPolicy.isPublic("POST", "/api/v1/bookslot/public/reservations:request"));
        assertTrue(PublicEndpointPolicy.isPublic("POST", "/api/v1/bookslot/public/privacy-deletion-requests"));
        assertTrue(PublicEndpointPolicy.isPublic("POST", "/api/v1/bookslot/public/content-reports"));
        assertFalse(PublicEndpointPolicy.isPublic("POST", "/api/v1/bookslot/public/treatments"));
        assertFalse(PublicEndpointPolicy.isPublic("DELETE", "/api/v1/bookslot/public/reservations/r1"));
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn -o -Dtest=PublicEndpointPolicyTest test`

Expected: FAIL — class not found.

- [ ] **Step 3: Write minimal implementation**

`PublicEndpointPolicy.java` using `org.springframework.util.AntPathMatcher`. `isPublic` returns true for OPTIONS any path, then AUTH/anonymous paths, then GET public patterns, then POST public patterns. No other methods.

Wire `SecurityConfig.filterChain` to the same lists (iterate arrays from the policy’s public constants so the matcher and the filter cannot drift). Keep JWT filter as today.

- [ ] **Step 4: Run test to verify it passes**

Run: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn -o -Dtest=PublicEndpointPolicyTest test`

Expected: PASS

- [ ] **Step 5: Commit** (server only)

```bash
git add src/main/java/com/panasiuk/pidkati/config/security/PublicEndpointPolicy.java \
  src/test/java/com/panasiuk/pidkati/config/security/PublicEndpointPolicyTest.java \
  src/main/java/com/panasiuk/pidkati/config/security/SecurityConfig.java
git commit -m "$(cat <<'EOF'
fix: keep anonymous API surface on an explicit allowlist

EOF
)"
```

---

### Task 2: Mutating routes check workspace ownership

**Files:**

- Modify: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminTreatmentServiceTest.java`
- Modify: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotPatronServiceTest.java`
- Modify: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotReservationServiceTest.java`
- Create if missing equivalent tests for portfolio delete in `BookslotAdminPortfolioServiceTest.java` (create the test class if it does not exist)
- Production delete methods already call `workspaceGuard.assertCanAccessWorkspace` — do not remove those calls. If a test proves a gap, add the missing call only.

**Interfaces:**

- Consumes: `BookslotWorkspaceGuard.assertCanAccessWorkspace(String)`
- Produces: delete methods must not call `deleteById` when the guard throws 403

- [ ] **Step 1: Write the failing tests**

Pattern for treatments (repeat for patron, reservation, portfolio):

```java
@Test
void delete_skipsRepositoryWhenWorkspaceForbidden() {
    BookslotTreatment existing = new BookslotTreatment().setId("t1").setWorkspaceId("ws_other");
    when(treatmentRepository.findById("t1")).thenReturn(Optional.of(existing));
    org.mockito.Mockito.doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN, "workspace_forbidden"))
            .when(workspaceGuard).assertCanAccessWorkspace("ws_other");

    ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.delete("t1"));
    assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    verify(treatmentRepository, never()).deleteById("t1");
}
```

- [ ] **Step 2: Run tests — they must fail only if production code is missing the guard (if they already fail for a missing test class, that is RED). If they pass because the guard is already called, keep the tests as the regression net and still commit.**

Run: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn -o -Dtest=BookslotAdminTreatmentServiceTest,BookslotPatronServiceTest,BookslotReservationServiceTest,BookslotAdminPortfolioServiceTest test`

- [ ] **Step 3: If RED because a delete method skips the guard, add `workspaceGuard.assertCanAccessWorkspace(existing.getWorkspaceId())` immediately before `deleteById`.**

- [ ] **Step 4: Tests pass**

- [ ] **Step 5: Commit** (server)

```bash
git commit -m "$(cat <<'EOF'
test: refuse cross-workspace deletes before removing rows

EOF
)"
```

---

### Task 3: No service-role keys in the client bundle

**Files:**

- Create: `bookslot_ui/lib/security/publicEnvAllowlist.ts`
- Create: `bookslot_ui/lib/security/publicEnvAllowlist.test.ts`

**Interfaces:**

- Produces: `export const PUBLIC_ENV_ALLOWLIST = ["NEXT_PUBLIC_API_BASE_URL", "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY", "NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN"] as const`
- Produces: `export function isPublicEnvName(name: string): boolean`
- `resolveAdminWorkspaceId` already ignores `NEXT_PUBLIC_DEV_WORKSPACE_ID` — keep that test

- [ ] **Step 1: Failing test**

```ts
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PUBLIC_ENV_ALLOWLIST, isPublicEnvName } from "./publicEnvAllowlist";

describe("publicEnvAllowlist", () => {
  it("allows only browser-safe names", () => {
    expect(PUBLIC_ENV_ALLOWLIST).toEqual([
      "NEXT_PUBLIC_API_BASE_URL",
      "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
      "NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN",
    ]);
    expect(isPublicEnvName("NEXT_PUBLIC_API_BASE_URL")).toBe(true);
    expect(isPublicEnvName("NEXT_PUBLIC_DEV_WORKSPACE_ID")).toBe(false);
    expect(isPublicEnvName("STRIPE_SECRET_KEY")).toBe(false);
    expect(isPublicEnvName("JWT_SECRET")).toBe(false);
  });

  it("keeps .env.example NEXT_PUBLIC_ keys on the allowlist", () => {
    const example = readFileSync(resolve(process.cwd(), ".env.example"), "utf8");
    const names = [...example.matchAll(/^(NEXT_PUBLIC_[A-Z0-9_]+)=/gm)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(isPublicEnvName(name)).toBe(true);
    }
  });
});
```

- [ ] **Step 2:** `npx vitest run lib/security/publicEnvAllowlist.test.ts` — FAIL, module missing

- [ ] **Step 3: Implementation**

```ts
export const PUBLIC_ENV_ALLOWLIST = [
  "NEXT_PUBLIC_API_BASE_URL",
  "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
  "NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN",
] as const;

export function isPublicEnvName(name: string): boolean {
  return (PUBLIC_ENV_ALLOWLIST as readonly string[]).includes(name);
}
```

- [ ] **Step 4:** tests PASS including existing `lib/auth/jwtWorkspace.test.ts`

- [ ] **Step 5: Commit** (UI)

```bash
git commit -m "$(cat <<'EOF'
fix: allowlist browser-exposed env names

EOF
)"
```

---

### Task 4: Tenant isolation (Mongo stand-in for RLS)

**Files:**

- Create: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotWorkspaceGuardTest.java`
- Modify only if a real bug is proven: `BookslotWorkspaceGuard.java`

**Interfaces:**

- Consumes: `UserRepository.findById`, `SecurityContextHolder`
- Behavior: platform ADMIN/SUPERADMIN may access any workspace; a salon owner bound to `ws_a` is forbidden from `ws_b`; blank workspace → 400 `workspace_required`; missing auth → 401 `unauthorized`

- [ ] **Step 1: Failing tests** using Mockito `UserRepository` and a real `BookslotWorkspaceGuard`. Set `SecurityContextHolder` with `UsernamePasswordAuthenticationToken`.

```java
@Test
void salonOwnerCannotAccessAnotherWorkspace() {
    User owner = new User().setLogin("maria").setParameters(Map.of("workspaceId", "ws_a"));
    when(userRepository.findById("maria")).thenReturn(Optional.of(owner));
    SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken("maria", "n", List.of(new SimpleGrantedAuthority("ROLE_SALON_OWNER"))));
    BookslotWorkspaceGuard guard = new BookslotWorkspaceGuard(userRepository);
    ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> guard.assertCanAccessWorkspace("ws_b"));
    assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
}

@Test
void salonOwnerCanAccessBoundWorkspace() {
    // same setup, assertCanAccessWorkspace("ws_a") does not throw
}

@Test
void platformAdminCanAccessAnyWorkspace() {
    User admin = new User().setLogin("admin").setRoles(List.of("ADMIN"));
    when(userRepository.findById("admin")).thenReturn(Optional.of(admin));
    SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken("admin", "n", List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))));
    new BookslotWorkspaceGuard(userRepository).assertCanAccessWorkspace("ws_other");
}
```

Clear the context in `@AfterEach`.

- [ ] **Step 2:** `mvn -o -Dtest=BookslotWorkspaceGuardTest test` — FAIL until class/tests exist

- [ ] **Step 3:** Only change `BookslotWorkspaceGuard` if a test fails against current logic

- [ ] **Step 4:** PASS

- [ ] **Step 5: Commit** (server)

```bash
git commit -m "$(cat <<'EOF'
test: isolate salon tenants through the workspace guard

EOF
)"
```

---

### Task 5: Rate-limit and audit destructive deletes

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/KeyedHourlyRateLimiter.java` (move logic from `HourlyIpPostRateLimiter`; keep `HourlyIpPostRateLimiter` as a 10/hour wrapper or replace its body to delegate)
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotSecurityAuditEvent.java`
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotSecurityAuditRepository.java`
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotSecurityAuditService.java`
- Create: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotSecurityAuditServiceTest.java`
- Modify: `HourlyIpPostRateLimiter.java` to delegate (do not change public POST limit of 10)
- Modify: treatment/patron/reservation/portfolio `delete` methods to call audit service
- Modify matching service tests to stub the new dependency

**Interfaces:**

```java
public class BookslotSecurityAuditService {
  public static final int MAX_DELETES_PER_HOUR = 30;
  public void recordDelete(String actorLogin, String clientIp, String action, String resourceType,
                           String resourceId, String workspaceId, String snapshotJson);
}
```

`KeyedHourlyRateLimiter.check(String key)` throws 429 `rate_limited` after N hits in the rolling hour.

`BookslotSecurityAuditEvent`: `@Document("bookslot_security_audit")` fields `id`, `at`, `actorLogin`, `clientIp`, `action`, `resourceType`, `resourceId`, `workspaceId`, `snapshotJson`.

For this task, `snapshotJson` may be `null` — Task 6 fills it. Still persist the actor/action/ids.

Actor: `workspaceGuard.requireCurrentUser().getLogin()`. IP: pass `"unknown"` from services in this task (no HttpServletRequest in services today). Do not plumb request IP through every controller unless already available.

- [ ] **Step 1: Tests**

```java
@Test
void recordDelete_persistsActorAndResource() {
    // mock repo + limiter that always allows
    service.recordDelete("maria", "unknown", "DELETE_TREATMENT", "treatment", "t1", "ws_a", null);
    ArgumentCaptor<BookslotSecurityAuditEvent> cap = ArgumentCaptor.forClass(BookslotSecurityAuditEvent.class);
    verify(repo).save(cap.capture());
    assertEquals("maria", cap.getValue().getActorLogin());
    assertEquals("t1", cap.getValue().getResourceId());
}

@Test
void recordDelete_stopsWhenRateLimited() {
    doThrow(new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "rate_limited"))
            .when(limiter).check("maria");
    assertThrows(ResponseStatusException.class, () ->
            service.recordDelete("maria", "unknown", "DELETE_TREATMENT", "treatment", "t1", "ws_a", null));
    verify(repo, never()).save(any());
}
```

Also add to treatment delete test: when audit throws 429, `deleteById` is never called.

- [ ] **Step 2:** FAIL (classes missing)

- [ ] **Step 3:** Implement limiter, event, service; call `recordDelete` **after** ownership check and **before** `deleteById` in the four delete methods. Inject the audit service into those services (update constructors + existing tests’ `new Service(...)`).

- [ ] **Step 4:** PASS focused tests + the four service tests

- [ ] **Step 5: Commit** (server)

```bash
git commit -m "$(cat <<'EOF'
feat: audit and rate-limit salon resource deletes

EOF
)"
```

---

### Task 6: Snapshot before hard delete

**Files:**

- Modify: `BookslotSecurityAuditService` / the four `delete` methods to pass a JSON snapshot
- Modify: `BookslotSecurityAuditServiceTest` and one service test (treatments)

Account deletion already uses a 30-day grace period (`AccountDeletionServiceImpl`). Do not change that flow.

**Interfaces:**

- Snapshot is a compact JSON object with the entity’s id, workspaceId, and identifying fields (treatment titles map or patron phone; reservation startsAt+status; portfolio path). Use Jackson `ObjectMapper` already on the project. No pretty-print required.

- [ ] **Step 1: Test**

```java
@Test
void treatmentDelete_storesSnapshotBeforeRemovingRow() {
    // existing treatment with workspaceId ws_a and titles
    // auditService.recordDelete captures snapshotJson containing "t1" and "ws_a"
    verify(treatmentRepository).deleteById("t1");
}
```

Order: `save` audit (with snapshot) then `deleteById`. If `recordDelete` throws, no delete.

- [ ] **Step 2:** FAIL because snapshotJson is null

- [ ] **Step 3:** Build snapshot in each delete method, pass it into `recordDelete`

- [ ] **Step 4:** PASS

- [ ] **Step 5: Commit** (server)

```bash
git commit -m "$(cat <<'EOF'
feat: snapshot salon rows in the audit log before delete

EOF
)"
```

---

### Task 7: Stripe webhooks verify signatures

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/stripe/StripeWebhookSignatureVerifier.java`
- Create: `bookslot_server/src/test/java/com/panasiuk/pidkati/controller/stripe/StripeWebhookControllerTest.java`
- Modify: `bookslot_server/src/main/java/com/panasiuk/pidkati/controller/stripe/StripeWebhookController.java`

**Interfaces:**

```java
@Component
public class StripeWebhookSignatureVerifier {
  public Event verify(String payload, String sigHeader, String secret) throws SignatureVerificationException {
    return Webhook.constructEvent(payload, sigHeader, secret);
  }
}
```

Controller uses the verifier instead of calling `Webhook.constructEvent` directly.

- [ ] **Step 1: Test** — `@WebMvcTest` is heavy under `test` profile (permit-all). Prefer a plain unit test of the controller with mocked `StripeWebhookService` + real verifier:

Helper to build a Stripe-shaped header (HMAC-SHA256 of `t.payload` with the test secret). Valid signature → `webhookService.handleEvent` called, response 200. Tampered payload or wrong secret → 400 `"Invalid signature"`, service never called.

Do not target a live Stripe endpoint.

- [ ] **Step 2:** FAIL

- [ ] **Step 3:** Extract verifier; controller catches `SignatureVerificationException` as today

- [ ] **Step 4:** PASS

- [ ] **Step 5: Commit** (server)

```bash
git commit -m "$(cat <<'EOF'
test: reject Stripe webhooks unless the signature matches

EOF
)"
```

---

### Task 8: Production npm audit in CI

**Files:**

- Create: `bookslot_ui/.github/workflows/security.yml`
- Modify: `bookslot_ui/package.json` scripts to add `"audit:prod": "npm audit --omit=dev --audit-level=high"`

Production `npm audit --omit=dev` is already clean. Do **not** major-bump vitest.

- [ ] **Step 1: Test** — add `lib/security/ciAuditScript.test.ts` that reads `package.json` and asserts `scripts["audit:prod"]` includes `npm audit --omit=dev` and `--audit-level=high`.

- [ ] **Step 2:** FAIL

- [ ] **Step 3:** Add the script. Workflow:

```yml
name: security
on:
  push:
  pull_request:
jobs:
  npm-audit:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: .
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: npm
      - run: npm ci
      - run: npm run audit:prod
```

- [ ] **Step 4:** `npx vitest run lib/security/ciAuditScript.test.ts` PASS; `npm run audit:prod` exits 0

- [ ] **Step 5: Commit** (UI)

```bash
git commit -m "$(cat <<'EOF'
ci: fail the build when production npm audit is high or critical

EOF
)"
```

---

### Task 9: Browser security headers and image host allowlist

**Files:**

- Create: `bookslot_ui/lib/security/httpHeaders.ts`
- Create: `bookslot_ui/lib/security/httpHeaders.test.ts`
- Modify: `bookslot_ui/next.config.ts`

**Interfaces:**

- Produces: `export const BOOKSLOT_SECURITY_HEADERS: { key: string; value: string }[]` with the exact Global Constraints values
- Produces: `export const BOOKSLOT_IMAGE_REMOTE_PATTERNS` used by `images.remotePatterns`

Keep existing `/bookslot-push-sw.js` headers. Apply security headers on `source: "/:path*"`.

- [ ] **Step 1: Tests**

```ts
it("sends clickjacking, sniffing, HSTS, and CSP headers", () => {
  const map = Object.fromEntries(BOOKSLOT_SECURITY_HEADERS.map((h) => [h.key, h.value]));
  expect(map["X-Frame-Options"]).toBe("DENY");
  expect(map["X-Content-Type-Options"]).toBe("nosniff");
  expect(map["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  expect(map["Strict-Transport-Security"]).toContain("max-age=63072000");
  expect(map["Permissions-Policy"]).toContain("camera=()");
  expect(map["Permissions-Policy"]).toContain("autoplay=*");
  expect(map["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
  expect(map["Content-Security-Policy"]).toContain("object-src 'none'");
  expect(map["Content-Security-Policy"]).toContain("maps.googleapis.com");
});

it("does not allow any remote image hostname", () => {
  expect(BOOKSLOT_IMAGE_REMOTE_PATTERNS.some((p) => p.hostname === "**")).toBe(false);
  expect(BOOKSLOT_IMAGE_REMOTE_PATTERNS.map((p) => p.hostname).sort()).toEqual(
    ["**.bookslot.online", "127.0.0.1", "bookslot.online", "localhost"].sort(),
  );
});
```

Also import `next.config.ts` default and assert `headers` / `images.remotePatterns` use those constants (or duplicate the same values).

- [ ] **Step 2:** FAIL

- [ ] **Step 3:** Implement module; `next.config.ts` imports it (relative `./lib/security/httpHeaders`)

- [ ] **Step 4:** PASS `npx vitest run lib/security/httpHeaders.test.ts`

- [ ] **Step 5: Commit** (UI)

```bash
git commit -m "$(cat <<'EOF'
fix: add production security headers and lock image hosts

EOF
)"
```

---

### Task 10: Least-privilege CORS and secrets only in environment

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/config/security/BookslotCorsOrigins.java`
- Create: `bookslot_server/src/test/java/com/panasiuk/pidkati/config/security/BookslotCorsOriginsTest.java`
- Create: `bookslot_server/src/test/java/com/panasiuk/pidkati/config/security/ApplicationDevSecretsTest.java`
- Modify: `SecurityConfig.java` — `cfg.setAllowedOriginPatterns(BookslotCorsOrigins.patterns(allowDevTunnels))` with `@Value("${app.cors.allow-dev-tunnels:false}") boolean allowDevTunnels`
- Modify: `application.yml` — `app.cors.allow-dev-tunnels: false`
- Modify: `application-dev.yml` — `app.cors.allow-dev-tunnels: true`; replace embedded OpenAI key, SMTP password, and `USER_ANON_SECRET` raw value with `${OPENAI_API_KEY:}`, `${SMTP_PASSWORD:}`, `${USER_ANON_SECRET:dev-only-change-me}`
- Modify: `application-prod.yml` — `app.cors.allow-dev-tunnels: false` if `app:` block exists; otherwise rely on default

Do **not** paste previous secret values into tests or the commit message. After this lands, humans must rotate any key that was ever committed.

- [ ] **Step 1: Tests**

```java
@Test
void productionOriginsExcludeTunnels() {
    List<String> origins = BookslotCorsOrigins.patterns(false);
    assertTrue(origins.contains("https://bookslot.online"));
    assertTrue(origins.contains("https://*.bookslot.online"));
    assertTrue(origins.contains("http://localhost:3000"));
    assertFalse(origins.stream().anyMatch(o -> o.contains("ngrok") || o.contains("trycloudflare")));
    assertFalse(origins.stream().anyMatch(o -> o.contains("astrid-synecdochical-raina")));
}

@Test
void devOriginsAllowTunnels() {
    List<String> origins = BookslotCorsOrigins.patterns(true);
    assertTrue(origins.contains("https://*.ngrok-free.dev"));
    assertTrue(origins.contains("https://*.trycloudflare.com"));
}

@Test
void applicationDevYml_doesNotEmbedLiveSecrets() throws Exception {
    String yml = Files.readString(Path.of("src/main/resources/application-dev.yml"));
    assertFalse(yml.contains("sk-proj-"));
    assertFalse(yml.contains("sk-"));
    assertTrue(yml.contains("${OPENAI_API_KEY"));
    assertTrue(yml.contains("${SMTP_PASSWORD"));
    assertTrue(yml.contains("${USER_ANON_SECRET"));
}
```

- [ ] **Step 2:** FAIL (origins still include the named ngrok host; yml still has raw keys)

- [ ] **Step 3:** Implement origins helper; strip secrets from `application-dev.yml` **without writing the old values anywhere else**

- [ ] **Step 4:** PASS

- [ ] **Step 5: Commit** (server)

```bash
git commit -m "$(cat <<'EOF'
fix: tighten production CORS and stop committing dev credentials

EOF
)"
```

---

## Self-review

1. Spec coverage: 10 hardening bullets each have a task (auth, ownership, client env, tenant guard, rate-limit+audit, snapshot backup, webhooks, npm CI, headers, CORS+secrets).
2. No TBD placeholders. Exact header strings, origin lists, allowlists, and test code are in the tasks.
3. Names: `PublicEndpointPolicy`, `BookslotCorsOrigins`, `BookslotSecurityAuditService`, `KeyedHourlyRateLimiter`, `StripeWebhookSignatureVerifier` stay consistent across tasks.
