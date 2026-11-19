# Landing CTA Invite Animation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the three landing-page “Create a site” primary buttons a slow, casual pulse so they invite a click without shouting.

**Architecture:** CSS-only modifier `btn-primary--invite` in `app/globals.css`, applied on the three `/onboarding` `btn-primary` links in `PlatformLanding.tsx`. Footer text link stays still. Reduced-motion users get no animation.

**Tech Stack:** Next.js App Router, existing `app/globals.css` button system, Vitest (node).

## Global Constraints

- Modifier class name is exactly `btn-primary--invite`.
- Keyframes name is exactly `btn-primary-invite`.
- Duration is exactly `2.8s` `ease-in-out` `infinite`.
- Mid-keyframe scale is exactly `1.03`; rest scale is `1`.
- Pause animation on `:hover`, `:focus-visible`, and `:active`.
- `prefers-reduced-motion: reduce` sets `.btn-primary--invite { animation: none; }`.
- Apply the modifier to exactly three `Link`s in `components/platform/PlatformLanding.tsx` (header, hero, pricing). Do not add it to the footer `/onboarding` text link.
- Do not change `.btn-primary` globally; do not animate secondary/demo buttons; no JS; no new dependencies.
- Work from this worktree only. Do not commit unrelated files.

---

### Task 1: Invite pulse on landing Create-a-site buttons

**Files:**
- Modify: `app/globals.css` (append invite keyframes + modifier + reduced-motion rule)
- Modify: `components/platform/PlatformLanding.tsx` (three `btn-primary` classNames)
- Test: `components/platform/landingCtaInvite.test.ts`

**Interfaces:**
- Consumes: existing `.btn-primary` styles in `app/globals.css`; `PlatformLanding` links to `/onboarding`
- Produces: class `btn-primary--invite`; keyframes `btn-primary-invite`

- [ ] **Step 1: Write the failing test**

Create `components/platform/landingCtaInvite.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

describe("landing Create a site invite animation", () => {
  it("defines a 2.8s invite pulse and disables it under reduced motion", () => {
    const css = readFileSync(join(root, "app/globals.css"), "utf8");
    expect(css).toContain("@keyframes btn-primary-invite");
    expect(css).toMatch(/\.btn-primary--invite[\s\S]{0,400}animation:\s*btn-primary-invite 2\.8s ease-in-out infinite/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*\.btn-primary--invite[\s\S]{0,200}animation:\s*none/);
  });

  it("applies btn-primary--invite to the three primary CTAs, not the footer text link", () => {
    const src = readFileSync(join(root, "components/platform/PlatformLanding.tsx"), "utf8");
    const invites = src.match(/btn-primary--invite/g) ?? [];
    expect(invites).toHaveLength(3);
    expect(src).toMatch(/<Link href="\/onboarding" className="btn-primary btn-primary--invite">/);
    expect(src).toMatch(
      /<Link href="\/onboarding" className="btn-primary btn-primary--invite w-full sm:w-auto">/,
    );
    expect(src).toMatch(/<Link href="\/onboarding" className="btn-primary btn-primary--invite mt-8">/);
    expect(src).toMatch(/<Link href="\/onboarding">\{copy\.navCta\}<\/Link>/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/platform/landingCtaInvite.test.ts`

Expected: FAIL because `btn-primary-invite` / `btn-primary--invite` are absent.

- [ ] **Step 3: Write minimal implementation**

In `components/platform/PlatformLanding.tsx`, change only these three classNames:

- Header: `className="btn-primary btn-primary--invite"`
- Hero: `className="btn-primary btn-primary--invite w-full sm:w-auto"`
- Pricing: `className="btn-primary btn-primary--invite mt-8"`

Leave the footer `<Link href="/onboarding">{copy.navCta}</Link>` unchanged.

Append to `app/globals.css` (after existing rules; extend the existing `@media (prefers-reduced-motion: reduce)` block if present, and add the keyframes + modifier):

```css
@keyframes btn-primary-invite {
  0%,
  100% {
    transform: scale(1);
    box-shadow: 0 8px 24px color-mix(in srgb, var(--accent) 35%, transparent);
    filter: brightness(1);
  }
  50% {
    transform: scale(1.03);
    box-shadow:
      0 10px 32px color-mix(in srgb, var(--accent) 48%, transparent),
      0 0 0 4px color-mix(in srgb, var(--accent) 18%, transparent);
    filter: brightness(1.05);
  }
}

.btn-primary--invite {
  animation: btn-primary-invite 2.8s ease-in-out infinite;
  transform-origin: center;
}

.btn-primary--invite:hover,
.btn-primary--invite:focus-visible,
.btn-primary--invite:active {
  animation: none;
}
```

Inside the existing `@media (prefers-reduced-motion: reduce)` block at the bottom of `app/globals.css`, add:

```css
  .btn-primary--invite {
    animation: none;
  }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/platform/landingCtaInvite.test.ts`

Expected: PASS (2 tests).

Then run: `npx vitest run`

Expected: full suite passes with no new failures.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/platform/PlatformLanding.tsx components/platform/landingCtaInvite.test.ts docs/superpowers/specs/2026-11-19-landing-cta-invite-design.md docs/superpowers/plans/2026-11-19-landing-cta-invite.md
git commit -m "$(cat <<'EOF'
feat: pulse landing Create a site buttons

Slow glow-and-scale invite on the three primary CTAs so they draw a click without animating the rest of the app.
EOF
)"
```
