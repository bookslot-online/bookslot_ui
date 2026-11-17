import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";
import { normalizeAppLocale } from "@/lib/i18n/locales";

export async function RootLocaleProviders({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const initialLocale = normalizeAppLocale(jar.get(LOCALE_COOKIE)?.value);
  return <Providers initialLocale={initialLocale}>{children}</Providers>;
}