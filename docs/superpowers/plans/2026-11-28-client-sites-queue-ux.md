# Client sites queue UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `/admin/platform/sites` a single, honest queue: one nav, working filters, loading/empty that tell the truth, one primary action per site, copy-pack dialog.

**Architecture:** Pure helpers in `lib/bookslot/platformSiteQueue.ts` own status, visibility, primary action, and “should issue token”. `PlatformShell` is chrome only (one nav item, mobile drawer). List/new/edit pages consume helpers + `platformClaimStrings`.

**Tech Stack:** Next.js App Router, React 19, Vitest, existing `.glass-panel` / `.btn-*` tokens.

## Global Constraints

- Subagents: `model: "cursor-grok-4.6-medium"` only.
- Work in `/Users/s4mdeveloper/git/bookslot_ui` (current checkout; do not create a worktree — uncommitted platform files would be missing).
- Commit only the files listed in the current task (`git add` those paths). Never `git add -A`. Never stage unrelated dirty files on `feat/billing-when-to-charge`.
- Ukrainian UI copy + English keys; identifiers/URLs English.
- Reuse `.glass-panel`, `.glass-panel-strong`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.field-control`, `.focus-ring`, `.admin-nav-link`.
- Do not change server APIs, claim TTL, billing, `/claim`, or storefront banner.
- Keep `?tab=claimed` as the Handed-over URL.
- Tests: Vitest in `lib/**/*.test.ts`. Do not add React Testing Library.
- Empty Queue copy EN: `Create the first site, then copy two links into WhatsApp.` UK: `Створіть перший сайт, потім скопіюйте дві ссилки в WhatsApp.`
- List subtitle EN: `Build the site, send two links. The client claims it.` UK: `Зберіть сайт, надішліть дві ссилки. Клієнт забирає його собі.`
- Sidebar has exactly one item, label = `listTitle`, href `/admin/platform/sites`.
- Primary actions: draft=`finish`, waiting=`copy`, expired=`renew`, claimed=`open`.
- `shouldIssueClaimToken` is true when `!token || tokenExpired`.

---

### Task 1: Queue helpers + copy

**Files:**
- Create: `lib/bookslot/platformSiteQueue.ts`
- Create: `lib/bookslot/platformSiteQueue.test.ts`
- Modify: `lib/i18n/platform-claim-strings.ts`
- Modify: `lib/i18n/platform-claim-strings.test.ts`

**Interfaces:**
- Consumes: `PlatformWorkspaceDto` shape only via the structural types below (do not import the API module if that pulls fetch).
- Produces: `platformSiteStatus`, `visiblePlatformSites`, `platformSitePrimaryAction`, `shouldIssueClaimToken`, `isClaimedTab`, `platformSitesNavActive`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import {
  isClaimedTab,
  platformSitePrimaryAction,
  platformSiteStatus,
  platformSitesNavActive,
  shouldIssueClaimToken,
  visiblePlatformSites,
} from "./platformSiteQueue";

const draft = {
  claimStatus: "UNCLAIMED",
  token: null,
  tokenExpired: false,
  workspace: { published: false, id: "a", hostLabel: "maria" },
};
const waiting = {
  claimStatus: "UNCLAIMED",
  token: "live",
  tokenExpired: false,
  workspace: { published: true, id: "b", hostLabel: "maria" },
};
const expired = {
  claimStatus: "UNCLAIMED",
  token: "old",
  tokenExpired: true,
  workspace: { published: true, id: "c", hostLabel: "maria" },
};
const claimed = {
  claimStatus: "CLAIMED",
  token: null,
  tokenExpired: false,
  workspace: { published: true, id: "d", hostLabel: "maria" },
};

describe("platformSiteStatus", () => {
  it("maps claim + publish + token expiry", () => {
    expect(platformSiteStatus(draft)).toBe("draft");
    expect(platformSiteStatus(waiting)).toBe("waiting");
    expect(platformSiteStatus(expired)).toBe("expired");
    expect(platformSiteStatus(claimed)).toBe("claimed");
  });
});

describe("visiblePlatformSites", () => {
  it("hides claimed from queue and unclaimed from handed over", () => {
    const rows = [draft, waiting, expired, claimed];
    expect(visiblePlatformSites(rows, false).map((r) => r.workspace.id)).toEqual(["a", "b", "c"]);
    expect(visiblePlatformSites(rows, true).map((r) => r.workspace.id)).toEqual(["d"]);
  });
});

describe("platformSitePrimaryAction", () => {
  it("is finish / copy / renew / open", () => {
    expect(platformSitePrimaryAction("draft")).toBe("finish");
    expect(platformSitePrimaryAction("waiting")).toBe("copy");
    expect(platformSitePrimaryAction("expired")).toBe("renew");
    expect(platformSitePrimaryAction("claimed")).toBe("open");
  });
});

describe("shouldIssueClaimToken", () => {
  it("issues when missing or expired, not when live", () => {
    expect(shouldIssueClaimToken(draft)).toBe(true);
    expect(shouldIssueClaimToken(waiting)).toBe(false);
    expect(shouldIssueClaimToken(expired)).toBe(true);
  });
});

describe("isClaimedTab", () => {
  it("reads tab=claimed from query string or URLSearchParams", () => {
    expect(isClaimedTab("tab=claimed")).toBe(true);
    expect(isClaimedTab("?tab=claimed")).toBe(true);
    expect(isClaimedTab(new URLSearchParams("tab=claimed"))).toBe(true);
    expect(isClaimedTab("")).toBe(false);
    expect(isClaimedTab(null)).toBe(false);
  });
});

describe("platformSitesNavActive", () => {
  it("is active for every client-sites path, ignoring query", () => {
    expect(platformSitesNavActive("/admin/platform/sites", "/admin/platform/sites?tab=claimed")).toBe(true);
    expect(platformSitesNavActive("/admin/platform/sites/new", "")).toBe(true);
    expect(platformSitesNavActive("/admin/calendar", "")).toBe(false);
  });
});
```

