# Hero gallery layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Public and admin hero show each photograph in full on an ambient bloom fill, the settings preview matches that geometry, and the owner can drag or preset the copy stack anywhere inside the hero.

**Architecture:** Persist `heroCopyX`/`heroCopyY` (0–100) on `BookslotWorkspace`. `SalonHero` always renders bloom + contain media. Copy uses `left/top` plus `translate(-x%, -y%)`. Admin preview is the only drag surface and PATCHes the existing workspace endpoint.

**Tech Stack:** Spring Boot / Mongo (`bookslot_server`), Next.js 16 + React 19 + Vitest + CSS in `app/salon/salon.css` (`bookslot_ui`).

## Global Constraints

- Sharp hero stills and videos always use `object-contain`. Never `object-cover` on the sharp layer.
- Bloom is a blurred, scaled still of the same asset (stills only). Do not duplicate a playing `<video>` for bloom.
- Ken Burns runs only on the bloom layer of stills and is disabled when `prefers-reduced-motion: reduce`. The sharp photo never scales.
- `heroCopyX` / `heroCopyY` are 0–100 inclusive. Visual mapping is `left: x%; top: y%; transform: translate(-x%, -y%)` so the stack stays fully inside the hero.
- Defaults when null/invalid: **x = 8**, **y = 82**.
- Dots and prev/next are hero chrome, not children of the copy stack.
- Drag only when `preview && layoutEditable`. Public storefront is not draggable.
- Persist via existing PATCH `/api/v1/bookslot/admin/workspaces/{id}`. No new endpoints or npm packages.
- `HeroLivePreview` stage is **1440×736**.
- i18n keys `heroCopyPosition`, `heroCopyPositionHint`, `heroCopyPreset` in `cs`, `en`, `uk`, `ru`, `de`, `fr` admin catalogs.
- Work only on files listed in the current task. Do not commit unrelated dirty files.
- Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` with `-o` when possible.
- UI tests: `npm test` (vitest) from `/Users/s4mdeveloper/git/bookslot_ui`.
- Server tests: `mvn -o -Dtest=ClassName test` from `/Users/s4mdeveloper/git/bookslot_server`.
- UI workspace: `/Users/s4mdeveloper/git/bookslot_ui`. Server workspace: `/Users/s4mdeveloper/git/bookslot_server`.

---

### Task 1: Persist hero copy coordinates on the workspace

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotHeroTextStyle.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotWorkspace.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspaceAdminDto.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspacePublicDto.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceService.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotHeroTextStyleTest.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceServiceTest.java`

**Interfaces:**
- Consumes: existing `WorkspaceAdminDto` PATCH null-means-omit pattern
- Produces: `BookslotHeroTextStyle.DEFAULT_COPY_X = 8.0`, `DEFAULT_COPY_Y = 82.0`, `sanitizeCopyPercent(Double raw, double fallback) -> double`; entity + DTO fields `Double heroCopyX`, `Double heroCopyY`; fromEntity always emits sanitized doubles

- [ ] **Step 1: Write the failing tests**

Create `BookslotHeroTextStyleTest.java`:

```java
package com.panasiuk.pidkati.service.bookslot;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BookslotHeroTextStyleTest {

    @Test
    void sanitizeCopyPercent_defaultsAndClamps() {
        assertEquals(8.0, BookslotHeroTextStyle.sanitizeCopyPercent(null, BookslotHeroTextStyle.DEFAULT_COPY_X));
        assertEquals(82.0, BookslotHeroTextStyle.sanitizeCopyPercent(null, BookslotHeroTextStyle.DEFAULT_COPY_Y));
        assertEquals(8.0, BookslotHeroTextStyle.sanitizeCopyPercent(Double.NaN, 8.0));
        assertEquals(8.0, BookslotHeroTextStyle.sanitizeCopyPercent(Double.POSITIVE_INFINITY, 8.0));
        assertEquals(0.0, BookslotHeroTextStyle.sanitizeCopyPercent(-4.0, 8.0));
        assertEquals(100.0, BookslotHeroTextStyle.sanitizeCopyPercent(140.0, 8.0));
        assertEquals(33.5, BookslotHeroTextStyle.sanitizeCopyPercent(33.5, 8.0));
    }
}
```

