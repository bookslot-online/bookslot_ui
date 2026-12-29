"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ServicePhotoFocalStage } from "@/components/admin/ServicePhotoFocalStage";
import type { ServiceCatalogDetailSize } from "@/lib/bookslot/serviceCatalogLayout";
import {
  sanitizeServiceResultPhotoLayout,
  servicePhotoCardMediaRem,
  type ServiceResultPhotoLayout,
} from "@/lib/bookslot/serviceResultPhotoLayout";
import { useDialogThemeClass } from "@/lib/theme/AppThemeProvider";

export type ServicePhotoCropCopy = {
  title: string;
  hint: string;
  done: string;
  cancel: string;
  dragHint: string;
  zoom: string;
};

export function ServicePhotoCropDialog({
  open,
  src,
  layout: initialLayout,
  detailSize,
  copy,
  onCancel,
  onApply,
}: {
  open: boolean;
  src: string | null;
  layout: ServiceResultPhotoLayout;
  detailSize: ServiceCatalogDetailSize;
  copy: ServicePhotoCropCopy;
  onCancel: () => void;
  onApply: (layout: ServiceResultPhotoLayout) => void;
}) {
  const dialogTheme = useDialogThemeClass();
  const titleId = useId();
  const hintId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<ServiceResultPhotoLayout>(initialLayout);
  const frame = servicePhotoCardMediaRem(detailSize);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && src) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, src]);

  useEffect(() => {
    if (open) {
      setDraft(sanitizeServiceResultPhotoLayout(initialLayout));
    }
  }, [open, initialLayout]);

  return (
    <dialog
      ref={dialogRef}
      className={`app-confirm-dialog${dialogTheme ? ` ${dialogTheme}` : ""}`}
      aria-labelledby={titleId}
      aria-describedby={hintId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      {open && src ? (
        <div className="app-confirm-dialog-panel service-photo-crop-dialog-panel space-y-4 text-left">
          <div>
            <h2 id={titleId} className="text-lg font-semibold tracking-tight">
              {copy.title}
            </h2>
            <p id={hintId} className="mt-1 text-sm text-muted-foreground">
              {copy.hint}
            </p>
          </div>

          <ServicePhotoFocalStage
            key={`${src}:${detailSize}`}
            src={src}
            layout={draft}
            frame={frame}
            dragHint={copy.dragHint}
            zoomLabel={copy.zoom}
            onFocusChange={(point) => setDraft((prev) => ({ ...prev, fit: "cover", focusX: point.x, focusY: point.y }))}
            onScaleChange={(scale) => setDraft((prev) => ({ ...prev, fit: "cover", scale }))}
          />

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button type="button" className="btn-secondary focus-ring" onClick={onCancel}>
              {copy.cancel}
            </button>
            <button
              type="button"
              className="btn-primary focus-ring"
              onClick={() => onApply(sanitizeServiceResultPhotoLayout(draft))}
            >
              {copy.done}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}