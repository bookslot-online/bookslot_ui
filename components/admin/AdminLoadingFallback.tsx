"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";

export function AdminLoadingFallback() {
  const { copy } = useAppLocale();
  return <div className="p-8 text-sm text-foreground/60">{copy.loadingAdmin}</div>;
}