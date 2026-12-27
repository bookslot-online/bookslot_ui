# Threads Social Network Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Owners can save a Threads handle in studio socials and filled values appear on the public site like the other networks.

**Architecture:** Add optional `threadsHandle` on the workspace document and DTOs, persist it with the same trim-if-present patch as Telegram/X, then wire URL building, the public icon row, the admin Site form, and onboarding contact fields.

**Tech Stack:** Spring Boot + Mongo `BookslotWorkspace`; Next.js admin/public UI; Vitest + JUnit.

## Global Constraints

- JSON / TypeScript / Java field name is `threadsHandle` (camelCase, same pattern as `telegramHandle`).
- Profile URL is `https://www.threads.net/@${id}` after `normalizeSocialHandle`.
- Full `https://` URLs pass through unchanged via existing `profileUrl`.
- Public label is `"Threads"` (brand name, every locale).
- Placeholder copy matches that locale’s Instagram handle placeholder.
- Form field order: immediately after Instagram (admin Site socials grid and `StepContact`).
- `salonSocialLinks` order: `instagram`, then `threads`, then the existing networks.
- Do not add Threads as a booking channel or integration.
- No Mongo migration: new optional string; missing field stays null.
- Subagents use `cursor-grok-4.6-medium` only.
- Follow existing trim-on-patch, strip-leading-`@` on save, and Glyph icon pattern.

---

### Task 1: Persist threadsHandle on the server

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/.worktrees/feat-threads-social/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotWorkspace.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/.worktrees/feat-threads-social/src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspaceAdminDto.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/.worktrees/feat-threads-social/src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspacePublicDto.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/.worktrees/feat-threads-social/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceService.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/.worktrees/feat-threads-social/src/main/java/com/panasiuk/pidkati/config/bookslot/BookslotSeedRunner.java`
- Test: `/Users/s4mdeveloper/git/bookslot_server/.worktrees/feat-threads-social/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceServiceTest.java`

**Interfaces:**
- Consumes: existing `WorkspaceAdminDto` patch + `BookslotWorkspace` document
- Produces: `threadsHandle` getter/setter on entity and both DTOs; `fromEntity` copies it; patch trims when non-null

Work from: `/Users/s4mdeveloper/git/bookslot_server/.worktrees/feat-threads-social`

Maven binary: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` with `-o` when possible.

- [ ] **Step 1: Write the failing test**

Append to `BookslotAdminWorkspaceServiceTest`:

```java
    @Test
    void patch_trimsAndPersistsThreadsHandle() {
        BookslotWorkspace workspace = new BookslotWorkspace().setId("ws");
        when(workspaceRepository.findById("ws")).thenReturn(Optional.of(workspace));
        when(workspaceRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        WorkspaceAdminDto result = service.patch("ws", new WorkspaceAdminDto()
                .setThreadsHandle("  velvetnails  "));

        assertEquals("velvetnails", workspace.getThreadsHandle());
        assertEquals("velvetnails", result.getThreadsHandle());
        verify(workspaceRepository).save(any());
    }

    @Test
    void patch_doesNotClearThreadsHandleWhenPatchOmitsIt() {
        BookslotWorkspace workspace = new BookslotWorkspace()
                .setId("ws")
                .setThreadsHandle("keep-me");
        when(workspaceRepository.findById("ws")).thenReturn(Optional.of(workspace));
        when(workspaceRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        service.patch("ws", new WorkspaceAdminDto().setCity("Praha"));

        assertEquals("keep-me", workspace.getThreadsHandle());
    }
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=BookslotAdminWorkspaceServiceTest#patch_trimsAndPersistsThreadsHandle,BookslotAdminWorkspaceServiceTest#patch_doesNotClearThreadsHandleWhenPatchOmitsIt test`

Expected: FAIL (cannot find `setThreadsHandle` / `getThreadsHandle`)

- [ ] **Step 3: Write minimal implementation**

On `BookslotWorkspace`, add after `telegramHandle`:

```java
    private String threadsHandle;
```

Keep `xHandle` and `whatsappHandle` where they are.

On `WorkspaceAdminDto` and `WorkspacePublicDto`, add after `telegramHandle`:

```java
    private String threadsHandle;
```

In both `fromEntity` methods, add after `setTelegramHandle`:

```java
                .setThreadsHandle(w.getThreadsHandle())
```

In `BookslotAdminWorkspaceService` patch, add after the telegram block:

```java
        if (patch.getThreadsHandle() != null) {
            w.setThreadsHandle(patch.getThreadsHandle().trim());
        }
```

In `BookslotSeedRunner.applyDemoBranding`, add after `setTelegramHandle`:

```java
                .setThreadsHandle(DEMO_HOST_LABEL)
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=BookslotAdminWorkspaceServiceTest test`

Expected: PASS (all tests in that class)

- [ ] **Step 5: Commit**

