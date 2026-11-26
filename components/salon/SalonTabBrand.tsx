"use client";

import { useEffect } from "react";
import { salonIconHref } from "@/lib/bookslot/salonTab";

/** Keeps the browser tab title in sync when the visitor changes language. */
export function SalonTabBrand({ title, iconVersion }: { title: string; iconVersion: string }) {
  useEffect(() => {
    const name = title.trim();
    if (name) document.title = name;
    const href = salonIconHref(iconVersion);
    for (const icon of document.querySelectorAll<HTMLLinkElement>("link[rel='icon'], link[rel='apple-touch-icon']")) {
      if (icon.getAttribute("href") === href) continue;
      icon.setAttribute("href", href);
      icon.setAttribute("type", "image/png");
    }
  }, [title, iconVersion]);

  return null;
}
