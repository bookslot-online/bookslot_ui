"use client";

import { useEffect, useRef, useState } from "react";
import type { RetranslatePolicy } from "@/lib/bookslot/workspaceAdminApi";

export function TranslationPolicyDialog({
  open,
  title,
  body,
  replaceAutoLabel,
  keepManualLabel,
  rememberLabel,
  cancelLabel,
  pending,
  onChoose,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  replaceAutoLabel: string;
  keepManualLabel: string;
  rememberLabel: string;
  cancelLabel: string;
  pending?: boolean;
  onChoose: (policy: RetranslatePolicy, remember: boolean) => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [remember, setRemember] = useState(false);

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
    if (open) setRemember(false);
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
        <div className="app-confirm-dialog-panel space-y-4">
          <p className="text-base font-semibold tracking-tight">{title}</p>
          <p className="text-sm text-muted-foreground">{body}</p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={remember}
              disabled={pending}
              onChange={(e) => setRemember(e.target.checked)}
            />
            {rememberLabel}
          </label>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-secondary" disabled={pending} onClick={onCancel}>
              {cancelLabel}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={pending}
              onClick={() => onChoose("REPLACE_AUTO", remember)}
            >
              {pending ? "…" : replaceAutoLabel}
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={pending}
              onClick={() => onChoose("KEEP_MANUAL", remember)}
            >
              {pending ? "…" : keepManualLabel}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