Also extend `lib/i18n/platform-claim-strings.test.ts`:

```ts
it("queue empty and subtitle copy is a full sentence", () => {
  const en = platformClaimStrings("en");
  const uk = platformClaimStrings("uk");
  expect(en.emptyBody).toBe("Create the first site, then copy two links into WhatsApp.");
  expect(uk.emptyBody).toBe("Створіть перший сайт, потім скопіюйте дві ссилки в WhatsApp.");
  expect(en.listSubtitle).toBe("Build the site, send two links. The client claims it.");
  expect(uk.listSubtitle).toBe("Зберіть сайт, надішліть дві ссилки. Клієнт забирає його собі.");
  expect(en.actionFinish).toBe("Finish site");
  expect(en.actionCopy).toBe("Copy message");
  expect(en.actionRenew).toBe("New link");
  expect(en.actionOpen).toBe("Open site");
  expect(en.backToList).toBe("All sites");
  expect(en.loadingList).toBe("Loading sites…");
  expect(en.closePack).toBe("Close");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/platformSiteQueue.test.ts lib/i18n/platform-claim-strings.test.ts`

Expected: FAIL — module not found / missing keys.

- [ ] **Step 3: Write minimal implementation**

`lib/bookslot/platformSiteQueue.ts`:

```ts
export type PlatformSiteStatus = "draft" | "waiting" | "expired" | "claimed";
export type PlatformSitePrimary = "finish" | "copy" | "renew" | "open";

export type PlatformSiteRow = {
  claimStatus?: string | null;
  token?: string | null;
  tokenExpired?: boolean;
  workspace: { published?: boolean | null; id: string; hostLabel: string };
};

export function platformSiteStatus(row: PlatformSiteRow): PlatformSiteStatus {
  if (row.claimStatus === "CLAIMED") return "claimed";
  if (!row.workspace.published) return "draft";
  if (row.token && row.tokenExpired) return "expired";
  return "waiting";
}

export function visiblePlatformSites<T extends { claimStatus?: string | null }>(
  rows: T[],
  claimedTab: boolean,
): T[] {
  return rows.filter((row) =>
    claimedTab ? row.claimStatus === "CLAIMED" : row.claimStatus !== "CLAIMED",
  );
}

export function platformSitePrimaryAction(status: PlatformSiteStatus): PlatformSitePrimary {
  if (status === "draft") return "finish";
  if (status === "expired") return "renew";
  if (status === "claimed") return "open";
  return "copy";
}

export function shouldIssueClaimToken(row: { token?: string | null; tokenExpired?: boolean }): boolean {
  return !row.token || Boolean(row.tokenExpired);
}

export function isClaimedTab(search: string | URLSearchParams | null | undefined): boolean {
  if (search == null) return false;
  const params =
    typeof search === "string"
      ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
      : search;
  return params.get("tab") === "claimed";
}

export function platformSitesNavActive(pathname: string, _search: string = ""): boolean {
  return pathname === "/admin/platform/sites" || pathname.startsWith("/admin/platform/sites/");
}
```

