"use client";

import { useEffect, useRef, useState } from "react";
import {
  fetchTranslationJob,
  runWorkspaceTranslations,
  type TranslationJobDto,
} from "@/lib/bookslot/workspaceAdminApi";

export function TranslateAllControl({
  workspaceId,
  labels,
}: {
  workspaceId: string;
  labels: {
    translateAll: string;
    inProgress: string;
    failed: string;
    close: string;
  };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const postedRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [job, setJob] = useState<TranslationJobDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const running = job?.status === "RUNNING";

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
    if (!open || error) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      if (cancelled) return;
      try {
        const next = await fetchTranslationJob(workspaceId);
        if (cancelled) return;
        setJob(next);
        if (next.status === "RUNNING") {
          timer = setTimeout(() => void poll(), 1000);
        }
      } catch {
        if (cancelled) return;
        timer = setTimeout(() => void poll(), 1000);
      }
    };

    timer = setTimeout(() => void poll(), running ? 1000 : 0);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [open, workspaceId, running, error]);

  async function startOrAttach() {
    setError(null);
    setOpen(true);
    if (job?.status === "RUNNING") {
      return;
    }
    if (postedRef.current) return;
    postedRef.current = true;
    try {
      const started = await runWorkspaceTranslations(workspaceId);
      setJob(started);
      if (started.status !== "RUNNING") postedRef.current = false;
    } catch (err) {
      postedRef.current = false;
      setError(err instanceof Error ? err.message : labels.failed);
    }
  }

  const failed = job?.status === "FAILED";
  const finished = job?.status === "DONE" || failed;

  return (
    <>
      <button type="button" className="btn-secondary" onClick={() => void startOrAttach()}>
        {labels.translateAll}
      </button>
      <dialog
        ref={ref}
        className="app-confirm-dialog"
        onCancel={(event) => {
          event.preventDefault();
          if (!running) setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && !running) setOpen(false);
        }}
      >
        {open ? (
          <div className="app-confirm-dialog-panel space-y-4">
            <p className="text-base font-semibold tracking-tight">
              {failed ? labels.failed : labels.inProgress}
            </p>
            {job ? (
              <p className="text-sm text-muted-foreground">
                {job.done}/{job.total}
                {job.message ? ` — ${job.message}` : ""}
              </p>
            ) : null}
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            {failed && !error ? <p className="text-sm text-red-600">{job?.message || labels.failed}</p> : null}
            {finished || error ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setOpen(false);
                    postedRef.current = false;
                    if (job?.status === "DONE") setJob(null);
                  }}
                >
                  {labels.close}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
