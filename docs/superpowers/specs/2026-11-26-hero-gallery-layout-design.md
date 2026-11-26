# Hero gallery layout: full photo, true preview, movable copy

Approved 2026-11-26 (approach A: gallery contain + ambient bloom; WYSIWYG preview; free copy position inside the hero).

## Problem

Public hero fills `min(92svh, 46rem)` with `object-cover`, so portrait and family photos are cropped. Admin live preview uses `object-contain` in a 1200×736 stage, so owners see letterboxed photos that are not the live crop. The glass copy stack is locked to the lower-left flex column; owners cannot park it off faces.

## Goals

- Show every hero still **in full** (no sharp-layer crop) while the viewport still feels like a full-bleed luxury first screen.
- Admin hero preview uses the **same `SalonHero` media treatment and copy geometry** as the public storefront.
- Owner can place the copy stack **anywhere inside the hero**; the stack never overflows the hero frame.
- Existing workspaces keep a lower-left stack without a migration.

## Non-goals

- Per-slide focal points or per-slide copy positions.
- A separate mobile copy position.
- New npm dependencies.
- Changing glass / plaque / nothing readability modes beyond layout (they still wrap the same stack).
- Cropping or recompressing uploaded hero files.

## Architecture

One public component, `SalonHero`, renders both the storefront and the admin preview (`preview` prop). Media is two layers: a blurred, oversized **bloom** fill and a sharp **contain** photo. Copy position is two doubles on `BookslotWorkspace`, `heroCopyX` and `heroCopyY`, 0–100, mapped with `left/top` plus `translate(-x%, -y%)`. Admin preview is the only drag surface; PATCH is the existing workspace endpoint.

```
StorefrontView ──► SalonHero (preview=false)
Admin site page ──► HeroLivePreview ──► SalonHero (preview=true, layoutEditable=true)
                         │
                         ▼
              PATCH workspace { heroCopyX, heroCopyY }
```

## Media treatment

Sharp layer: `object-contain`, centered, `overflow: hidden` on the hero. The entire photograph is visible.

Bloom layer (stills only): the same asset, `object-cover`, scaled ~1.12, `filter: blur(48px) saturate(1.15)`, opacity ~0.72, sitting behind the sharp photo. Fills letterbox regions with the photo’s own color instead of a black bar.

Videos: sharp `object-contain` on `#14110f`. Do **not** duplicate a playing `<video>` for bloom.

Ken Burns: only on the bloom layer of stills (scale 1.12 → 1.18 over ~8s, ease-out, only while the slide is active). Disabled when `prefers-reduced-motion: reduce`. The sharp photo never scales.

Public and preview both use this treatment. Remove the current `fit={preview ? "contain" : "cover"}` split.

Hero height stays `min(92svh, 46rem)` on the public page. Preview stage is **1440×736** so the frame aspect matches the public max height at a typical desktop width.

## Copy position

Fields: `heroCopyX`, `heroCopyY` as `Double` on the workspace.

Sanitization (server and UI, same numbers):

- Null, NaN, infinite, or missing → defaults **x = 8**, **y = 82** (legacy lower-left inset).
- Otherwise clamp to **[0, 100]**.

Visual mapping (the stack stays fully inside the hero):

```
left: x%
top: y%
transform: translate(-x%, -y%)
```

`x=0,y=0` is top-left of the stack on the top-left of the hero. `x=100,y=100` is bottom-right of the stack on the bottom-right of the hero.

Carousel dots and prev/next are **hero chrome**, not children of the copy stack. They stay at the hero edges when the stack moves.

Public site: position is applied, not draggable.

Admin preview (`layoutEditable`):

- Pointer drag on the copy stack (grab / grabbing). Convert pointer to percent by inverting the mapping above; clamp 0–100.
- Keyboard when the stack is focused: Arrow keys nudge 2 percent; Shift+Arrow nudges 8 percent.
- 3×3 preset grid (corners, edge centers, true center). Bottom-left preset is `{ x: 8, y: 82 }`.
- Drag does not swipe the carousel (`stopPropagation` on the stack).
- Persist on pointer-up / preset click through the existing 350ms hero debounce PATCH, including `heroCopyX` and `heroCopyY`.

## Preview fidelity

`HeroLivePreview` stage constants: `STAGE_WIDTH = 1440`, `STAGE_HEIGHT = 736`. It still scales to the settings column width.

`SalonHero` in preview must not switch object-fit. Preview may keep desktop-locked type sizes so the scaled stage matches a 1440-wide public hero.

## Persistence

Mongo field names: `heroCopyX`, `heroCopyY`. No collection migration: missing fields sanitize to defaults on read.

PATCH `WorkspaceAdminDto`: if the field is non-null, sanitize and store. Null in a patch means leave unchanged.

`WorkspacePublicDto.fromEntity` and `WorkspaceAdminDto.fromEntity` always emit sanitized doubles (never null in JSON) so the client always has numbers.

## i18n

Add admin keys in every owned catalog (`cs`, `en`, `uk`, `ru`, `de`, `fr`; `es`/`pt-BR` inherit `en`, `pl` inherits `uk`):

- `heroCopyPosition` — section legend (e.g. UK: «Позиція блоку»).
- `heroCopyPositionHint` — drag + presets (e.g. UK: «Перетягніть блок на фото або оберіть кут. Він завжди лишається в кадрі.»).
- `heroCopyPreset` — sr-only / aria for the 3×3 control.

## Accessibility

- Copy stack in edit mode: `tabIndex={0}`, `aria-grabbed`, `aria-label` from `heroCopyPosition`.
- Visible `:focus-visible` ring on the stack in edit mode.
- Drag is pointer-only extra; keyboard nudging is required.
- Contrast of glass/plaque text is unchanged.
- `prefers-reduced-motion` disables Ken Burns.

## Testing

- Server: sanitize 8/82 defaults, clamp, patch persist, public DTO emit.
- UI: percent clamp, pointer-to-percent inverse of the CSS mapping, preset values, optional-hero-line tests stay green.
- i18n: new keys non-empty in every `APP_LOCALES` catalog (inherited locales count).

## Anti-patterns

- Do not `object-cover` the sharp photo.
- Do not letterbox with flat black as the public look.
- Do not keep a second preview-only media pipeline.
- Do not let the copy stack overflow the hero.
- Do not attach dots to the moving stack.
- Do not duplicate a playing video for bloom.
