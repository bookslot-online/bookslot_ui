# Landing “Create a site” invite animation — design

Date: 2026-11-19  
Repo: `bookslot_ui`

## Problem

The SaaS landing’s primary CTAs (`Create a site` / localized `navCta` and `heroCta`) sit still. They should casually draw the eye so a visitor is more likely to click, without looking like a cheap bounce-ad.

## Decision

Add a **slow luminosity + scale pulse** on the three filled primary buttons only:

1. Header `btn-primary` → `/onboarding`
2. Hero `btn-primary` → `/onboarding`
3. Pricing `btn-primary` → `/onboarding`

The footer product link to `/onboarding` is text, not a button — **do not** animate it. **Do not** animate `.btn-primary` globally (auth, admin, salon, onboarding wizard).

## Motion

- Modifier class: `btn-primary--invite` (in addition to existing `btn-primary` and layout classes).
- Keyframes name: `btn-primary-invite`.
- Cycle: **2.8s** `ease-in-out` infinite.
- 0% / 100%: `scale(1)`, current rest `box-shadow` (`0 8px 24px color-mix(in srgb, var(--accent) 35%, transparent)`), `filter: brightness(1)`.
- 50%: `scale(1.03)`, slightly larger glow plus a 4px soft accent ring, `filter: brightness(1.05)`.
- Pause (`animation: none`) on `:hover`, `:focus-visible`, and `:active` so existing hover/active styles win.
- `@media (prefers-reduced-motion: reduce)`: `animation: none` on `.btn-primary--invite`.

## Non-goals

- No copy changes, no new CTA, no JS, no third-party animation library.
- No animation on “View the demo” / secondary button.

## Testing

Vitest (node): assert CSS contains the keyframes, 2.8s duration, and reduced-motion kill-switch; assert `PlatformLanding.tsx` applies `btn-primary--invite` exactly three times and the footer `/onboarding` link remains a non-button text link.
