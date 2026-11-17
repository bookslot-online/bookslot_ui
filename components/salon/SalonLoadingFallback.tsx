"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";

export function SalonLoadingFallback() {
  const { copy } = useAppLocale();
  return <div className="p-10 text-center text-sm text-foreground/60">{copy.loadingSalon}</div>;
}