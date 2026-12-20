import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import { readRequestAppLocale, RootLocaleSync } from "@/components/layout/RootLocaleProviders";
import { Providers } from "@/components/providers";
import { EXTENSION_ATTR_STRIP_SCRIPT } from "@/lib/hydration/extensionAttrStripScript";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme/themeBootstrapScript";

const brandFont = Plus_Jakarta_Sans({
  variable: "--font-brand",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Bookslot",
  description: "Beauty booking storefronts",
  applicationName: "Bookslot",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Bookslot",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon?v=png2", type: "image/png", sizes: "64x64" },
      { url: "/favicon.ico?v=bmp1", type: "image/x-icon", sizes: "32x32" },
    ],
    apple: [{ url: "/apple-icon?v=png2", type: "image/png", sizes: "180x180" }],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await readRequestAppLocale();
  return (
    <html lang={locale} className={`${brandFont.variable} h-full`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon?v=png2" type="image/png" sizes="64x64" />
        <link rel="shortcut icon" href="/favicon.ico?v=bmp1" type="image/x-icon" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-icon?v=png2" type="image/png" sizes="180x180" />
      </head>
      <body className="min-h-full flex flex-col antialiased" suppressHydrationWarning>
        <Script
          id="bookslot-ext-attr-strip"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: EXTENSION_ATTR_STRIP_SCRIPT }}
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
        <Providers initialLocale={locale}>
          <Suspense fallback={null}>
            <RootLocaleSync />
          </Suspense>
          {children}
        </Providers>
      </body>
    </html>
  );
}