import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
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
    icon: [
      { url: "/brand/bookslot-mark.png?v=5", type: "image/png", sizes: "512x512" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/brand/bookslot-mark.png?v=5",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${brandFont.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col antialiased" suppressHydrationWarning>
        <Script
          id="bookslot-ext-attr-strip"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: EXTENSION_ATTR_STRIP_SCRIPT }}
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
        <RootLocaleProviders>{children}</RootLocaleProviders>
      </body>
    </html>
  );
}