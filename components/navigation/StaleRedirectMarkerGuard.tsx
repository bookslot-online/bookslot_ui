"use client";

import { useEffect } from "react";
import { clearStaleNextPageRedirectMarkers } from "@/lib/admin/adminChromeNav";

/**
 * Next.js Link click handling reads `#__next-page-redirect` on the same tick.
 * Pointerdown (capture) runs first so the stale Cache Components marker is gone
 * before the navigation reducer decides to freeze the current tree.
 */
export function StaleRedirectMarkerGuard() {
  useEffect(() => {
    function onPointerDown() {
      clearStaleNextPageRedirectMarkers(document);
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onPointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onPointerDown, true);
    };
  }, []);
  return null;
}
