"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrandTabIcon } from "@/components/platform/PlatformHeader";
import { AppThemeProvider } from "@/lib/theme/AppThemeProvider";
import { useEffect, useState, type ReactNode } from "react";
import { disconnectExtensionAttrStrip } from "@/lib/hydration/disconnectExtensionAttrStrip";
import type { AppLocale } from "@/lib/i18n/locales";
import { LocaleProvider } from "@/components/providers/LocaleProvider";

export function Providers({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale: AppLocale;
}) {
  const [client] = useState(() => new QueryClient());
  useEffect(() => {
    let cancelled = false;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!cancelled) disconnectExtensionAttrStrip();
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, []);
  return (
    <QueryClientProvider client={client}>
      <AppThemeProvider defaultTheme="system">
        <BrandTabIcon />
        <LocaleProvider initialLocale={initialLocale}>{children}</LocaleProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  );
}