Append to `BookslotAdminWorkspaceServiceTest.java`:

```java
    @Test
    void patch_persistsHeroCopyPercentsAndDefaultsMissing() {
        BookslotWorkspace workspace = new BookslotWorkspace().setId("ws");
        when(workspaceRepository.findById("ws")).thenReturn(Optional.of(workspace));
        when(workspaceRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        WorkspaceAdminDto unset = service.patch("ws", new WorkspaceAdminDto());
        assertEquals(8.0, unset.getHeroCopyX());
        assertEquals(82.0, unset.getHeroCopyY());

        WorkspaceAdminDto moved = service.patch("ws", new WorkspaceAdminDto()
                .setHeroCopyX(120.0)
                .setHeroCopyY(-2.0));
        assertEquals(100.0, moved.getHeroCopyX());
        assertEquals(0.0, moved.getHeroCopyY());
    }
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /Users/s4mdeveloper/git/bookslot_server && "/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=BookslotHeroTextStyleTest,BookslotAdminWorkspaceServiceTest#patch_persistsHeroCopyPercentsAndDefaultsMissing test`

Expected: FAIL because `sanitizeCopyPercent` / fields do not exist.

- [ ] **Step 3: Implement sanitizer, fields, DTO mapping, patch**

Add to `BookslotHeroTextStyle.java`:

```java
    public static final double DEFAULT_COPY_X = 8.0;
    public static final double DEFAULT_COPY_Y = 82.0;

    public static double sanitizeCopyPercent(Double raw, double fallback) {
        if (raw == null || raw.isNaN() || raw.isInfinite()) {
            return fallback;
        }
        return Math.min(100.0, Math.max(0.0, raw));
    }
```

On `BookslotWorkspace` add:

```java
    /** 0–100, copy stack horizontal origin. Null = default 8. */
    private Double heroCopyX;
    /** 0–100, copy stack vertical origin. Null = default 82. */
    private Double heroCopyY;
```

On both DTOs add `private Double heroCopyX;` and `private Double heroCopyY;` and in `fromEntity` after hero text color:

```java
.setHeroCopyX(BookslotHeroTextStyle.sanitizeCopyPercent(w.getHeroCopyX(), BookslotHeroTextStyle.DEFAULT_COPY_X))
.setHeroCopyY(BookslotHeroTextStyle.sanitizeCopyPercent(w.getHeroCopyY(), BookslotHeroTextStyle.DEFAULT_COPY_Y))
```

In `BookslotAdminWorkspaceService.patch`, after hero text color:

```java
        if (patch.getHeroCopyX() != null) {
            w.setHeroCopyX(BookslotHeroTextStyle.sanitizeCopyPercent(patch.getHeroCopyX(), BookslotHeroTextStyle.DEFAULT_COPY_X));
        }
        if (patch.getHeroCopyY() != null) {
            w.setHeroCopyY(BookslotHeroTextStyle.sanitizeCopyPercent(patch.getHeroCopyY(), BookslotHeroTextStyle.DEFAULT_COPY_Y));
        }
```

- [ ] **Step 4: Run tests to verify they pass**

Run the same Maven command as Step 2. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_server
git add src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotHeroTextStyle.java \
  src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotWorkspace.java \
  src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspaceAdminDto.java \
  src/main/java/com/panasiuk/pidkati/dto/bookslot/WorkspacePublicDto.java \
  src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceService.java \
  src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotHeroTextStyleTest.java \
  src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceServiceTest.java
git commit -m "$(cat <<'EOF'
feat: persist hero copy stack position percents

