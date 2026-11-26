# Owner-copy Gemini translation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On admin save, Gemini Flash fills every app locale for salon/service copy (except the salon brand name), with a translations editor, a rememberable retranslate policy, a single-flight Translate-all job, and public pages reading `pickLocalized`.

**Architecture:** Spring Boot owns Gemini (`WebClient` → Generative Language API). Locale merge/policy is a pure Java unit. Jobs persist in Mongo (`bookslot_translation_jobs`, id = workspaceId). Next.js admin sends `sourceLocale` and shows wait/policy/progress UI. Never put the Gemini key in the UI repo.

**Tech Stack:** Java 25, Spring Boot 3.5.5, WebClient, JUnit 5 + Mockito, Next.js, Vitest, existing `*ByLocale` maps.

## Global Constraints

- App locales (exact, this order): `uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`.
- Gemini model default: `gemini-2.0-flash`; config keys `gemini.api-key`, `gemini.model`.
- Workspace `titlesByLocale` is never sent to Gemini; broadcast the same owner string to every locale key.
- Translatable workspace fields: `taglineByLocale`, `heroKickerByLocale`, `heroHintByLocale`, `aboutByLocale`.
- Translatable treatment fields: `titlesByLocale`, `descriptionsByLocale`, `categoriesByLocale`.
- Save success waits for Gemini; on failure return `TRANSLATION_FAILED` and do not persist auto-translations as complete.
- Policy values: `REPLACE_AUTO`, `KEEP_MANUAL`. 409 `errorCode` `TRANSLATION_POLICY_REQUIRED` when source changed, manuals exist, and no policy is stored or sent.
- One translation job per workspace; POST while `RUNNING` returns the existing job and must not start a second Gemini pass.
- Never commit `src/main/resources/application-dev.yml` or print API keys.
- Server tests: `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=ClassName test` from `/Users/s4mdeveloper/git/bookslot_server`. If `-o` fails missing deps, retry without `-o`.
- UI tests: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run <file>`.
- Commit only files for the current task; both repos have unrelated dirty work. Server commits in `bookslot_server`, UI commits in `bookslot_ui`.
- Do not restart Next for component edits; after Java changes, compile and restart the process on port 9999 using IntelliJ Maven `spring-boot:run` with profile `dev` (workspace restart rule, bookslot_server not sushiboss_server): working directory `/Users/s4mdeveloper/git/bookslot_server`.

---

### Task 1: Locale catalog and merge/policy (server, pure Java)

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/AppLocales.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/RetranslatePolicy.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/LocaleMapMerger.java`
- Test: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/i18n/LocaleMapMergerTest.java`

**Interfaces:**
- Consumes: nothing
- Produces: `AppLocales.ALL`, `AppLocales.isSupported(String)`, `RetranslatePolicy.parse(String)`, `LocaleMapMerger.broadcast(String)`, `LocaleMapMerger.sourceChanged(Map, String, String)`, `LocaleMapMerger.needsPolicy(Set manual, RetranslatePolicy storedOrRequest)`, `LocaleMapMerger.apply(Map existing, String sourceLocale, String sourceValue, Map translated, Set manualLocales, RetranslatePolicy policy)`

- [ ] **Step 1: Write the failing test**

```java
package com.panasiuk.pidkati.service.bookslot.i18n;