```bash
git add src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotWorkspace.java \
  src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspaceAdminDto.java \
  src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspacePublicDto.java \
  src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceService.java \
  src/main/java/com/panasiuk/pidkati/config/bookslot/BookslotSeedRunner.java \
  src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceServiceTest.java
git commit -m "$(cat <<'EOF'
feat: persist optional Threads handle on workspaces

EOF
)"
```

---

### Task 2: Threads URL, icon, admin form, and i18n

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/bookslot/socialLinks.ts`
- Test: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/bookslot/socialLinks.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/components/salon/SalonSocialIcons.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/components/salon/SalonContact.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/components/public/StorefrontView.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/bookslot/types.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/bookslot/workspaceAdminApi.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/bookslot/studioProfileDraft.ts`
- Test: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/bookslot/studioProfileDraft.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/app/admin/settings/site/page.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/components/onboarding/StepContact.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/i18n/bookslotTranslations.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social/lib/i18n/onboarding-strings.ts`

**Interfaces:**
- Consumes: `threadsHandle` on public/admin workspace DTOs
- Produces: `threadsUrl()`, `SalonSocialId` includes `"threads"`, filled links on contact/footer, admin + StepContact field after Instagram

Work from: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/feat-threads-social`

- [ ] **Step 1: Write the failing tests**

In `socialLinks.test.ts`, import `threadsUrl` and extend cases:

```ts
    expect(threadsUrl("oksana")).toBe("https://www.threads.net/@oksana");
    expect(threadsUrl("@oksana")).toBe("https://www.threads.net/@oksana");
    expect(threadsUrl("https://www.threads.net/@oksana")).toBe("https://www.threads.net/@oksana");
```

In the filled-networks test, add `threads: "velvetnails"` to the input object (after instagram) and expect `"threads"` as the second id:

```ts
    expect(links.map((item) => item.id)).toEqual([
      "instagram",
      "threads",
      "facebook",
      "tiktok",
      "youtube",
      "pinterest",
      "telegram",
      "x",
      "whatsapp",
    ]);
```

In `studioProfileDraft.test.ts`, add `threads: ""` to `base`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/bookslot/socialLinks.test.ts lib/bookslot/studioProfileDraft.test.ts`

Expected: FAIL (`threadsUrl` not exported; type missing `threads`)

- [ ] **Step 3: Write minimal implementation**

`socialLinks.ts` — add after `instagramUrl`:

```ts
export function threadsUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://www.threads.net/@${id}`);
}
```

Add `"threads"` to `SalonSocialId` after `"instagram"`. Add `threads?: string | null` to `SalonSocialHandles` after `instagram`. In `salonSocialLinks` rows, insert after Instagram:

```ts
    { id: "threads", label: "Threads", href: threadsUrl(handles.threads), value: atHandle(handles.threads) },
```

`SalonSocialIcons.tsx` — after the instagram case:

```tsx
    case "threads":
      return (
        <Glyph
          size={size}
          path="M12.186 12.137c-.016 0-.03 0-.046 0-2.84 0-4.57-1.73-4.57-4.57 0-2.82 1.75-4.55 4.57-4.55 4.31 0 6.64 2.96 6.64 7.14 0 3.5-1.92 6.43-5.2 6.43-1.6 0-2.86-.9-2.86-2.32 0-1.96 1.54-3.2 1.54-4.76 0-.92-.55-1.5-1.4-1.5-1.28 0-2.24 1.32-2.24 3.16 0 .84.16 1.66.46 2.36l-1.2.46A7.1 7.1 0 0 1 6.5 11.6c0-3.08 2.06-5.32 5.5-5.32 3.56 0 5.78 2.36 5.78 5.78 0 3.7-2.22 6.56-5.78 6.56-3.4 0-5.92-2.5-5.92-6.3 0-3.56 2.36-6.1 5.92-6.1.16 0 .32 0 .47.02v1.88c-.15-.02-.3-.02-.47-.02-2.46 0-4.04 1.7-4.04 4.22 0 2.64 1.66 4.42 4.04 4.42 2.58 0 4.16-2.02 4.16-4.68 0-3.4-1.78-5.7-4.88-5.7-1.62 0-2.92.92-2.92 2.4 0 1.54 1.02 2.36 1.02 3.64 0 .7.5 1.16 1.18 1.16 1.7 0 2.86-1.84 2.86-4.26 0-3.38-1.86-5.7-5.18-5.7-3.5 0-6.02 2.66-6.02 6.4 0 3.74 2.7 6.7 6.7 6.7 4.16 0 7.02-3.12 7.02-7.7 0-4.74-2.7-8.02-7.5-8.02-4.66 0-7.7 3.18-7.7 7.7 0 .02 0 .03 0 .05h1.9c0-.02 0-.03 0-.05 0-3.5 2.36-5.82 5.8-5.82 3.7 0 5.6 2.5 5.6 6.14 0 3.66-1.92 5.82-4.28 5.82-1.36 0-2.22-.86-2.22-2.1 0-1.7 1.38-2.6 1.38-4.18 0-1.08-.7-1.78-1.7-1.78-1.54 0-2.7 1.58-2.7 3.8 0 1.02.2 2 .56 2.84l.1-.04c-.3-.7-.46-1.52-.46-2.36 0-1.84.96-3.16 2.24-3.16.85 0 1.4.58 1.4 1.5 0 1.56-1.54 2.8-1.54 4.76 0 1.42 1.26 2.32 2.86 2.32 3.28 0 5.2-2.93 5.2-6.43 0-4.18-2.33-7.14-6.64-7.14-2.82 0-4.57 1.73-4.57 4.55 0 2.84 1.73 4.57 4.57 4.57.016 0 .03 0 .046 0v.02Z"
        />
      );
