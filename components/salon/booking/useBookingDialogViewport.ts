"use client";

import { useEffect, type RefObject } from "react";
import {
  bookingDialogViewportFrame,
  isBookingDialogTextField,
  shouldResetDocumentScroll,
} from "@/lib/bookslot/bookingDialogViewport";

const PHONE_MQ = "(max-width: 767.98px)";

function fieldFocusedIn(dialog: HTMLDialogElement): boolean {
  const active = document.activeElement;
  return Boolean(active && dialog.contains(active) && isBookingDialogTextField(active));
}

function applyLayoutViewport(dialog: HTMLDialogElement) {
  const vv = window.visualViewport;
  const frame = bookingDialogViewportFrame({
    layoutWidth: window.innerWidth,
    layoutHeight: window.innerHeight,
    visualOffsetTop: vv?.offsetTop ?? 0,
    visualOffsetLeft: vv?.offsetLeft ?? 0,
    visualWidth: vv?.width ?? window.innerWidth,
    visualHeight: vv?.height ?? window.innerHeight,
    fieldFocused: fieldFocusedIn(dialog),
  });
  const next = `${frame.top}|${frame.left}|${frame.width}|${frame.height}|${frame.keyboardOpen ? 1 : 0}`;

  if (dialog.dataset.vv !== next) {
    dialog.dataset.vv = next;
    dialog.classList.toggle("salon-dialog--keyboard", frame.keyboardOpen);
  }

  if (shouldResetDocumentScroll(window.scrollX, window.scrollY)) {
    window.scrollTo(0, 0);
  }
}

function clearLayoutViewport(dialog: HTMLDialogElement) {
  dialog.classList.remove("salon-dialog--keyboard");
}

/** Phone-only: keep the overlay on the layout viewport; keyboard class follows field focus. */
export function useBookingDialogViewport(
  dialogRef: RefObject<HTMLDialogElement | null>,
  isOpen: boolean,
) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    if (typeof window.matchMedia !== "function" || !window.matchMedia(PHONE_MQ).matches) {
      return;
    }

    let frame = 0;
    const sync = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        applyLayoutViewport(dialog);
      });
    };
    applyLayoutViewport(dialog);

    const onFocusOut = () => {
      window.setTimeout(sync, 0);
    };

    dialog.addEventListener("focusin", sync);
    dialog.addEventListener("focusout", onFocusOut);
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", sync);

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      dialog.removeEventListener("focusin", sync);
      dialog.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
      html.style.overflow = previousOverflow;
      delete dialog.dataset.vv;
      clearLayoutViewport(dialog);
    };
  }, [dialogRef, isOpen]);
}

export function scrollBookingFieldIntoView(field: HTMLElement) {
  const scroller =
    field.closest<HTMLElement>(".booking-sheet-body") ??
    field.closest<HTMLElement>(".salon-service-scroll") ??
    field.closest<HTMLElement>(".booking-sheet");
  if (!scroller) return;

  window.requestAnimationFrame(() => {
    const fieldBox = field.getBoundingClientRect();
    const scrollerBox = scroller.getBoundingClientRect();
    const padding = 8;
    if (fieldBox.bottom > scrollerBox.bottom - padding) {
      scroller.scrollTop += fieldBox.bottom - scrollerBox.bottom + padding;
      return;
    }
    if (fieldBox.top < scrollerBox.top + padding) {
      scroller.scrollTop -= scrollerBox.top + padding - fieldBox.top;
    }
  });
}
