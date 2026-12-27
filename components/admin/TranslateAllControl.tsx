"use client";

import { useEffect, useRef, useState } from "react";
import {
  fetchTranslationJob,
  runWorkspaceTranslations,
  type RetranslatePolicy,
  type TranslationJobDto,
} from "@/lib/bookslot/workspaceAdminApi";
import { ApiRequestError } from "@/lib/api";
import { TranslationPolicyDialog } from "@/components/admin/TranslationPolicyDialog";
import { widthPctClass } from "@/lib/csp/styleClasses";
import {
  readTranslationJobDismissed,
  shouldAttachTranslationJobDialog,
  writeTranslationJobDismissed,
} from "@/lib/bookslot/translationJobUi";
import { ownerTranslationErrorCopy } from "@/lib/bookslot/ownerTranslationErrorCopy";

export function TranslateAllControl({
  workspaceId,
  labels,
  openNonce = 0,
  attachOnMount = false,
}: {
  workspaceId: string;
  openNonce?: number;
  attachOnMount?: boolean;
  labels: {
    translateAll: string;
    inProgress: string;
    failed: string;
    timedOut: string;
    close: string;
    starting: string;
    profile: string;
    service: string;
    count: string;
    remaining: string;
    done: string;
    hint: string;
    policyTitle: string;
    policyBody: string;
    policyReplaceAuto: string;
    policyKeepManual: string;
    policyRemember: string;
    cancel: string;
  };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const postedRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [policyPending, setPolicyPending] = useState(false);
  const [job, setJob] = useState<TranslationJobDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const running = job?.status === "RUNNING";

  function dismiss() {
    if (job?.status === "RUNNING") writeTranslationJobDismissed(workspaceId, true);
    setOpen(false);
    if (job?.status === "DONE" || job?.status === "FAILED" || error) {
      postedRef.current = false;
    }
    if (job?.status === "DONE") setJob(null);
  }

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!openNonce) return;
    writeTranslationJobDismissed(workspaceId, false);
    setOpen(true);
  }, [openNonce, workspaceId]);

  useEffect(() => {
    if (!attachOnMount) return;
    let cancelled = false;
    void fetchTranslationJob(workspaceId)
      .then((next) => {
        if (cancelled) return;
        if (!shouldAttachTranslationJobDialog(next.status, readTranslationJobDismissed(workspaceId))) return;
        setJob(next);
        setOpen(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [attachOnMount, workspaceId]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      if (cancelled) return;
      try {
        const next = await fetchTranslationJob(workspaceId);
        if (cancelled) return;
        setJob(next);
        if (next.status === "RUNNING") {
          timer = setTimeout(() => void poll(), 400);
        }
      } catch {
        if (cancelled) return;
        if (running) timer = setTimeout(() => void poll(), 400);
      }
    };

    timer = setTimeout(() => void poll(), running ? 400 : 0);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [open, workspaceId, running]);

  async function runJob(options?: {
    retranslatePolicy?: RetranslatePolicy;
    rememberRetranslatePolicy?: boolean;
  }) {
    setError(null);
    writeTranslationJobDismissed(workspaceId, false);
    setOpen(true);
    if (postedRef.current) return;
    postedRef.current = true;
    try {
      const started = await runWorkspaceTranslations(workspaceId, options);
      setJob(started);
      setPolicyOpen(false);
    } catch (err) {
      if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
        setOpen(false);
        setPolicyOpen(true);
      } else {
        setError(err instanceof Error ? err.message : labels.failed);
      }
    } finally {
      postedRef.current = false;
    }
  }

  async function startOrAttach() {
    await runJob();
  }

  const failed = job?.status === "FAILED" || Boolean(error);
  const finished = job?.status === "DONE";
  const total = job?.total ?? 0;
  const done = job?.done ?? 0;
  const remaining = Math.max(0, total - done);
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const kindLabel =
    job?.currentKind === "service"
      ? labels.service
      : job?.currentKind === "profile"
        ? labels.profile
        : null;
  const statusLine = failed
    ? labels.failed
    : finished
      ? labels.done
      : job
        ? labels.inProgress
        : labels.starting;
  const currentDetail =
    job?.currentLabel && job.currentKind === "service"
      ? job.currentLabel
      : job?.currentLabel && job.currentKind === "profile"
        ? job.currentLabel
        : null;
  const countLabel = labels.count.replace("{done}", String(done)).replace("{total}", String(total));
  const remainingLabel = labels.remaining.replace("{count}", String(remaining));
  const failureDetail = failed
    ? ownerTranslationErrorCopy(error ?? job?.message, {
        failed: labels.failed,
        timedOut: labels.timedOut,
      })
    : null;

  return (
    <>
      <button type="button" className="btn-secondary" onClick={() => void startOrAttach()}>
        {labels.translateAll}
      </button>
      <TranslationPolicyDialog
        open={policyOpen}
        title={labels.policyTitle}
        body={labels.policyBody}
        replaceAutoLabel={labels.policyReplaceAuto}
        keepManualLabel={labels.policyKeepManual}
        rememberLabel={labels.policyRemember}
        cancelLabel={labels.cancel}
        pending={policyPending}
        onChoose={(policy, remember) => {
          setPolicyPending(true);
          void runJob({ retranslatePolicy: policy, rememberRetranslatePolicy: remember }).finally(() =>
            setPolicyPending(false),
          );
        }}
        onCancel={() => {
          if (!policyPending) setPolicyOpen(false);
        }}
      />
      <dialog
        ref={ref}
        className="app-confirm-dialog"
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
      >
        {open ? (
          <div className="app-confirm-dialog-panel translate-job-dialog-panel">
            <button type="button" className="translate-job-close" onClick={dismiss} aria-label={labels.close}>
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M5 5l10 10M15 5 5 15"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <div className="translate-job-hero">
              <div
                className={`translate-job-orb${running || !job ? " is-live" : ""}${finished ? " is-done" : ""}${failed ? " is-failed" : ""}`}
                aria-hidden="true"
              >
                <span className="translate-job-orb-ring" />
                <span className="translate-job-orb-core" />
              </div>
              <div className="min-w-0 flex-1 space-y-1 pr-8">
                <p className="text-base font-semibold tracking-tight">{statusLine}</p>
                {kindLabel && !finished && !failed ? (
                  <p className="text-sm text-muted-foreground">
                    {kindLabel}
                    {currentDetail ? ` · ${currentDetail}` : ""}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="translate-job-progress" aria-hidden="true">
              <div className={`translate-job-progress-fill ${widthPctClass(percent)}`} />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className="font-medium tabular-nums">{total > 0 ? countLabel : "—"}</span>
              <span className="text-muted-foreground tabular-nums">
                {failed ? null : finished ? "100%" : remainingLabel}
              </span>
            </div>
            {failureDetail && failureDetail !== labels.failed ? (
              <p className="text-sm text-red-600">{failureDetail}</p>
            ) : null}
            {running || (!job && !error) ? (
              <p className="text-xs text-muted-foreground">{labels.hint}</p>
            ) : null}
            <div className="flex justify-end pt-1">
              <button type="button" className="btn-secondary" onClick={dismiss}>
                {labels.close}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
