"use client";

import { AccountUserInfoForm } from "@/components/admin/AccountUserInfoForm";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";

export default function AdminAccountPage() {
  const t = useBookslotTranslation();
  const { locale } = useAppLocale();
  const menu = platformStrings(locale);
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">{menu.menuAccount}</h1>
      <p className="sr-only">{t.account.userInformation}</p>
      <AccountUserInfoForm />
    </div>
  );
}
