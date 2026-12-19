"use client";

import { useLayoutEffect } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import type { AppLocale } from "@/lib/i18n/locales";
import { localeFromCookieOrServer, readLocaleCookie } from "@/lib/i18n/localeCookie";

/** Applies server-detected locale without router.refresh (avoids remounting page content). */
export function ApplyDetectedLocale({ locale }: { locale: AppLocale }) {
  const { locale: current, hydrateLocale } = useAppLocale();
  useLayoutEffect(() => {
    const next = localeFromCookieOrServer(readLocaleCookie(), locale);
    if (next !== current) {
      hydrateLocale(next);
    }
  }, [locale, current, hydrateLocale]);
  return null;
}
