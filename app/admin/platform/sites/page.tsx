"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { apexClaimUrl, storefrontUrlForLabel } from "@/lib/bookslot/claimUrls";
import {
  deletePlatformWorkspace,
  fetchPlatformWorkspaces,
  issuePlatformClaimToken,
  publishPlatformWorkspace,
  type PlatformWorkspaceDto,
} from "@/lib/bookslot/platformWorkspaceApi";
import { platformPublishErrorMessage } from "@/lib/bookslot/platformPublishError";
import {
  canDeletePlatformSite,
  isClaimedTab,
  platformSitePrimaryAction,
  platformSiteStatus,
  shouldIssueClaimToken,
  visiblePlatformSites,
} from "@/lib/bookslot/platformSiteQueue";
import { platformStudioHref } from "@/lib/bookslot/platformSupportWorkspace";
import { formatClaimDate, platformClaimStrings, whatsappPack } from "@/lib/i18n/platform-claim-strings";

function titleOf(row: PlatformWorkspaceDto): string {
  const titles = row.workspace.titlesByLocale ?? {};
  return Object.values(titles).find((v) => v?.trim()) || row.workspace.hostLabel;
}

function SitesPageInner() {
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = platformClaimStrings(locale);
  const params = useSearchParams();
  const claimedTab = isClaimedTab(params);
  const [rows, setRows] = useState<PlatformWorkspaceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [pack, setPack] = useState<{ storefront: string; claim: string; expires?: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyPop, setCopyPop] = useState(0);
  const [rotateTarget, setRotateTarget] = useState<PlatformWorkspaceDto | null>(null);
  const [rotatePending, setRotatePending] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PlatformWorkspaceDto | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [publishId, setPublishId] = useState<string | null>(null);
  const packRef = useRef<HTMLDialogElement>(null);

  const load = useCallback(async (opts?: { silent?: boolean }) => {
    setError(null);
    if (!opts?.silent) setLoading(true);
    try {
      setRows(await fetchPlatformWorkspaces());
    } catch {
      setError(copy.loadError);
    } finally {
      if (!opts?.silent) setLoading(false);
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
      await load({ silent: true });
      openPack(row, issued.token, issued.expiresAt);
    } catch {
      setError(copy.loadError);
    }
  }

  async function confirmRotate() {
    if (!rotateTarget) return;
    setError(null);
    setRotatePending(true);
    try {
      const issued = await issuePlatformClaimToken(rotateTarget.workspace.id);
      await load({ silent: true });
      openPack(rotateTarget, issued.token, issued.expiresAt);
      setRotateTarget(null);
    } catch {
      setError(copy.loadError);
    } finally {
      setRotatePending(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setError(null);
    setDeletePending(true);
    try {
      await deletePlatformWorkspace(deleteTarget.workspace.id);
      await load({ silent: true });
      setDeleteTarget(null);
    } catch {
      setError(copy.deleteFailed);
    } finally {
      setDeletePending(false);
    }
  }

  async function publishSite(row: PlatformWorkspaceDto) {
    setError(null);
    setPublishId(row.workspace.id);
    try {
      await publishPlatformWorkspace(row.workspace.id);
      await load({ silent: true });
    } catch (err) {
      setError(platformPublishErrorMessage(err, copy.publishFailed, copy.publishNeedServices));
    } finally {
      setPublishId(null);
    }
  }

  async function copyMessage() {
    if (!pack) return;
    const text = whatsappPack(copy.whatsappPack, pack.storefront, pack.claim);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCopyPop((n) => n + 1);
    } catch {
      setError(copy.loadError);
    }
  }

  const tabClass = (on: boolean) =>
    `inline-flex items-center justify-center rounded-full px-3 py-1.5 text-sm font-medium leading-none ${
      on ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "btn-ghost"
    }`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{copy.listTitle}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{copy.listSubtitle}</p>
        </div>
        <a href="/admin/platform/sites/new" className="btn-primary">
          {copy.newCta}
        </a>
      </div>
      <div className="flex gap-2">
        <a href="/admin/platform/sites" className={tabClass(!claimedTab)}>
          {copy.tabQueue}
        </a>
        <a href="/admin/platform/sites?tab=claimed" className={tabClass(claimedTab)}>
          {copy.tabClaimed}
        </a>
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
              <a href="/admin/platform/sites/new" className="btn-primary mt-4 inline-flex">
                {copy.newCta}
              </a>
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
                      <>
                        <button
                          type="button"
                          className="btn-primary text-sm"
                          disabled={publishId === row.workspace.id}
                          aria-busy={publishId === row.workspace.id}
                          onClick={() => void publishSite(row)}
                        >
                          {copy.actionPublish}
                        </button>
                        <a href={platformStudioHref(row.workspace.id)} className="btn-secondary text-sm">
                          {copy.actionFinish}
                        </a>
                      </>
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
                          <button type="button" className="btn-secondary text-sm" onClick={() => setRotateTarget(row)}>
                            {status === "expired" ? copy.rotateSubmit : copy.rotate}
                          </button>
                        ) : null}
                        {primary !== "finish" ? (
                          <a href={platformStudioHref(row.workspace.id)} className="btn-secondary text-sm">
                            {copy.editSite}
                          </a>
                        ) : null}
                      </>
                    ) : null}
                    {canDeletePlatformSite(status) ? (
                      <button type="button" className="btn-secondary text-sm" onClick={() => setDeleteTarget(row)}>
                        {copy.actionDelete}
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
      <ConfirmDialog
        open={rotateTarget != null}
        title={copy.rotateConfirm}
        confirmLabel={copy.rotateSubmit}
        cancelLabel={t.common.cancel}
        confirmClassName="btn-primary"
        pending={rotatePending}
        onConfirm={() => void confirmRotate()}
        onCancel={() => {
          if (!rotatePending) setRotateTarget(null);
        }}
      />
      <ConfirmDialog
        open={deleteTarget != null}
        title={copy.deleteConfirmTitle}
        body={copy.deleteConfirmBody}
        confirmLabel={copy.actionDelete}
        cancelLabel={t.common.cancel}
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deletePending) setDeleteTarget(null);
        }}
      />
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
              <button
                type="button"
                className={`btn-primary ${copied ? "copy-btn-pop" : ""}`}
                key={copyPop}
                onClick={() => void copyMessage()}
              >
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

function SitesPageFallback() {
  const { locale } = useAppLocale();
  return <p className="text-sm text-muted-foreground">{platformClaimStrings(locale).loadingList}</p>;
}

export default function PlatformSitesPage() {
  return (
    <Suspense fallback={<SitesPageFallback />}>
      <SitesPageInner />
    </Suspense>
  );
}
