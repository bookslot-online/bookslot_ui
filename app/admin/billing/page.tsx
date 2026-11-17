"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";
import { platformStrings } from "@/lib/i18n/platform-strings";

export default function AdminBillingPage() {
  const { locale } = useAppLocale();
  const copy = platformStrings(locale);
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">{copy.menuBilling}</h1>
    </div>
  );
}
