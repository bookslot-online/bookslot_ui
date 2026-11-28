import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { Suspense, type ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";
import { RootLocaleProviders } from "@/components/layout/RootLocaleProviders";
import { EXTENSION_ATTR_STRIP_SCRIPT } from "@/lib/hydration/extensionAttrStripScript";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme/themeBootstrapScript";

const brandFont = Plus_Jakarta_Sans({
  variable: "--font-brand",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Bookslot",
  description: "Beauty booking storefronts",
  icons: {
    icon: [{ url: "/icon?v=png2", type: "image/png", sizes: "64x64" }],
    apple: [{ url: "/apple-icon?v=png2", type: "image/png", sizes: "180x180" }],
  },
};

function RootLocaleFallback({ children }: { children: ReactNode }) {
  return <Providers initialLocale="uk">{children}</Providers>;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${brandFont.variable} h-full`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon?v=png2" type="image/png" sizes="64x64" />
        <link rel="apple-touch-icon" href="/apple-icon?v=png2" type="image/png" sizes="180x180" />
      </head>
      <body className="min-h-full flex flex-col antialiased" suppressHydrationWarning>
        <Script
          id="bookslot-ext-attr-strip"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: EXTENSION_ATTR_STRIP_SCRIPT }}
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
        <Suspense fallback={<RootLocaleFallback>{children}</RootLocaleFallback>}>
          <RootLocaleProviders>{children}</RootLocaleProviders>
        </Suspense>
      </body>
    </html>
  );
}