EOF
)"
```

---

### Task 2: Shared copy-position math and DTO fields on the UI

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/heroCopyPosition.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/heroCopyPosition.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/types.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/workspaceAdminApi.ts`

**Interfaces:**
- Consumes: Task 1 JSON field names `heroCopyX`, `heroCopyY`
- Produces: `HERO_COPY_DEFAULT_X = 8`, `HERO_COPY_DEFAULT_Y = 82`, `normalizeHeroCopyPercent(value, fallback)`, `heroCopyStackStyle(x, y)`, `pointerToHeroCopyPercent(...)`, `nudgeHeroCopyPercent(current, delta)`, `HERO_COPY_PRESETS`

- [ ] **Step 1: Write the failing test**

`lib/bookslot/heroCopyPosition.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  HERO_COPY_DEFAULT_X,
  HERO_COPY_DEFAULT_Y,
  HERO_COPY_PRESETS,
  heroCopyStackStyle,
  normalizeHeroCopyPercent,
  nudgeHeroCopyPercent,
  pointerToHeroCopyPercent,
} from "./heroCopyPosition";

describe("heroCopyPosition", () => {
  it("defaults and clamps percents", () => {
    expect(normalizeHeroCopyPercent(undefined, HERO_COPY_DEFAULT_X)).toBe(8);
    expect(normalizeHeroCopyPercent(Number.NaN, HERO_COPY_DEFAULT_Y)).toBe(82);
    expect(normalizeHeroCopyPercent(-3, 8)).toBe(0);
    expect(normalizeHeroCopyPercent(140, 8)).toBe(100);
    expect(normalizeHeroCopyPercent(33.5, 8)).toBe(33.5);
  });

  it("maps percents so the stack stays inside the hero", () => {
    expect(heroCopyStackStyle(0, 0)).toEqual({
      left: "0%",
      top: "0%",
      transform: "translate(-0%, -0%)",
    });
    expect(heroCopyStackStyle(100, 82)).toEqual({
      left: "100%",
      top: "82%",
      transform: "translate(-100%, -82%)",
    });
  });

  it("inverts pointer movement into percents", () => {
    const hero = { left: 0, top: 0, width: 1000, height: 500 };
    const card = { width: 400, height: 200 };
    expect(pointerToHeroCopyPercent({ clientX: 0, clientY: 0, hero, card, grabOffsetX: 0, grabOffsetY: 0 })).toEqual({
      x: 0,
      y: 0,
    });
    expect(pointerToHeroCopyPercent({ clientX: 600, clientY: 300, hero, card, grabOffsetX: 0, grabOffsetY: 0 })).toEqual({
      x: 100,
      y: 100,
    });
    expect(pointerToHeroCopyPercent({ clientX: 300, clientY: 150, hero, card, grabOffsetX: 0, grabOffsetY: 0 })).toEqual({
      x: 50,
      y: 50,
    });
  });

  it("nudges and exposes the bottom-left default preset", () => {
    expect(nudgeHeroCopyPercent(8, 2)).toBe(10);
    expect(nudgeHeroCopyPercent(99, 8)).toBe(100);
    expect(HERO_COPY_PRESETS["bottom-left"]).toEqual({ x: 8, y: 82 });
    expect(HERO_COPY_PRESETS["middle-center"]).toEqual({ x: 50, y: 50 });
    expect(HERO_COPY_PRESETS["top-right"]).toEqual({ x: 100, y: 0 });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/heroCopyPosition.test.ts`

Expected: FAIL, module not found.

- [ ] **Step 3: Write implementation**

`lib/bookslot/heroCopyPosition.ts`:

