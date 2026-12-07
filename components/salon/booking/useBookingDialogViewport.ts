"use client";

import { useEffect, type RefObject } from "react";

const PHONE_MQ = "(max-width: 767.98px)";
const KEYBOARD_PX = 80;

function applyVisualViewport(dialog: HTMLDialogElement) {
  const vv = window.visualViewport;
  const top = Math.round(vv?.offsetTop ?? 0);
  const left = Math.round(vv?.offsetLeft ?? 0);
  const width = Math.round(vv?.width ?? window.innerWidth);
  const height = Math.round(vv?.height ?? window.innerHeight);
  const keyboard = Math.max(0, window.innerHeight - height - top);
  const next = `${top}|${left}|${width}|${height}`;

  if (dialog.dataset.vv !== next) {
    dialog.dataset.vv = next;
    dialog.style.setProperty("--vv-top", `${top}px`);
    dialog.style.setProperty("--vv-left", `${left}px`);
    dialog.style.setProperty("--vv-width", `${width}px`);
    dialog.style.setProperty("--vv-height", `${height}px`);
    dialog.classList.toggle("salon-dialog--keyboard", keyboard > KEYBOARD_PX);
  }

  if (window.scrollY !== 0 || window.scrollX !== 0) {
    window.scrollTo(0, 0);
  }
}

function clearVisualViewport(dialog: HTMLDialogElement) {
  dialog.style.removeProperty("--vv-top");
  dialog.style.removeProperty("--vv-left");
  dialog.style.removeProperty("--vv-width");
  dialog.style.removeProperty("--vv-height");
  dialog.classList.remove("salon-dialog--keyboard");
}

/** Phone-only: pin the booking dialog to the visual viewport so the keyboard cannot cover or bounce it. */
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
        applyVisualViewport(dialog);
      });
    };
    applyVisualViewport(dialog);

    const vv = window.visualViewport;
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", sync);

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
      html.style.overflow = previousOverflow;
      delete dialog.dataset.vv;
      clearVisualViewport(dialog);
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
