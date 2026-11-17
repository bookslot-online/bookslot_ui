"use client"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { PropsWithChildren, useState } from "react"
import { LocaleInitializer } from "@/components/LocaleInitializer"
import { HydrationMarker } from "@/components/HydrationMarker"
import { I18nProvider } from "@/lib/i18n/useTranslation"
import type { Locale } from "@/lib/i18n"
import { CartProvider } from "@/context/CartContext"
import { NotificationHost } from "@/components/NotificationHost"

export function Providers({ children, initialLocale }: PropsWithChildren<{ initialLocale?: Locale }>) {
    const [client] = useState(() => new QueryClient())
    return (
        <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
            <QueryClientProvider client={client}>
                <I18nProvider initialLocale={initialLocale}>
                    <CartProvider>
                        <HydrationMarker />
                        <LocaleInitializer />
                        <NotificationHost />
                        <div className="flex min-h-0 w-full flex-1 flex-col">{children}</div>
                    </CartProvider>
                </I18nProvider>
            </QueryClientProvider>
        </NextThemesProvider>
    )
}