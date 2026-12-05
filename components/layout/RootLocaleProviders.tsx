import { cookies, headers } from "next/headers";
import { ApplyDetectedLocale } from "@/components/layout/ApplyDetectedLocale";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

/** Async locale detection for the root layout — render inside `<Suspense>` without `{children}`. */
export async function RootLocaleSync() {
  const jar = await cookies();
  const headerList = await headers();
  const locale = detectPreferredLocale(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
  return <ApplyDetectedLocale locale={locale} />;
}