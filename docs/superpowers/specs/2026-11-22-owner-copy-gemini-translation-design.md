# Owner copy: Gemini Flash translation into all app locales

Approved 2026-11-22 (brainstorm: one form + optional translation editor; policy dialog with remember; save waits for Gemini; salon name not translated; no silent backfill; Translate all with single-flight job).

## Problem

Salon and service copy is stored as `*ByLocale` maps for `uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`. Owners type once. The admin today either patches only the active UI locale (site profile) or **broadcasts the same string** to every key (services). Visitors who switch language still see the owner’s language. Classic MT would miss salon context. We translate with **Gemini Flash** so meaning and tone survive.

## Goals

- Owner writes **one form** in the current admin UI language.
- On save, the server fills every other app locale via Gemini Flash and **does not return success until translations are stored** (usable wait UI).
- Owner can open **Translations** and edit any locale. Hand-edited locales are marked manual.
- If the source text changes and manual locales exist, show a dialog: update auto-translations vs keep my edits, plus **Remember my choice**. Remembered policy skips the dialog until cleared.
- **Salon name** (`titlesByLocale` on the workspace) is never sent to Gemini. It is copied identically to all locale keys (owner writes English).
- No automatic backfill of existing catalogs. Admin gets **Translate all** with **one job per workspace**: a second click opens the in-progress dialog and does not start another run.
- Public storefront and public booking sheet show `pickLocalized` for services (name, description, category). Admin lists can keep the source/owner string.

## Non-goals

- Translating UI chrome (already in `bookslotTranslations`).
- Translating onboarding on first wizard save (first admin save of site/services is enough).
- Photo captions, addresses, phone, social handles.
- Client-side / in-browser models.
- Unofficial Google Translate scraping.
- Committing `application-dev.yml` or printing `GEMINI_API_KEY`.

## Architecture

Translation runs on **bookslot_server**. The Next.js admin never holds the Gemini key.

1. Admin PATCH/POST includes `sourceLocale` (current `AppLocale`) and the maps with the source locale filled.
2. Server compares source strings to stored maps.
3. If source changed, manual overrides exist, and workspace `contentRetranslatePolicy` is empty and the request did not send a policy → **409** `TRANSLATION_POLICY_REQUIRED`.
4. Otherwise call Gemini **once per save** with all non-empty translatable fields in one JSON response for the eight target locales.
5. Merge results: write source locale from the owner; write Gemini strings into non-manual targets (or all targets if `REPLACE_AUTO`); broadcast salon name.
6. Persist maps + `manualLocalesByField` + optional remembered policy.

Translate-all is a workspace-scoped job (Mongo document `bookslot_translation_jobs`, id = workspaceId). Status: `RUNNING` | `DONE` | `FAILED`. POST is idempotent while `RUNNING`.

## Locales

Exact app locales (order): `uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`.

Gemini prompt names `pt-BR` as Brazilian Portuguese. JSON keys must be those exact ids.

## Fields

| Entity | Field | Translate? |
| --- | --- | --- |
| Workspace | `titlesByLocale` | No — broadcast identical |
| Workspace | `taglineByLocale`, `heroKickerByLocale`, `heroHintByLocale`, `aboutByLocale` | Yes |
| Treatment | `titlesByLocale`, `descriptionsByLocale`, `categoriesByLocale` | Yes |

Blank source strings skip Gemini for that field (clearing source may clear auto locales; do not invent copy).

## Gemini

- Model: `gemini-2.0-flash` (config `gemini.model`, overrideable).
- Key: `gemini.api-key` from env `GEMINI_API_KEY` or gitignored `application-dev.yml`.
- HTTP: Generative Language API `generateContent`, `responseMimeType=application/json`.
- Prompt context: beauty-salon storefront; keep meaning and tone; do not invent services; do not translate the salon brand name passed as glossary; HTML in `about` may exist — preserve tags, translate text nodes only.
- On quota/parse/network failure: **do not save partial auto-translations as if complete**. Return 502/503 with `errorCode` `TRANSLATION_FAILED`. Owner text already in the request must remain in the form (UI does not clear fields). Retry is the owner’s save click.
- Never log the API key. Log only status codes and truncated error bodies.

## Policy

`contentRetranslatePolicy` on `BookslotWorkspace`: `null` | `REPLACE_AUTO` | `KEEP_MANUAL`.

- `KEEP_MANUAL`: Gemini may return all locales; writer skips keys in `manualLocalesByField`.
- `REPLACE_AUTO`: overwrite all non-source locales; clear those manual flags for fields whose source changed.
- Request body may send `retranslatePolicy` and `rememberRetranslatePolicy` (boolean). If remember is true, store the policy on the workspace.
- Editing a locale in the Translations UI sets that locale manual for that field. A “reset to auto” control removes the flag and may re-translate that one locale (same Gemini path, or include in next save).

Source change: trim-compare the incoming value at `sourceLocale` to the stored map at that key. First-time empty → value is not a policy conflict.

## APIs

Existing:

- `PATCH /api/v1/bookslot/admin/workspaces/{id}` — after maps, runs translation when `sourceLocale` present (required when any translatable map is sent).
- `POST` / `PUT` treatments — same `sourceLocale` + optional policy fields on `TreatmentAdminDto`.

New:

- `POST /api/v1/bookslot/admin/workspaces/{id}/translations/run` — start or attach to the single job.
- `GET /api/v1/bookslot/admin/workspaces/{id}/translations/status` — `{ status, done, total, message }`.

Auth: same as other bookslot admin workspace routes.

Job `total` counts translation units (workspace copy as 1 + each treatment). Progress updates after each unit. Public visitors keep seeing last saved maps until a unit saves.

## UI

Site settings and services:

- Save button disabled while in flight. Label: translating into the other locales (indeterminate is OK for a single Gemini call; Translate all uses `done/total`).
- Double-submit ignored.
- Error: keep inputs; show translation failure copy.
- **Translations** disclosure: tabs or list of locales, fields editable, mark manual on blur-save of a differing value.
- Policy dialog on 409: two actions + checkbox Remember my choice.
- **Translate all** on site and services (same job). If status is RUNNING, open progress dialog only.

## Public vs admin

- Storefront and booking sheet: `pickLocalized(map, visitorLocale)`.
- Admin service list / calendar snapshot: may keep `pickOwnerText` or `pickLocalized(map, adminLocale)` — prefer admin locale so staff see what they are editing.
- `serviceCatalog` public filters must use the visitor locale for category labels so groups match translated names.

## Testing

- Pure merge/policy unit tests (no HTTP).
- Gemini client tests with mocked HTTP (invalid JSON, empty candidates, happy JSON).
- Workspace/treatment services: mock translator; assert name broadcast; assert 409; assert KEEP_MANUAL; assert job single-flight.
- UI: localized picker helpers + ApiRequestError `errorCode` parsing.

## Config

```yaml
gemini:
  api-key: ${GEMINI_API_KEY:}
  model: ${GEMINI_MODEL:gemini-2.0-flash}
```

Prod: `GEMINI_API_KEY` in host secrets (same pattern as other prod env vars). Dev: gitignored `application-dev.yml` `gemini.api-key` (already added locally).
