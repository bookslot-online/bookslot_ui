# Admin locale studio UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ukrainian (and every picker locale) owns all visible admin/storefront copy; the account menu overlays content; Account sits above studio profile; “salon” becomes studio; operator UX is consistent.

**Architecture:** Drive leftover pages through `useAppLocale` + `bookslotTranslations` / `adminNav`. Raise header stacking. Add `/admin/account` to Settings. Replace user-facing salon strings. Polish clients/services lists.

**Tech Stack:** Next.js 16, existing glass tokens, vitest.

## Global Constraints

- UI `bookslot_ui`, server unchanged unless required.
- Picker locales uk/en/cs/de/fr; unknown → uk never cs.
- User-facing salon → studio (студія / studio). Do not rename routes.
- AccountMenu must overlay forms (`header z-[80]`, menu `z-[200]`).
- Settings nav order: Account, studio profile, security.
- TDD for nav/hours helpers. Commit per task if committing.
- Subagents: cursor-grok-4.6-medium.

---

### Task 1: Locale-complete leftover admin + hours

- [ ] `formatHourLine(block, dayLabels, closedLabel)` — test not hardcoded zavřeno unless CS labels
- [ ] Clients list/detail + storefront hours use locale labels
- [ ] Commit `fix: admin and hours copy follow app locale`

### Task 2: Account menu above everything

- [ ] AdminShell + storefront header stacking; AccountMenu panel z-[200]
- [ ] Commit `fix: account menu overlays page content`

### Task 3: Nav Account above studio profile

- [ ] adminNav tests: `/admin/account` immediately before `/admin/settings/site`
- [ ] All locale arrays; security stays `/admin/security` or existing href but label translated
- [ ] Commit `feat: account in settings nav above studio profile`

### Task 4: Studio wording

- [ ] Tests assert UK nav/profile strings contain студі not салон
- [ ] ui-strings + bookslotTranslations + adminNav user copy
- [ ] Commit `fix: replace salon wording with studio`

### Task 5: Operator UX pass

- [ ] Clients: labels not placeholders-only, empty state, card list
- [ ] Services/gallery/hours padding consistent with account card
- [ ] Commit `feat: polish operator clients and forms`