```ts
export const HERO_COPY_DEFAULT_X = 8;
export const HERO_COPY_DEFAULT_Y = 82;

export type HeroCopyPoint = { x: number; y: number };

export const HERO_COPY_PRESETS: Record<string, HeroCopyPoint> = {
  "top-left": { x: 0, y: 0 },
  "top-center": { x: 50, y: 0 },
  "top-right": { x: 100, y: 0 },
  "middle-left": { x: 0, y: 50 },
  "middle-center": { x: 50, y: 50 },
  "middle-right": { x: 100, y: 50 },
  "bottom-left": { x: HERO_COPY_DEFAULT_X, y: HERO_COPY_DEFAULT_Y },
  "bottom-center": { x: 50, y: 100 },
  "bottom-right": { x: 100, y: 100 },
};

export function normalizeHeroCopyPercent(value: number | null | undefined, fallback: number): number {
  if (value == null || Number.isNaN(value) || !Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(0, value));
}

export function heroCopyStackStyle(x: number, y: number): { left: string; top: string; transform: string } {
  const nx = normalizeHeroCopyPercent(x, HERO_COPY_DEFAULT_X);
  const ny = normalizeHeroCopyPercent(y, HERO_COPY_DEFAULT_Y);
  return {
    left: `${nx}%`,
    top: `${ny}%`,
    transform: `translate(-${nx}%, -${ny}%)`,
  };
}

export function pointerToHeroCopyPercent(input: {
  clientX: number;
  clientY: number;
  hero: { left: number; top: number; width: number; height: number };
  card: { width: number; height: number };
  grabOffsetX: number;
  grabOffsetY: number;
}): HeroCopyPoint {
  const visualLeft = input.clientX - input.hero.left - input.grabOffsetX;
  const visualTop = input.clientY - input.hero.top - input.grabOffsetY;
  const freeW = input.hero.width - input.card.width;
  const freeH = input.hero.height - input.card.height;
  const x = freeW <= 0 ? 0 : (visualLeft / freeW) * 100;
  const y = freeH <= 0 ? 0 : (visualTop / freeH) * 100;
  return {
    x: normalizeHeroCopyPercent(x, 0),
    y: normalizeHeroCopyPercent(y, 0),
  };
}

export function nudgeHeroCopyPercent(current: number, delta: number): number {
  return normalizeHeroCopyPercent(current + delta, current);
}
```

Add `heroCopyX?: number; heroCopyY?: number;` to `WorkspacePublicDto` in `lib/bookslot/types.ts` (after `heroTextColor`) and to `WorkspaceAdminDto` in `lib/bookslot/workspaceAdminApi.ts` (after `heroTextColor`).

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/heroCopyPosition.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_ui
git add lib/bookslot/heroCopyPosition.ts lib/bookslot/heroCopyPosition.test.ts lib/bookslot/types.ts lib/bookslot/workspaceAdminApi.ts
git commit -m "$(cat <<'EOF'
feat: add hero copy position percents and presets

EOF
)"
```

---

### Task 3: Gallery contain + ambient bloom in SalonHero media

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/SalonHero.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/salon/salon.css`

**Interfaces:**
- Consumes: existing `HeroSlide` / `BookslotImage`
- Produces: bloom + sharp layers; no `fit={preview ? contain : cover}`; Ken Burns on bloom stills only

- [ ] **Step 1: Write the failing media-layout test**

Add `lib/bookslot/heroMediaLayout.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { heroMediaLayers } from "./heroMediaLayout";

describe("heroMediaLayers", () => {
  it("blooms stills and never covers the sharp layer", () => {
    expect(heroMediaLayers("photo.jpg", true)).toEqual({
      bloom: true,
      sharpFit: "contain",
      kenBurns: true,
    });
    expect(heroMediaLayers("clip.mp4", true)).toEqual({
      bloom: false,
      sharpFit: "contain",
      kenBurns: false,
    });
    expect(heroMediaLayers("photo.jpg", false)).toEqual({
      bloom: true,
      sharpFit: "contain",
      kenBurns: false,
    });
  });
});
```

`lib/bookslot/heroMediaLayout.ts`:

