"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { APP_LOCALES, type AppLocale } from "@/lib/i18n/locales";
import { setLocaleCookie } from "@/lib/i18n/localeCookie";
import { uiStrings, type UiCopy } from "@/lib/i18n/ui-strings";

type LocaleContextValue = {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  copy: UiCopy;
  locales: readonly AppLocale[];
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  children,
  initialLocale = "cs",
}: {
  children: ReactNode;
  initialLocale?: AppLocale;
}) {
  const [locale, setLocaleState] = useState<AppLocale>(initialLocale);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale: (next) => {
        setLocaleState(next);
        setLocaleCookie(next);
      },
      copy: uiStrings(locale),
      locales: APP_LOCALES,
    }),
    [locale],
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