import { cookies, headers } from "next/headers";
import { LegalDocument } from "@/components/legal/LegalShell";
import { legalLocaleFromRequest } from "@/lib/i18n/legal-strings";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

export const instant = false;

export default async function LicensesPage() {
  const jar = await cookies();
  const headerList = await headers();
  const locale = legalLocaleFromRequest(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    jar.get("at")?.value,
  );
  return <LegalDocument kind="licenses" locale={locale} />;
}
