"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { pickerPortalRoot, placePickerPopover, usesPickerSheet } from "@/lib/bookslot/pickerPlacement";

export function PickerOverlay({
  open,
  triggerRef,
  onClose,
  children,
  ariaLabel,
  labelledBy,
  desktopWidth,
  desktopHeight,
  doneLabel,
}: {
  open: boolean;
  triggerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  children: ReactNode;
  ariaLabel?: string;
  labelledBy?: string;
  desktopWidth: number;
  desktopHeight: number;
  doneLabel: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [sheet, setSheet] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open) return;
    function layout() {
      setSheet(usesPickerSheet(window.innerWidth));
      const box = triggerRef.current?.getBoundingClientRect();
      if (!box) return;
      setPos(
        placePickerPopover(
          box,
          { width: desktopWidth, height: desktopHeight },
          { width: window.innerWidth, height: window.innerHeight },
        ),
      );
    }
    layout();
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", layout, true);
    return () => {
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", layout, true);
    };
  }, [open, desktopWidth, desktopHeight, triggerRef]);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      onClose();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, onClose, triggerRef]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={sheet ? "picker-overlay picker-overlay-sheet" : "picker-overlay picker-overlay-popover"}
      style={sheet ? undefined : { top: pos.top, left: pos.left, width: desktopWidth }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        className={sheet ? "picker-sheet glass-panel-strong" : "picker-popover glass-panel-strong"}
      >
        {children}
        {sheet ? (
          <button type="button" className="btn-primary picker-sheet-done" onClick={onClose}>
            {doneLabel}
          </button>
        ) : null}
      </div>
    </div>,
    pickerPortalRoot(triggerRef.current, document.body),
  );
}
