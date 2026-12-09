import { cookies, headers } from "next/headers";
import { DeleteRequestForm } from "@/components/legal/DeleteRequestForm";
import { legalLocaleFromRequest } from "@/lib/i18n/legal-strings";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";

export const instant = false;

export default async function DeleteRequestPage() {
  const jar = await cookies();
  const headerList = await headers();
  const locale = legalLocaleFromRequest(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    jar.get("at")?.value,
  );
  return <DeleteRequestForm locale={locale} />;
}
