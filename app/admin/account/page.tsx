"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";
import { platformStrings } from "@/lib/i18n/platform-strings";

export default function AdminAccountPage() {
  const { locale } = useAppLocale();
  const copy = platformStrings(locale);
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">{copy.menuAccount}</h1>
    </div>
  );
}
