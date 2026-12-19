# Task 3 report: Drop dead next/link fallbacks in admin chrome

## Status

DONE (not committed)

## TDD

### RED

Appended `NO_NEXT_LINK_CHROME` + describe `"admin chrome does not import next/link"` to `lib/admin/adminDocumentNav.source.test.ts` (Task 2 `NO_NEXT_LINK` list left as-is).

```
npx vitest run lib/admin/adminDocumentNav.source.test.ts
```

- 13 passed (Task 2)
- 3 failed as expected:
  - `components/admin/AdminShell.tsx`
  - `components/platform/PlatformShell.tsx`
  - `components/platform/AccountMenu.tsx`
- Failure: `expected … not to match /from ["']next\/link["']/` because each file still had `import Link from "next/link"`.

### GREEN

Removed unreachable `Link` branches and unused imports.

- `AdminShell`: `ChromeLink` always `<a href={href}>`; sidebar items always `<a>`; dropped `Link` and `shouldUseDocumentNavigation`.
- `PlatformShell`: wordmark always `<a href={wordmarkHref}>` (covers `/` and `https://…`); sites always `<a href={sitesHref}>`; dropped `Link` and `shouldUseDocumentNavigation`.
- `AccountMenu`: `MenuLink` always native `<a href={href} role="menuitem" className={className} onClick={onNavigate}>` (no `preventDefault`); dropped `Link` and `shouldUseDocumentNavigation`. `navigateDocument` still used elsewhere in the file.

```
npx vitest run lib/admin/adminDocumentNav.test.ts lib/admin/adminDocumentNav.source.test.ts lib/admin/adminChromeNav.test.ts
```

- 3 files, 24 tests passed.

## Commits

None (per brief).
