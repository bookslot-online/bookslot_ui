"use client";

import { useEffect } from "react";
import { salonAppleIconHref, salonIcoHref, salonIconHref } from "@/lib/bookslot/salonTab";

/** Keeps the browser tab title in sync when the visitor changes language. */
export function SalonTabBrand({ title, iconVersion }: { title: string; iconVersion: string }) {
  useEffect(() => {
    const name = title.trim();
    if (name) document.title = name;
    const png = salonIconHref(iconVersion);
    const ico = salonIcoHref(iconVersion);
    const apple = salonAppleIconHref(iconVersion);
    for (const icon of document.querySelectorAll<HTMLLinkElement>(
      "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']",
    )) {
      if (icon.rel.includes("apple-touch-icon")) {
        icon.setAttribute("href", apple);
        icon.setAttribute("type", "image/png");
        continue;
      }
      const href = icon.getAttribute("href") ?? "";
      icon.setAttribute("href", href.includes("favicon.ico") ? ico : png);
      icon.setAttribute("type", "image/png");
    }
  }, [title, iconVersion]);

  return null;
}
