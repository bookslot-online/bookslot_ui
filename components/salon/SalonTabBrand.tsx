"use client";

import { useEffect } from "react";
import { applyTabIcons } from "@/lib/bookslot/applyTabIcons";
import { salonTabIconLinks } from "@/lib/bookslot/salonTab";

/** Keeps the browser tab title and letter-mark color in sync with the salon theme. */
export function SalonTabBrand({ title, iconVersion }: { title: string; iconVersion: string }) {
  useEffect(() => {
    const name = title.trim();
    if (name) document.title = name;
    applyTabIcons(salonTabIconLinks(iconVersion));
  }, [title, iconVersion]);

  return null;
}
