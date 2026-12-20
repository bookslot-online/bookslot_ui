"use client";

import { useEffect, useRef, useState } from "react";
import { shouldGuardInAppHref } from "@/lib/navigation/inAppHrefGuard";

export function useUnsavedNavigationGuard(dirty: boolean) {
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const pendingHrefRef = useRef<string | null>(null);

  function rememberHref(href: string | null) {
    pendingHrefRef.current = href;
    setPendingHref(href);
  }

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    if (!dirty) return;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("dialog")) return;
      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const next = shouldGuardInAppHref(
        anchor.getAttribute("href"),
        window.location.pathname,
        window.location.search,
        window.location.origin,
      );
      if (!next) return;
      event.preventDefault();
      event.stopPropagation();
      rememberHref(next);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [dirty]);

  return {
    pendingHref,
    open: Boolean(pendingHref),
    dismiss: () => rememberHref(null),
    consumeHref: () => {
      const href = pendingHrefRef.current;
      rememberHref(null);
      return href;
    },
  };
}