Add these keys to `PlatformClaimCopy` and both `en` and `uk` (and keep `ru: uk`):

```
actionFinish, actionCopy, actionRenew, actionOpen, backToList, loadingList, closePack
```

EN: Finish site / Copy message / New link / Open site / All sites / Loading sites… / Close

UK: Дописати сайт / Скопіювати повідомлення / Новий лінк / Відкрити сайт / Усі сайти / Завантаження сайтів… / Закрити

Set `emptyBody` and `listSubtitle` to the Global Constraints strings. Keep `copyPack`, `rotate`, `editSite` for secondary labels (`editSite` stays Edit site / Дописати сайт).

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/platformSiteQueue.test.ts lib/i18n/platform-claim-strings.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/bookslot/platformSiteQueue.ts lib/bookslot/platformSiteQueue.test.ts lib/i18n/platform-claim-strings.ts lib/i18n/platform-claim-strings.test.ts
git commit -m "fix: client-sites queue helpers and honest copy"
```

---

### Task 2: PlatformShell — one nav, mobile drawer only

**Files:**
- Modify: `components/platform/PlatformShell.tsx`
- Create: `lib/bookslot/platformSitesNavActive.test.ts` only if Task 1 tests are not enough (they are — do not create a second file).

**Interfaces:**
- Consumes: `platformSitesNavActive(pathname)` from Task 1; `platformClaimStrings(locale).listTitle`
- Produces: chrome with one sidebar link to `/admin/platform/sites`

- [ ] **Step 1: Rewrite PlatformShell**

Replace `components/platform/PlatformShell.tsx` with:

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { BrandLockup, BrandMark } from "@/components/platform/PlatformHeader";
import { platformApexUrl } from "@/lib/bookslot/platformOrigin";
import { platformSitesNavActive } from "@/lib/bookslot/platformSiteQueue";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = platformStrings(locale);
  const claim = platformClaimStrings(locale);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const wordmarkHref = origin ? platformApexUrl(origin) : "/";
  const sitesHref = "/admin/platform/sites";
  const sitesActive = platformSitesNavActive(pathname);

  return (
    <div className="flex min-h-screen">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 top-[57px] z-[85] bg-[color-mix(in_srgb,var(--foreground)_28%,transparent)] md:hidden"
          aria-label={t.common.cancel}
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        className={`glass-panel z-[90] w-64 shrink-0 flex-col overflow-hidden border-r md:sticky md:top-0 md:flex md:h-dvh md:self-start ${
          open ? "fixed inset-y-0 left-0 flex" : "hidden"
        }`}
      >
        <nav className="flex flex-col gap-6 p-5">
          <Link href={wordmarkHref} className="mb-2 flex items-center gap-2 rounded-lg px-1 outline-none focus-ring">
            <BrandMark className="size-9" />
            <div>
              <p className="text-sm font-semibold tracking-tight">{copy.brandLabel}</p>
              <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">{claim.listTitle}</p>
            </div>
          </Link>
          <ul className="space-y-0.5">
            <li>
              <Link
                href={sitesHref}
                className="admin-nav-link focus-ring"
                data-active={sitesActive ? "true" : "false"}
                onClick={() => setOpen(false)}
              >
                {claim.listTitle}
              </Link>
            </li>
          </ul>
        </nav>
      </aside>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="glass-panel sticky top-0 z-[95] flex items-center justify-between gap-3 overflow-visible border-0 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? t.common.cancel : copy.brandLabel}
              className="btn-ghost focus-ring p-2 md:hidden"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link href={wordmarkHref} className="focus-ring inline-flex items-center rounded-lg md:hidden">
              <BrandLockup className="h-8" />
            </Link>
          </div>
          <AccountMenu />
        </header>
        <main className="flex-1 bg-[color-mix(in_srgb,var(--background)_94%,var(--accent))] p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
```