```ts
import { isHeroVideo } from "./assetUrl";

export function heroMediaLayers(src: string, active: boolean): {
  bloom: boolean;
  sharpFit: "contain";
  kenBurns: boolean;
} {
  const video = isHeroVideo(src);
  return {
    bloom: !video,
    sharpFit: "contain",
    kenBurns: !video && active,
  };
}
```

- [ ] **Step 2: Run the new test first (RED if the module is missing), then implement the module (GREEN), then wire SalonHero.**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/heroMediaLayout.test.ts`

Expected first run: FAIL module not found. After adding `heroMediaLayout.ts`: PASS.

- [ ] **Step 3: Wire SalonHero**

In `HeroSlide`, keep `fit` default `"contain"`. In the slide map, stop passing `fit={preview ? "contain" : "cover"}`. Always `"contain"`.

Wrap each slide:

```tsx
import { heroMediaLayers } from "@/lib/bookslot/heroMediaLayout";
```

Inside the map:

```tsx
const layers = heroMediaLayers(src, i === current);
...
<div className={`absolute inset-0 transition-opacity duration-700 ${i === current ? "opacity-100" : "opacity-0"}`}>
  {layers.bloom ? (
    <div className={`salon-hero-bloom${layers.kenBurns ? " salon-hero-bloom--ken" : ""}`} aria-hidden>
      <BookslotImage src={src} alt="" fit="cover" className="object-cover" sizes="100vw" />
    </div>
  ) : null}
  <div className="salon-hero-sharp">
    <HeroSlide src={src} active={i === current} priority={i === 0} loop={count < 2} fit="contain" onEnded={...} />
  </div>
</div>
```

Add CSS after `.salon-hero-cinematic-media`:

```css
.salon-hero-bloom {
  position: absolute;
  inset: -14%;
  z-index: 0;
  pointer-events: none;
  transform: scale(1.12);
  filter: blur(48px) saturate(1.15);
  opacity: 0.72;
}

.salon-hero-bloom--ken {
  animation: salon-hero-bloom-ken 8s ease-out forwards;
}

.salon-hero-sharp {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.salon-hero-sharp img,
.salon-hero-sharp video {
  object-fit: contain;
}

@keyframes salon-hero-bloom-ken {
  from { transform: scale(1.12); }
  to { transform: scale(1.18); }
}

@media (prefers-reduced-motion: reduce) {
  .salon-hero-bloom--ken {
    animation: none;
  }
}
```

- [ ] **Step 4: Re-run**

`npx vitest run lib/bookslot/heroMediaLayout.test.ts lib/bookslot/heroCopyPosition.test.ts lib/bookslot/heroTextStyle.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_ui
git add lib/bookslot/heroMediaLayout.ts lib/bookslot/heroMediaLayout.test.ts components/salon/SalonHero.tsx app/salon/salon.css
git commit -m "$(cat <<'EOF'
feat: show hero photos in full on ambient bloom

EOF
)"
```

---

### Task 4: Position the copy stack and detach chrome

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/SalonHero.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/salon/salon.css`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/public/StorefrontView.tsx`

**Interfaces:**
- Consumes: `heroCopyStackStyle`, `normalizeHeroCopyPercent`, `HERO_COPY_DEFAULT_X/Y` from Task 2; `heroCopyX`/`heroCopyY` from public DTO
- Produces: `SalonHero` props `copyX`, `copyY`; stack absolutely positioned; dots outside the stack

- [ ] **Step 1: No new unit test beyond style helper (already in Task 2). Implement DOM.**

Add props to `SalonHero`:

```ts
  copyX?: number | null;
  copyY?: number | null;
```

Inside the component:

```ts
  const copyLeft = normalizeHeroCopyPercent(copyX, HERO_COPY_DEFAULT_X);
  const copyTop = normalizeHeroCopyPercent(copyY, HERO_COPY_DEFAULT_Y);
  const stackStyle = heroCopyStackStyle(copyLeft, copyTop);
