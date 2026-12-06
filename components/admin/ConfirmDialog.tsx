"use client";

import { useEffect, useRef } from "react";

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  extraLabel,
  extraClassName = "btn-ghost",
  pending,
  confirmClassName = "btn-danger",
  onConfirm,
  onCancel,
  onExtra,
}: {
  open: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  cancelLabel: string;
  extraLabel?: string;
  extraClassName?: string;
  pending?: boolean;
  confirmClassName?: string;
  onConfirm: () => void;
  onCancel: () => void;
  onExtra?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const showExtra = Boolean(extraLabel && onExtra);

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
        if (!pending) onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onCancel();
      }}
    >
      {open ? (
        <div className="app-confirm-dialog-panel">
          <p className="text-base font-semibold tracking-tight">{title}</p>
          {body ? <p className="mt-2 text-sm text-muted-foreground">{body}</p> : null}
          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:flex-wrap sm:justify-end gap-2">
            <button type="button" className="btn-secondary" disabled={pending} onClick={onCancel}>
              {cancelLabel}
            </button>
            {showExtra ? (
              <button type="button" className={extraClassName} disabled={pending} onClick={onExtra}>
                {pending ? "…" : extraLabel}
              </button>
            ) : null}
            <button type="button" className={confirmClassName} disabled={pending} onClick={onConfirm}>
              {pending ? "…" : confirmLabel}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
