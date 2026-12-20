# Studio Profile mobile-first UX

Approved approach **A**: one long page, six sections, wider single column, sticky section chips + sticky save. No API or section-count changes.

## Goals

Operators edit identity, hero, contact, socials, look, and default currency on `/admin/settings/site` with equal ease on phone, tablet, and desktop. Navigation and save stay in reach. Motion is light and honors `prefers-reduced-motion`.

## Must

- Keep the six section ids: `site-profile`, `site-hero`, `site-contact`, `site-socials`, `site-look`, `site-booking` (onboarding deep links).
- Sticky horizontal section nav: icon + existing labels, snap, active chip stays in view.
- Sticky save bar: status, Save (form=`salon-profile-form`), Translate all.
- Page `max-w-4xl`; one column; socials two columns from `sm`.
- Touch targets ≥ 44px on chips, save, hero mode/size/presets.
- Inputs use `field-control`.
- Hero: preview, then copy/readability cluster, then media.
- Logo + upload stack on phone, row from `sm`.
- No new i18n keys unless unavoidable.

## Out of scope

Services page, merging sections, desktop live-preview sidebar, behavior/API of save/translate/hero auto-save.
