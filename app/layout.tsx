import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { RootLocaleProviders } from "@/components/layout/RootLocaleProviders";

const brandFont = Plus_Jakarta_Sans({
  variable: "--font-brand",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "bookslot.online",
  description: "Beauty booking storefronts",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={`${brandFont.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col antialiased">
        <Suspense fallback={<Providers initialLocale="cs">{children}</Providers>}>
          <RootLocaleProviders>{children}</RootLocaleProviders>
        </Suspense>
      </body>
    </html>
  );
}