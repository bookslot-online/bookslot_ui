"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function AdminStatistics() {
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const title =
    adminNav(locale).find((item) => item.href === "/admin/statistics")?.label ?? t.admin.analyticsTitle;
  return (
    <div className="space-y-4">
      <h1 className="section-title hidden md:block">{title}</h1>
    </div>
  );
}
