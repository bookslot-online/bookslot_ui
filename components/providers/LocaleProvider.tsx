"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { APP_LOCALES, type AppLocale } from "@/lib/i18n/locales";
import { setLocaleCookie } from "@/lib/i18n/localeCookie";
import { uiStrings, type UiCopy } from "@/lib/i18n/ui-strings";

type LocaleContextValue = {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  hydrateLocale: (next: AppLocale) => void;
  copy: UiCopy;
  locales: readonly AppLocale[];
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  children,
  initialLocale = "uk",
}: {
  children: ReactNode;
  initialLocale?: AppLocale;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<AppLocale>(initialLocale);
  const hydrateLocale = useCallback((next: AppLocale) => {
    setLocaleState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale: (next) => {
        setLocaleState(next);
        setLocaleCookie(next);
        router.refresh();
      },
      hydrateLocale,
      copy: uiStrings(locale),
      locales: APP_LOCALES,
    }),
    [locale, router, hydrateLocale],
  );

  return (
    <LocaleContext.Provider value={value}>
      <div lang={locale}>{children}</div>
    </LocaleContext.Provider>
  );
}

export function useAppLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useAppLocale requires LocaleProvider");
  }
  return ctx;
}