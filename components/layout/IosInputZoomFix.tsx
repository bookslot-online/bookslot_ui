"use client";

import { useEffect } from "react";
import { shouldResetIosZoomAfterKeyboard } from "@/lib/bookslot/bookingDialogViewport";

const FOCUSABLE =
  'input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]';

function resetIosZoomAfterKeyboard() {
  const bookingDialogOpen = Boolean(document.querySelector("dialog.salon-dialog[open]"));
  if (!shouldResetIosZoomAfterKeyboard(bookingDialogOpen)) return;

  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!meta) return;

  const original = meta.getAttribute("content");
  if (!original) return;

  meta.setAttribute("content", `${original}, maximum-scale=1.0, user-scalable=0`);
  requestAnimationFrame(() => {
    meta.setAttribute("content", original);
    window.scrollTo(0, window.scrollY);
  });
}

export function IosInputZoomFix() {
  useEffect(() => {
    const isIos =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!isIos) return;

    function onFocusOut(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches(FOCUSABLE)) return;
      window.setTimeout(resetIosZoomAfterKeyboard, 100);
    }

    document.addEventListener("focusout", onFocusOut);
    return () => document.removeEventListener("focusout", onFocusOut);
  }, []);

  return null;
}