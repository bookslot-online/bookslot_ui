import { cookies, headers } from "next/headers";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

export async function RootLocaleProviders({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const headerList = await headers();
  const initialLocale = detectPreferredLocale(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
  return <Providers initialLocale={initialLocale}>{children}</Providers>;
}