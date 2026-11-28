"use client";

import { useEffect, useRef } from "react";

export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  cancelLabel,
  pending,
  confirmClassName = "btn-danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  cancelLabel: string;
  pending?: boolean;
  confirmClassName?: string;
  onConfirm: () => void;
  onCancel: () => void;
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
        if (!pending) onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onCancel();
      }}
    >
      {open ? (
        <div className="app-confirm-dialog-panel">
          <p className="text-base font-semibold tracking-tight">{title}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-secondary" disabled={pending} onClick={onCancel}>
              {cancelLabel}
            </button>
            <button type="button" className={confirmClassName} disabled={pending} onClick={onConfirm}>
              {pending ? "…" : confirmLabel}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
