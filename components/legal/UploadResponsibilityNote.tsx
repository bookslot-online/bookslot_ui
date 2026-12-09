"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";
import { legalStrings } from "@/lib/i18n/legal-strings";

export function UploadResponsibilityNote() {
  const { locale } = useAppLocale();
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      {legalStrings(locale).uploadResponsibilityNote}
    </p>
  );
}