Do not auto-open the drawer with `matchMedia`. Desktop uses `md:flex`.

- [ ] **Step 2: Run helper tests (chrome has no RTL suite)**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/platformSiteQueue.test.ts`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/platform/PlatformShell.tsx
git commit -m "fix: platform shell one nav and mobile-only drawer"
```

---

### Task 3: List page — loading, empty, cards, copy dialog

**Files:**
- Modify: `app/admin/platform/sites/page.tsx`

**Interfaces:**
- Consumes: Task 1 helpers; `issuePlatformClaimToken`; `whatsappPack`; `ConfirmDialog` is NOT used (copy pack is a `<dialog>` in this file).
- Produces: list UX described below.

Behavior:
- `loading` boolean starts true; empty UI only when `!loading && !error && visible.length === 0`.
- Tabs only on this page: Queue `/admin/platform/sites`, Handed over `?tab=claimed`.
- Primary button uses `actionFinish` (Link to edit), `actionCopy` / `actionRenew` (buttons), `actionOpen` (anchor storefront).
- Copy pack: `<dialog>` `showModal`, Close button uses `closePack`.
- `showPack`: if `shouldIssueClaimToken(row)` then POST claim-tokens (this covers expired); else reuse live `row.token`. Never `if (row.token) return`.
- Rotate remains secondary `copy.rotate` with `window.confirm(copy.rotateConfirm)`.
- Unclaimed rows keep Edit (`copy.editSite`) as secondary.

- [ ] **Step 1: Replace list page**

`app/admin/platform/sites/page.tsx` must be:

```tsx
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { apexClaimUrl, storefrontUrlForLabel } from "@/lib/bookslot/claimUrls";
import {
  fetchPlatformWorkspaces,
  issuePlatformClaimToken,
  type PlatformWorkspaceDto,
} from "@/lib/bookslot/platformWorkspaceApi";
import {
  isClaimedTab,
  platformSitePrimaryAction,
  platformSiteStatus,
  shouldIssueClaimToken,
  visiblePlatformSites,
} from "@/lib/bookslot/platformSiteQueue";
import { formatClaimDate, platformClaimStrings, whatsappPack } from "@/lib/i18n/platform-claim-strings";

function titleOf(row: PlatformWorkspaceDto): string {
  const titles = row.workspace.titlesByLocale ?? {};
  return Object.values(titles).find((v) => v?.trim()) || row.workspace.hostLabel;
}

function SitesPageInner() {
  const { locale } = useAppLocale();
  const copy = platformClaimStrings(locale);
  const params = useSearchParams();
  const claimedTab = isClaimedTab(params);
  const [rows, setRows] = useState<PlatformWorkspaceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [pack, setPack] = useState<{ storefront: string; claim: string; expires?: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const packRef = useRef<HTMLDialogElement>(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      setRows(await fetchPlatformWorkspaces());
    } catch {
      setError(copy.loadError);
    } finally {
      setLoading(false);
    }
  }, [copy.loadError]);

  useEffect(() => {
    setOrigin(window.location.origin);
    void load();
  }, [load]);

  useEffect(() => {
    const dialog = packRef.current;
    if (!dialog) return;
    if (pack) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pack]);

  const visible = useMemo(() => visiblePlatformSites(rows, claimedTab), [rows, claimedTab]);

  function openPack(row: PlatformWorkspaceDto, token: string, expires?: string | null) {
    setCopied(false);
    setPack({
      storefront: storefrontUrlForLabel(row.workspace.hostLabel, origin),
      claim: apexClaimUrl(origin, token),
      expires: expires ?? undefined,
    });
  }

  async function showPack(row: PlatformWorkspaceDto) {
    setError(null);
    try {
      if (!shouldIssueClaimToken(row) && row.token) {
        openPack(row, row.token, row.tokenExpiresAt);
        return;
      }
      const issued = await issuePlatformClaimToken(row.workspace.id);
      await load();
      openPack(row, issued.token, issued.expiresAt);
    } catch {
      setError(copy.loadError);
    }
  }

  async function rotate(row: PlatformWorkspaceDto) {
    if (!window.confirm(copy.rotateConfirm)) return;
    setError(null);
    try {
      const issued = await issuePlatformClaimToken(row.workspace.id);
      await load();
      openPack(row, issued.token, issued.expiresAt);
    } catch {
      setError(copy.loadError);
    }
  }

  async function copyMessage() {
    if (!pack) return;
    const text = whatsappPack(copy.whatsappPack, pack.storefront, pack.claim);
    await navigator.clipboard.writeText(text);
    setCopied(true);
  }

  const tabClass = (on: boolean) =>
    `rounded-full px-3 py-1 text-sm ${on ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "btn-ghost"}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.listTitle}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{copy.listSubtitle}</p>
        </div>
        <Link href="/admin/platform/sites/new" className="btn-primary">
          {copy.newCta}
        </Link>
      </div>
      <div className="flex gap-2">
        <Link href="/admin/platform/sites" className={tabClass(!claimedTab)}>
          {copy.tabQueue}
        </Link>
        <Link href="/admin/platform/sites?tab=claimed" className={tabClass(claimedTab)}>
          {copy.tabClaimed}
        </Link>
      </div>
      {error ? (
        <p className="text-sm text-[var(--danger)]">
          {error}{" "}
          <button type="button" className="underline" onClick={() => void load()}>
            {copy.retry}
          </button>
        </p>
      ) : null}
      {loading ? <p className="text-sm text-muted-foreground">{copy.loadingList}</p> : null}
      {!loading && visible.length === 0 && !error ? (
        <div className="glass-panel rounded-2xl p-6">
          <p className="font-medium">{claimedTab ? copy.emptyClaimed : copy.emptyTitle}</p>
          {!claimedTab ? (
            <>
              <p className="mt-2 text-sm text-muted-foreground">{copy.emptyBody}</p>
              <Link href="/admin/platform/sites/new" className="btn-primary mt-4 inline-flex">
                {copy.newCta}
              </Link>
            </>
          ) : null}
        </div>
      ) : null}
      {!loading ? (
        <ul className="space-y-3">
          {visible.map((row) => {
            const status = platformSiteStatus(row);
            const primary = platformSitePrimaryAction(status);
            const pill =
              status === "draft"
                ? copy.statusDraft
                : status === "waiting"
                  ? copy.statusWaiting
                  : status === "expired"
                    ? copy.statusExpired
                    : copy.statusClaimed;
            const date = row.tokenExpiresAt ? new Date(row.tokenExpiresAt).toLocaleDateString(locale) : "";
            const storefront = origin ? storefrontUrlForLabel(row.workspace.hostLabel, origin) : "";
            return (
              <li key={row.workspace.id} className="glass-panel rounded-2xl p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{titleOf(row)}</p>
                    <a
                      href={storefront}
                      className="text-sm text-[var(--accent)] underline-offset-4 hover:underline"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {row.workspace.hostLabel}.bookslot.online
                    </a>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {pill}
                      {date
                        ? ` · ${formatClaimDate(status === "expired" ? copy.linkExpiredOn : copy.linkValidUntil, date)}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {primary === "finish" ? (
                      <Link href={`/admin/platform/sites/${row.workspace.id}`} className="btn-primary text-sm">
                        {copy.actionFinish}
                      </Link>
                    ) : null}
                    {primary === "copy" ? (
                      <button type="button" className="btn-primary text-sm" onClick={() => void showPack(row)}>
                        {copy.actionCopy}
                      </button>
                    ) : null}
                    {primary === "renew" ? (
                      <button type="button" className="btn-primary text-sm" onClick={() => void showPack(row)}>
                        {copy.actionRenew}
                      </button>
                    ) : null}
                    {primary === "open" ? (
                      <a href={storefront} className="btn-primary text-sm" target="_blank" rel="noreferrer">
                        {copy.actionOpen}
                      </a>
                    ) : null}
                    {status !== "claimed" ? (
                      <>
                        {status === "waiting" || status === "expired" ? (
                          <button type="button" className="btn-secondary text-sm" onClick={() => void rotate(row)}>
                            {copy.rotate}
                          </button>
                        ) : null}
                        {primary !== "finish" ? (
                          <Link href={`/admin/platform/sites/${row.workspace.id}`} className="btn-secondary text-sm">
                            {copy.editSite}
                          </Link>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
      <dialog
        ref={packRef}
        className="app-confirm-dialog"
        onCancel={(event) => {
          event.preventDefault();
          setPack(null);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setPack(null);
        }}
      >
        {pack ? (
          <div className="app-confirm-dialog-panel">
            <h2 className="font-semibold">{copy.copyTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{copy.copySubtitle}</p>
            <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">{copy.storefrontLinkLabel}</p>
            <p className="break-all text-sm">{pack.storefront}</p>
            <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">{copy.claimLinkLabel}</p>
            <p className="break-all text-sm">{pack.claim}</p>
            {pack.expires ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {formatClaimDate(copy.claimLinkHint, new Date(pack.expires).toLocaleDateString(locale))}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn-primary" onClick={() => void copyMessage()}>
                {copied ? copy.copied : copy.copyWhatsApp}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setPack(null)}>
                {copy.closePack}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}

export default function PlatformSitesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">…</p>}>
      <SitesPageInner />
    </Suspense>
  );
}
```

- [ ] **Step 2: Run helper tests**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/platformSiteQueue.test.ts lib/i18n/platform-claim-strings.test.ts`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add app/admin/platform/sites/page.tsx
git commit -m "fix: client-sites list loading empty and copy dialog"
```

---

### Task 4: New + edit — back link and glass card

**Files:**
- Modify: `app/admin/platform/sites/new/page.tsx`
- Modify: `app/admin/platform/sites/[workspaceId]/page.tsx`

**Interfaces:**
- Consumes: `copy.backToList`, existing create/publish APIs.
- Produces: forms wrapped in `glass-panel rounded-2xl p-6`, first control is a Link to `/admin/platform/sites` with `copy.backToList`.

- [ ] **Step 1: Wrap new page**

In `new/page.tsx`, wrap the form:

```tsx
  return (
    <form className="glass-panel mx-auto max-w-lg space-y-4 rounded-2xl p-6" onSubmit={onSubmit}>
      <Link href="/admin/platform/sites" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        {copy.backToList}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.newCta}</h1>
      {/* existing fields unchanged */}
```

Add `import Link from "next/link";`

- [ ] **Step 2: Wrap edit page the same way**

In `[workspaceId]/page.tsx`:

```tsx
    <form className="glass-panel mx-auto max-w-lg space-y-4 rounded-2xl p-6" onSubmit={onSave}>
      <Link href="/admin/platform/sites" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        {copy.backToList}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.editSite}</h1>
```

Add `import Link from "next/link";`. Do not change persist/publish logic.

- [ ] **Step 3: Run tests**

Run: `cd /Users/s4mdeveloper/git/bookslot_ui && npx vitest run lib/bookslot/platformSiteQueue.test.ts lib/i18n/platform-claim-strings.test.ts`

Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add app/admin/platform/sites/new/page.tsx app/admin/platform/sites/[workspaceId]/page.tsx
git commit -m "fix: client-sites new and edit back link"
```