```

If that path renders poorly, use this simpler filled `@` instead (same `Glyph` wrapper):

```
M16.5 3.2c2.4 1.3 3.8 3.6 4.2 6.7l-2 .5c-.3-2.4-1.3-4-3-4.9-1.5-.8-3.4-.8-5.1 0-2.3 1.2-3.6 3.6-3.6 6.5s1.3 5.3 3.6 6.5c1.7.8 3.6.8 5.1 0 1.7-.9 2.7-2.5 3-4.9l2 .5c-.4 3.1-1.8 5.4-4.2 6.7-2.2 1.2-4.8 1.2-7.1 0C6.4 19.2 4.5 15.8 4.5 12s1.9-7.2 5-8.8c2.2-1.2 4.8-1.2 7 0Z
```

`types.ts` and `workspaceAdminApi.ts` — add after `instagramHandle?`:

```ts
  threadsHandle?: string;
```

`studioProfileDraft.ts` — add after `instagram: string`:

```ts
  threads: string;
```

`SalonContact.tsx` — add `threads` to props (after `instagram`) and pass it into `salonSocialLinks`.

`StorefrontView.tsx` — pass `threads={workspace.threadsHandle}` to `SalonContact` and `SalonSocialLinks` immediately after the Instagram prop.

`app/admin/settings/site/page.tsx`:
- `const [threads, setThreads] = useState("");` after Instagram state
- hydrate `setThreads(w.threadsHandle ?? "")`
- include `threads: w.threadsHandle ?? ""` in `studioProfileDraftSnapshot`
- persist `threadsHandle: threads.replace(/^@/, "").trim()`
- include `threads` in `draftSnapshot`
- in the socials grid, insert `[t.admin.threads, threads, setThreads, t.admin.threadsPlaceholder]` immediately after Instagram

`StepContact.tsx` — add `threads` / `onThreads` after Instagram, and insert `[copy.threads, threads, onThreads, copy.threadsPlaceholder]` immediately after Instagram in the grid.

`bookslotTranslations.ts`:
- On `BookslotAdminTranslations`, add `threads: string;` and `threadsPlaceholder: string;` immediately after the Instagram keys.
- In `adminCs`, `adminEn`, `adminUk`, `adminRu`, `adminDe`, `adminFr`, add after Instagram:

```ts
  threads: "Threads",
  threadsPlaceholder: "<same string as instagramPlaceholder in this locale>",
```

Locale placeholders:
- cs: `handle bez @`
- en: `handle without @`
- uk: `нік без @`
- ru: `ник без @`
- de: `Handle ohne @`
- fr: `identifiant sans @`

`onboarding-strings.ts`:
- On `OnboardingCopy`, add `threads: string;` after `instagram` and `threadsPlaceholder: string;` after `instagramPlaceholder`.
- In full locale objects `en`, `uk`, `ru`, `cs`, `pl`, add `threads: "Threads"` after `instagram` and `threadsPlaceholder` matching that locale’s Instagram placeholder (`handle without @`, `нік без @`, `ник без @`, `přezdívka bez @`, `nick bez @`).
- `de` / `fr` / `es` / `pt-BR` spread `en` — no extra keys required.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run lib/bookslot/socialLinks.test.ts lib/bookslot/studioProfileDraft.test.ts`

Expected: PASS

Then: `npx tsc --noEmit` (or the project’s typecheck if `tsc` is configured). Expected: no errors from the new keys.

- [ ] **Step 5: Commit**

```bash
git add lib/bookslot/socialLinks.ts lib/bookslot/socialLinks.test.ts \
  components/salon/SalonSocialIcons.tsx components/salon/SalonContact.tsx \
  components/public/StorefrontView.tsx \
  lib/bookslot/types.ts lib/bookslot/workspaceAdminApi.ts \
  lib/bookslot/studioProfileDraft.ts lib/bookslot/studioProfileDraft.test.ts \
  app/admin/settings/site/page.tsx components/onboarding/StepContact.tsx \
  lib/i18n/bookslotTranslations.ts lib/i18n/onboarding-strings.ts \
  docs/superpowers/plans/2026-12-27-threads-social.md
git commit -m "$(cat <<'EOF'
feat: add Threads to studio socials

EOF
)"
```

---
