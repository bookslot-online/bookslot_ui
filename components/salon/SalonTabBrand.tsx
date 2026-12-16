"use client";

import { useEffect } from "react";
import {
  parseSalonLetterIconVersion,
  salonAppleIconHref,
  salonIconHref,
  salonLetterMarkDataHref,
} from "@/lib/bookslot/salonTab";

function upsertIcon(rel: string, href: string, type: string, sizes: string) {
  const current = [...document.querySelectorAll<HTMLLinkElement>(`link[rel='${rel}']`)];
  const keep = current.find((el) => el.getAttribute("href") === href && el.getAttribute("type") === type);
  for (const el of current) {
    if (el !== keep) el.remove();
  }
  if (keep) {
    if (keep.getAttribute("sizes") !== sizes) keep.setAttribute("sizes", sizes);
    return;
  }
  const link = document.createElement("link");
  link.rel = rel;
  link.type = type;
  link.setAttribute("href", href);
  link.setAttribute("sizes", sizes);
  document.head.appendChild(link);
}

/** Keeps the browser tab title and letter-mark color in sync with the salon theme. */
export function SalonTabBrand({ title, iconVersion }: { title: string; iconVersion: string }) {
  useEffect(() => {
    const name = title.trim();
    if (name) document.title = name;
    const letterMark = parseSalonLetterIconVersion(iconVersion);
    const png = letterMark ? salonLetterMarkDataHref(letterMark.letter, letterMark.accent) : salonIconHref(iconVersion);
    const apple = salonAppleIconHref(iconVersion);
    const iconType = letterMark ? "image/svg+xml" : "image/png";
    const iconSizes = letterMark ? "any" : "64x64";

    const apply = () => {
      upsertIcon("icon", png, iconType, iconSizes);
      upsertIcon("shortcut icon", png, iconType, iconSizes);
      upsertIcon("apple-touch-icon", apple, "image/png", "180x180");
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [title, iconVersion]);

  return null;
}