import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LocaleMapMergerTest {

    @Test
    void broadcastWritesEveryAppLocale() {
        Map<String, String> map = LocaleMapMerger.broadcast("Velvet");
        assertEquals(AppLocales.ALL.size(), map.size());
        for (String locale : AppLocales.ALL) {
            assertEquals("Velvet", map.get(locale));
        }
    }

    @Test
    void sourceChangedIgnoresTrim() {
        assertFalse(LocaleMapMerger.sourceChanged(Map.of("uk", "  Hi  "), "uk", "Hi"));
        assertTrue(LocaleMapMerger.sourceChanged(Map.of("uk", "Hi"), "uk", "Hello"));
        assertTrue(LocaleMapMerger.sourceChanged(Map.of(), "uk", "Hello"));
    }

    @Test
    void needsPolicyOnlyWhenManualAndNoPolicy() {
        assertTrue(LocaleMapMerger.needsPolicy(Set.of("de"), null));
        assertFalse(LocaleMapMerger.needsPolicy(Set.of(), null));
        assertFalse(LocaleMapMerger.needsPolicy(Set.of("de"), RetranslatePolicy.KEEP_MANUAL));
    }

    @Test
    void keepManualSkipsEditedLocale() {
        Map<String, String> next = LocaleMapMerger.apply(
                Map.of("uk", "Старий", "de", "Manuell"),
                "uk",
                "Новий",
                Map.of("de", "Auto", "en", "New"),
                Set.of("de"),
                RetranslatePolicy.KEEP_MANUAL);
        assertEquals("Новий", next.get("uk"));
        assertEquals("Manuell", next.get("de"));
        assertEquals("New", next.get("en"));
    }

    @Test
    void replaceAutoOverwritesManual() {
        Map<String, String> next = LocaleMapMerger.apply(
                Map.of("uk", "Старий", "de", "Manuell"),
                "uk",
                "Новий",
                Map.of("de", "Auto", "en", "New"),
                Set.of("de"),
                RetranslatePolicy.REPLACE_AUTO);
        assertEquals("Auto", next.get("de"));
        assertEquals("New", next.get("en"));
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/s4mdeveloper/git/bookslot_server && "/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=LocaleMapMergerTest test`

Expected: FAIL compile — classes missing.

- [ ] **Step 3: Write minimal implementation**

`AppLocales.ALL` = unmodifiable list of the nine ids. `RetranslatePolicy` enum `REPLACE_AUTO`, `KEEP_MANUAL` with `parse` returning null on blank. `LocaleMapMerger`:

- `broadcast`: trim value, put on every `AppLocales.ALL` key.
- `sourceChanged`: treat null maps as empty; compare trimmed strings.
- `needsPolicy`: true iff manual set non-empty and policy is null.
- `apply`: start from existing copy; put source locale = trimmed sourceValue; for every other locale, if policy is KEEP_MANUAL and locale is manual, keep existing; else if translated contains locale, write it. Always ensure source key is set.

- [ ] **Step 4: Run test to verify it passes**

Run: same Maven command. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_server
git add src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/AppLocales.java \
  src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/RetranslatePolicy.java \
  src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/LocaleMapMerger.java \
  src/test/java/com/panasiuk/pidkati/service/bookslot/i18n/LocaleMapMergerTest.java
git commit -m "$(cat <<'EOF'
Add locale map merge rules for Gemini owner-copy translation.

EOF
)"
```

---

### Task 2: Gemini Flash HTTP client (server)

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/gemini/GeminiProperties.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/TranslationField.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/OwnerCopyTranslator.java` (interface)
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/GeminiFlashTranslator.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/resources/application.yml` — add `gemini.api-key` / `gemini.model` under a top-level `gemini:` block in the default (non-profile) document. Do **not** touch `application-dev.yml`.
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/resources/application-prod.yml` — `gemini.api-key: ${GEMINI_API_KEY}` and `gemini.model: ${GEMINI_MODEL:gemini-2.0-flash}`.
- Test: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/i18n/GeminiFlashTranslatorTest.java`

**Interfaces:**
- Consumes: `AppLocales`
- Produces: `OwnerCopyTranslator.translate(String sourceLocale, String salonName, List<TranslationField> fields) -> Map<String, Map<String,String>>` keyed by field id then locale. `TranslationField` record `(String id, String sourceText, String role)`.

- [ ] **Step 1: Write failing tests** using OkHttp `MockWebServer` if already on the classpath via WebFlux, otherwise Mockito `WebClient` is painful — prefer injecting a `WebClient.Builder` with `baseUrl` of the mock server.

`GeminiFlashTranslatorTest`:
1. Happy path: mock JSON `candidates[0].content.parts[0].text` = `{"heroKicker":{"en":"Book your set"}}`. Assert map.
2. Empty candidates → throws with message usable as `TRANSLATION_FAILED`.
3. Malformed inner JSON → throw.
4. HTTP 429 → throw.

Enable `@EnableConfigurationProperties(GeminiProperties.class)` in a `@SpringBootTest` is heavier than needed: construct `GeminiFlashTranslator` with `WebClient.builder()`, properties (`apiKey=test-key`, `model=gemini-2.0-flash`), and mock base URL `http://127.0.0.1:{port}`.

Translator POST path: `/v1beta/models/{model}:generateContent?key={apiKey}`.

Request body includes `generationConfig.responseMimeType = application/json` and a prompt that lists source locale, salon name glossary, field roles, target locales, and asks for JSON object `{ "<fieldId>": { "<locale>": "..." } }` with no extra keys.

- [ ] **Step 2: Run tests — expect FAIL** (class missing).

- [ ] **Step 3: Implement** `GeminiProperties` `@ConfigurationProperties(prefix = "gemini")` with `apiKey`, `model` default `gemini-2.0-flash`, `@Component`. Register `@EnableConfigurationProperties` on the translator or a tiny `GeminiConfig`. `GeminiFlashTranslator` `@Service` implements `OwnerCopyTranslator`. If `api-key` blank, throw `TRANSLATION_FAILED` / illegal state with clear message. Parse candidates text; strip markdown fences if present; `ObjectMapper` to `Map<String, Map<String, String>>`. Filter locale keys through `AppLocales.isSupported`.

- [ ] **Step 4: Tests PASS.**

- [ ] **Step 5: Commit** only the files listed (not `application-dev.yml`).

---

### Task 3: Wire workspace and treatment save to translator

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/exception/TranslationPolicyRequiredException.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/exception/TranslationFailedException.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/exception/GlobalExceptionHandler.java` — 409 for policy (`errorCode` `TRANSLATION_POLICY_REQUIRED`), 502 for `TRANSLATION_FAILED`.
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotWorkspace.java` — `contentRetranslatePolicy` (`String`), `manualLocalesByField` (`Map<String, List<String>>`).
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotTreatment.java` — `manualLocalesByField`.
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspaceAdminDto.java` and `TreatmentAdminDto.java` — `sourceLocale`, `retranslatePolicy`, `rememberRetranslatePolicy`, `manualLocalesByField` (returned; client may send manual flags when saving translation editor).
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/OwnerCopyTranslationService.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceService.java` — inject translation service; when patch includes translatable maps or titles, require `sourceLocale` if any translatable map present; always broadcast titles via `LocaleMapMerger.broadcast` of the source-locale title (or first non-blank).
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminTreatmentService.java` — same on create/replace. Category rewrite: keep existing behavior for matching, but after rename, treat `to` as source in `sourceLocale` if provided; if missing, broadcast `to` (YAGNI: if `sourceLocale` absent on rewrite, broadcast like today).
- Test: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceServiceTest.java` (create if missing)
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminTreatmentServiceTest.java` — constructor gains translator/service mocks; existing tests must still pass (no sourceLocale → broadcast-compatible: if no sourceLocale, **do not call Gemini**, persist maps as sent — so old clients/onboarding keep working).

**Interfaces:**
- Consumes: `OwnerCopyTranslator`, `LocaleMapMerger`, `RetranslatePolicy`
- Produces: `OwnerCopyTranslationService.applyWorkspace(...)` and `applyTreatment(...)` that mutate entities after policy check

Behavior:
- If `sourceLocale` is null/blank: no Gemini; titles still broadcast when titles map provided (workspace) using the first non-blank value so English name lands on all keys when owner saves the profile.
- If `sourceLocale` set: collect non-blank translatable fields; if any sourceChanged vs stored and union of manual locales for those fields is non-empty and parsed policy is null → throw `TranslationPolicyRequiredException`.
- Call translator once; merge; if remember true, set workspace policy (treatments inherit workspace policy for 409 — load workspace when saving a treatment).
- Remembered workspace policy applies to treatments too.

- [ ] **Step 1: Failing tests** for workspace patch: mock translator returns en tagline; assert all locales; titles equal on every key; 409 when de is manual and source tagline changed without policy; KEEP_MANUAL keeps de.

- [ ] **Step 2: Run — FAIL.**

- [ ] **Step 3: Implement.** Update `fromEntity` to include `manualLocalesByField` and `contentRetranslatePolicy` on workspace DTO.

- [ ] **Step 4: Tests PASS including existing `BookslotAdminTreatmentServiceTest`.**

- [ ] **Step 5: Commit** server files for this task.

---

### Task 4: Translate-all single-flight job (server)

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotTranslationJob.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotTranslationJobRepository.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/dto/bookslot/TranslationJobDto.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/WorkspaceTranslateAllService.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/controller/bookslot/BookslotAdminWorkspaceRestController.java` — POST `/{workspaceId}/translations/run`, GET `/{workspaceId}/translations/status`
- Test: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/i18n/WorkspaceTranslateAllServiceTest.java`

**Interfaces:**
- Consumes: `OwnerCopyTranslator`, repositories, `BookslotWorkspaceGuard`
- Produces: `TranslationJobDto` with `status` (`RUNNING`|`DONE`|`FAILED`), `done`, `total`, `message`

Job id = workspaceId. `run`: if existing status RUNNING, return it. Else set RUNNING, `done=0`, `total=1+treatmentCount`, save, execute synchronously in the request **or** `@Async` with a `TaskExecutor`. Prefer `@Async` so GET can poll; if async is awkward in this codebase, run inline but still persist RUNNING first and refuse a second `run`. Tests can call the service method that processes units with a mocked translator.

Second `run` while RUNNING: never increment a second pass; return same DTO.

Source locale for the job: workspace `contentSourceLocale` if we store it; otherwise detect first non-blank among `AppLocales.ALL` on tagline/about/kicker, fallback `uk`. Add `contentSourceLocale` on workspace, set on every successful sourceLocale save in Task 3 if not already — if missing, add it in this task on workspace entity + DTO.

Each unit: workspace copy (skip titles for Gemini) then each treatment. After each unit `done++` and save job + entity. Policy: use stored `contentRetranslatePolicy` or `KEEP_MANUAL` default for this batch so we never 409 mid-job (job is explicit “translate all”; still honor KEEP_MANUAL flags; if policy is REPLACE_AUTO, overwrite). Spec: Translate all is owner-initiated — use REPLACE_AUTO only if remembered policy is REPLACE_AUTO, else KEEP_MANUAL.

- [ ] **Step 1: Tests** — first run starts RUNNING then DONE; second run during RUNNING (simulate by leaving status RUNNING) does not call translator again.

- [ ] **Step 2: FAIL** missing classes.

- [ ] **Step 3: Implement.**

- [ ] **Step 4: PASS.**

- [ ] **Step 5: Commit.**

---

### Task 5: UI API + site settings wait, policy dialog, translations, translate all

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/api.ts` and `/Users/s4mdeveloper/git/bookslot_ui/lib/api.test.ts` — parse `errorCode` onto `ApiRequestError`.
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/workspaceAdminApi.ts` — `sourceLocale`, policy fields, `manualLocalesByField`, `contentRetranslatePolicy`; `runWorkspaceTranslations`, `fetchTranslationJob`.
- Create: `/Users/s4mdeveloper/git/bookslot_ui/components/admin/TranslationPolicyDialog.tsx`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/components/admin/OwnerCopyTranslationsEditor.tsx`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/components/admin/TranslateAllControl.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/admin/settings/site/page.tsx` — send `sourceLocale`; wait UI; on 409 open policy dialog then retry; broadcast name locally only as display of one field; Translations editor; Translate all; do not `mergeLocaleMap` only current locale without server fill — send source key plus existing maps.
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/bookslotTranslations.ts` — add admin strings for translating, policy dialog, remember, translations, translate all, in progress, translation failed (all locale catalogs in that file).
- Test: `/Users/s4mdeveloper/git/bookslot_ui/lib/api.test.ts` (extend)

**Interfaces:**
- Consumes: Task 3–4 HTTP contracts
- Produces: UI components used by Task 6

Save payload: `titlesByLocale: broadcastOwnerText(name)` on the client is OK for the name (same as server). Translatable fields: `{ ...existing, [locale]: value }` plus `sourceLocale: locale`.

409 handling: `err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED"`.

Translate all: POST run; if already running, GET status and show dialog; poll GET every 1s until DONE/FAILED.

- [ ] **Step 1: Failing vitest** for `ApiRequestError` reading `{ message, errorCode }`.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Implement UI.** Follow existing `ConfirmDialog` styling.

- [ ] **Step 4: `npx vitest run lib/api.test.ts`. PASS.**

- [ ] **Step 5: Commit UI files only.**

---

### Task 6: Services save translation + public pickLocalized

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/admin/services/page.tsx` — stop `broadcastOwnerText` for titles/descriptions/categories; send maps + `sourceLocale`; policy dialog; translations editor; Translate all control; wait on save.
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/treatmentsAdminApi.ts` — extra fields.
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/serviceCatalog.ts` — `treatmentCategory(treatment, locale?)` uses `pickLocalized` when locale passed; `uniqueCategories`, `matchesServiceQuery`, `groupedTreatments` take optional locale. Keep old tests passing by defaulting to `pickOwnerText` when locale omitted.
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/serviceCatalog.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/SalonServices.tsx` — `pickLocalized(..., locale)` for name, description, category grouping.
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/booking/BookingSheet.tsx` — public visitor: `pickLocalized` with `useAppLocale()`.
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/localized.test.ts` only if helpers change.
- Admin calendar may stay `pickOwnerText` (staff).

- [ ] **Step 1: Failing test** — `uniqueCategories` with locale `en` returns English labels when maps differ per locale.

- [ ] **Step 2: FAIL** if locale arg ignored.

- [ ] **Step 3: Implement.**

- [ ] **Step 4: `npx vitest run lib/bookslot/serviceCatalog.test.ts lib/bookslot/localized.test.ts`. PASS.**

- [ ] **Step 5: Commit.**

---

## Self-review

Spec coverage: Gemini client, merge policy, 409, wait-on-save, remember, skip salon name, no silent backfill, Translate all single-flight, public pickLocalized, gitignored key — each has a task.

No TBD placeholders. Types: `OwnerCopyTranslator.translate`, `TranslationJobDto`, `TRANSLATION_POLICY_REQUIRED`, `REPLACE_AUTO` / `KEEP_MANUAL` consistent.
