"use client";

import { useEffect, useRef } from "react";

export function UnsavedChangesDialog({
  open,
  title,
  body,
  saveLabel,
  discardLabel,
  closeLabel,
  pending,
  onSave,
  onDiscard,
  onDismiss,
}: {
  open: boolean;
  title: string;
  body: string;
  saveLabel: string;
  discardLabel: string;
  closeLabel: string;
  pending?: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="app-confirm-dialog"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onDismiss();
      }}
    >
      {open ? (
        <div className="app-confirm-dialog-panel relative text-left">
          <button
            type="button"
            className="translate-job-close"
            aria-label={closeLabel}
            disabled={pending}
            onClick={onDismiss}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M5 5l10 10M15 5 5 15"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <p className="pr-10 text-base font-semibold tracking-tight">{title}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-secondary focus-ring min-h-11"
              disabled={pending}
              onClick={onDiscard}
            >
              {discardLabel}
            </button>
            <button
              type="button"
              className="btn-primary focus-ring min-h-11"
              disabled={pending}
              onClick={onSave}
            >
              {pending ? "…" : saveLabel}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
