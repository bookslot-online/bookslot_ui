"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppThemeProvider } from "@/lib/theme/AppThemeProvider";
import { useState, type ReactNode } from "react";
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
  return (
    <QueryClientProvider client={client}>
      <AppThemeProvider defaultTheme="light">
        <LocaleProvider initialLocale={initialLocale}>{children}</LocaleProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  );
}