```

Change the copy region: the outer `salon-hero-copy` is `relative` full size of the hero (already min-height). Remove `flex flex-col justify-end`. Apply `stackStyle` plus `position: absolute` to `.salon-hero-copy-stack` via CSS class + inline style.

Move the dots block **out of** the stack, to a sibling at the bottom of the section (still inside the section, `z-[1]`).

`StorefrontView` passes:

```tsx
copyX={workspace.heroCopyX}
copyY={workspace.heroCopyY}
```

CSS:

```css
.salon-hero-copy {
  position: relative;
  min-height: inherit;
}

.salon-hero-copy-stack {
  position: absolute;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: min(100%, 42rem);
  width: min(42rem, calc(100% - 2rem));
}

.salon-hero-dots {
  position: absolute;
  left: max(1rem, var(--salon-gutter));
  bottom: 1.25rem;
  z-index: 2;
  margin-top: 0;
}
```

Keep existing glass/plaque padding on the stack. Add a 1px luminous border on glass:

```css
.salon-hero-cinematic[data-hero-mode="glass"] .salon-hero-copy-stack {
  background: color-mix(in srgb, #14110f 38%, transparent);
  backdrop-filter: blur(24px) saturate(1.4);
  -webkit-backdrop-filter: blur(24px) saturate(1.4);
  border: 1px solid color-mix(in srgb, #ffffff 22%, transparent);
}
```

- [ ] **Step 2: Run existing vitest**

`npx vitest run lib/bookslot/heroCopyPosition.test.ts lib/bookslot/heroMediaLayout.test.ts lib/bookslot/heroTextStyle.test.ts`

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_ui
git add components/salon/SalonHero.tsx app/salon/salon.css components/public/StorefrontView.tsx
git commit -m "$(cat <<'EOF'
feat: place hero copy with persisted percents

EOF
)"
```

---

### Task 5: Admin WYSIWYG drag, presets, and true preview stage

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/SalonHero.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/admin/HeroLivePreview.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/admin/settings/site/page.tsx`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/bookslotTranslations.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/i18n/bookslotTranslations.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/app/salon/salon.css`

**Interfaces:**
- Consumes: Task 2 pointer math + presets; Task 1 PATCH fields
- Produces: `layoutEditable` drag on preview stack; 3×3 presets; stage 1440×736; i18n keys

- [ ] **Step 1: Write i18n test**

In `lib/i18n/bookslotTranslations.test.ts` add:

```ts
describe("bookslotTranslations hero copy position", () => {
  it("exposes copy-position admin copy in every locale catalog", () => {
    for (const locale of APP_LOCALES) {
      const admin = bookslotTranslations(locale).admin;
      expect(admin.heroCopyPosition.length).toBeGreaterThan(0);
      expect(admin.heroCopyPositionHint.length).toBeGreaterThan(0);
      expect(admin.heroCopyPreset.length).toBeGreaterThan(0);
    }
  });
});
```

Add to `BookslotAdminTranslations`:

```ts
  heroCopyPosition: string;
  heroCopyPositionHint: string;
  heroCopyPreset: string;
```

after `heroLivePreview`.

Catalog strings (insert after `heroLivePreview` in each admin object):

- cs: `Pozice bloku` / `Přetáhněte blok po fotce nebo vyberte roh. Vždy zůstane v záběru.` / `Předvolba pozice`
- en: `Block position` / `Drag the block on the photo or pick a corner. It always stays in frame.` / `Position preset`
- uk: `Позиція блоку` / `Перетягніть блок на фото або оберіть кут. Він завжди лишається в кадрі.` / `Пресет позиції`
- ru: `Позиция блока` / `Перетащите блок по фото или выберите угол. Он всегда остаётся в кадре.` / `Пресет позиции`
- de: `Position des Blocks` / `Ziehen Sie den Block auf das Foto oder wählen Sie eine Ecke. Er bleibt immer im Bild.` / `Positionsvorlage`
- fr: `Position du bloc` / `Glissez le bloc sur la photo ou choisissez un coin. Il reste toujours dans le cadre.` / `Préréglage de position`

- [ ] **Step 2: Run i18n test RED then GREEN after strings**

`npx vitest run lib/i18n/bookslotTranslations.test.ts`

- [ ] **Step 3: Preview stage + SalonHero drag + settings page**

`HeroLivePreview.tsx`: set `STAGE_WIDTH = 1440` and `STAGE_HEIGHT = 736`.

`SalonHero` new props:

```ts
  layoutEditable?: boolean;
  onCopyPositionChange?: (point: { x: number; y: number }) => void;
```

When `preview && layoutEditable`:

- `onPointerDown` on the stack: `stopPropagation`, capture pointer, store grab offset relative to the stack’s bounding box, set `aria-grabbed`.
- `onPointerMove`: `pointerToHeroCopyPercent` using the **section** (`salon-hero-cinematic`) rect as `hero` and the stack’s width/height as `card`.
- `onPointerUp`/`cancel`: release capture, call `onCopyPositionChange` with the live point (also call on move so the preview is live).
- `tabIndex={0}`, Arrow keys: 2 percent, Shift+Arrow: 8 percent via `nudgeHeroCopyPercent`. Prevent default.
- Cursor `grab` / `grabbing`. Class `salon-hero-copy-stack--editable`.
- Do not call `open()` booking from buttons in preview (already tabIndex -1).

CSS:

```css
.salon-hero-copy-stack--editable {
  cursor: grab;
  touch-action: none;
}
.salon-hero-copy-stack--editable:active {
  cursor: grabbing;
}
.salon-hero-copy-stack--editable:focus-visible {
  outline: 2px solid color-mix(in srgb, #fffdf9 80%, transparent);
  outline-offset: 4px;
}
```

On `app/admin/settings/site/page.tsx`:

- State `heroCopyX` / `heroCopyY` initialized from workspace with `normalizeHeroCopyPercent`.
- `applyWorkspace` reads `w.heroCopyX` / `w.heroCopyY`.
- `persist` includes `heroCopyX`, `heroCopyY`.
- Pass to `SalonHero`: `preview`, `layoutEditable`, `copyX={heroCopyX}`, `copyY={heroCopyY}`, `onCopyPositionChange={(p) => { setHeroCopyX(p.x); setHeroCopyY(p.y); scheduleHeroLayoutSave(p); }}`.
- `scheduleHeroLayoutSave` reuses the 350ms timer already used for hero paths, PATCHing `heroAssetPaths` as today **and** the new percents (or a dedicated timer that still calls `persist({ heroCopyX, heroCopyY })`).
- Under the preview, a 3×3 button grid using `Object.entries(HERO_COPY_PRESETS)` with `aria-label={t.admin.heroCopyPreset}`. Selected preset when both numbers match.
- Legend `t.admin.heroCopyPosition`, hint `t.admin.heroCopyPositionHint`.

- [ ] **Step 4: Run tests**

`npx vitest run lib/i18n/bookslotTranslations.test.ts lib/bookslot/heroCopyPosition.test.ts lib/bookslot/heroMediaLayout.test.ts lib/bookslot/heroTextStyle.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_ui
git add components/salon/SalonHero.tsx components/admin/HeroLivePreview.tsx app/admin/settings/site/page.tsx lib/i18n/bookslotTranslations.ts lib/i18n/bookslotTranslations.test.ts app/salon/salon.css
git commit -m "$(cat <<'EOF'
feat: drag and preset hero copy in a matching live preview

EOF
)"
```

---

## Self-review

1. Spec coverage: bloom+contain (Task 3), preview stage 1440×736 (Task 5), copy percents persist (Task 1–2), drag+presets+keyboard (Task 5), chrome detached (Task 4), i18n (Task 5), Ken Burns bloom-only (Task 3), video no duplicate (Task 3).
2. Placeholders: none.
3. Types: `heroCopyX`/`heroCopyY` Doubles on server, numbers on UI; defaults 8/82 everywhere.
