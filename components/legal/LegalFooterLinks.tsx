"use client";

import Link from "next/link";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import type { AppLocale } from "@/lib/i18n/locales";
import { LEGAL_PAGE_LINKS, legalStrings } from "@/lib/i18n/legal-strings";

export function LegalFooterLinks({
  compact = false,
  locale: localeProp,
}: {
  compact?: boolean;
  locale?: AppLocale;
}) {
  const { locale: ctxLocale } = useAppLocale();
  const locale = localeProp ?? ctxLocale;
  const t = legalStrings(locale);

  return (
    <nav
      aria-label={t.legalNavLabel}
      className={
        compact
          ? "flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
          : "flex flex-col gap-2.5 text-sm text-muted-foreground"
      }
    >
      {LEGAL_PAGE_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="focus-ring rounded-sm underline-offset-4 hover:underline hover:text-foreground"
        >
          {t[item.titleKey]}
        </Link>
      ))}
    </nav>
  );
}
