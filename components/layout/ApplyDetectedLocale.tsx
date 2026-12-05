"use client";

import { useLayoutEffect } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import type { AppLocale } from "@/lib/i18n/locales";

/** Applies server-detected locale without router.refresh (avoids remounting page content). */
export function ApplyDetectedLocale({ locale }: { locale: AppLocale }) {
  const { locale: current, hydrateLocale } = useAppLocale();
  useLayoutEffect(() => {
    if (locale !== current) {
      hydrateLocale(locale);
    }
  }, [locale, current, hydrateLocale]);
  return null;
}