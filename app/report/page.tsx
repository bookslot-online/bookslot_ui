import { cookies, headers } from "next/headers";
import { ContentReportForm } from "@/components/legal/ContentReportForm";
import { legalLocaleFromRequest } from "@/lib/i18n/legal-strings";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

export const instant = false;

export default async function ReportPage() {
  const jar = await cookies();
  const headerList = await headers();
  const locale = legalLocaleFromRequest(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    jar.get("at")?.value,
  );
  return <ContentReportForm locale={locale} />;
}
