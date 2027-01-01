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
        <div className={`app-confirm-dialog-panel${showExtra ? " text-left" : ""}`}>
          <p className="text-base font-semibold tracking-tight">{title}</p>
          {body ? (
            <p className="mt-2 whitespace-pre-line text-left text-sm leading-relaxed text-muted-foreground">
              {body}
            </p>
          ) : null}
          {showExtra ? (
            <div className="mt-6 space-y-2 border-t border-[var(--surface-border)] pt-4">
              <button
                type="button"
                className="btn-secondary focus-ring min-h-11 w-full"
                disabled={pending}
                onClick={onCancel}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`${extraClassName} focus-ring w-full`}
                disabled={pending}
                onClick={onExtra}
              >
                {pending ? "…" : extraLabel}
              </button>
              <button
                type="button"
                className={`${confirmClassName} focus-ring min-h-11 w-full`}
                disabled={pending}
                onClick={onConfirm}
              >
                {pending ? "…" : confirmLabel}
              </button>
            </div>
          ) : (
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              <button type="button" className="btn-secondary focus-ring" disabled={pending} onClick={onCancel}>
                {cancelLabel}
              </button>
              <button type="button" className={`${confirmClassName} focus-ring`} disabled={pending} onClick={onConfirm}>
                {pending ? "…" : confirmLabel}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </dialog>
  );
}
