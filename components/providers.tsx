"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { createAdminQueryClient } from "@/lib/admin/adminQueryClient";
import { AppThemeProvider } from "@/lib/theme/AppThemeProvider";
import { useEffect, useState, type ReactNode } from "react";
import { disconnectExtensionAttrStrip } from "@/lib/hydration/disconnectExtensionAttrStrip";
import type { AppLocale } from "@/lib/i18n/locales";
import { LocaleProvider } from "@/components/providers/LocaleProvider";
import { NativeValidityI18n } from "@/components/providers/NativeValidityI18n";
import { IosInputZoomFix } from "@/components/layout/IosInputZoomFix";
import { CookieBanner } from "@/components/legal/CookieBanner";
import { StaleRedirectMarkerGuard } from "@/components/navigation/StaleRedirectMarkerGuard";

export function Providers({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: AppLocale;
}) {
  const [client] = useState(() => createAdminQueryClient());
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
        <IosInputZoomFix />
        <LocaleProvider initialLocale={initialLocale}>
          <NativeValidityI18n />
          <StaleRedirectMarkerGuard />
          {children}
          <CookieBanner />
        </LocaleProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  );
}
