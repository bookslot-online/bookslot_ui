import { cookies, headers } from "next/headers";
import { ApplyDetectedLocale } from "@/components/layout/ApplyDetectedLocale";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import type { AppLocale } from "@/lib/i18n/locales";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

/** Cookie / JWT / Accept-Language — same value must feed SSR and the client provider. */
export async function readRequestAppLocale(): Promise<AppLocale> {
  const jar = await cookies();
  const headerList = await headers();
  return detectPreferredLocale(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
}

/** Async locale detection for the root layout — render inside `<Suspense>` without `{children}`. */
export async function RootLocaleSync() {
  const locale = await readRequestAppLocale();
  return <ApplyDetectedLocale locale={locale} />;
}