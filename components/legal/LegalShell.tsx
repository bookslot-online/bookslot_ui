"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import type { AppLocale } from "@/lib/i18n/locales";
import { CookieSettingsButton } from "@/components/legal/CookieBanner";
import { LEGAL_PAGE_LINKS, legalStrings } from "@/lib/i18n/legal-strings";

export type LegalKind = "privacy" | "terms" | "cookies" | "refund" | "licenses";

const TITLE_KEY = {
  privacy: "privacyTitle",
  terms: "termsTitle",
  cookies: "cookiesTitle",
  refund: "refundTitle",
  licenses: "licensesTitle",
} as const;

const BODY_KEY = {
  privacy: "privacyBody",
  terms: "termsBody",
  cookies: "cookiesBody",
  refund: "refundBody",
  licenses: "licensesBody",
} as const;

export function LegalDocument({ kind, locale }: { kind: LegalKind; locale: AppLocale }) {
  const t = legalStrings(locale);
  return (
    <LegalShell title={t[TITLE_KEY[kind]]} locale={locale}>
      {t[BODY_KEY[kind]].map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {kind === "cookies" ? <CookieSettingsButton /> : null}
    </LegalShell>
  );
}

export function LegalShell({
  title,
  children,
  locale: localeProp,
}: {
  title: string;
  children: ReactNode;
  locale?: AppLocale;
}) {
  const { locale: ctxLocale } = useAppLocale();
  const locale = localeProp ?? ctxLocale;
  const pathname = usePathname();
  const t = legalStrings(locale);

  return (
    <div className="auth-mesh min-h-screen">
      <article lang={locale} className="mx-auto max-w-2xl px-4 py-12">
        <p>
          <Link href="/" className="btn-primary focus-ring min-h-11">
            <ArrowLeft className="size-4" aria-hidden />
            {t.backHome}
          </Link>
        </p>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t.effectiveDateLabel}: {t.effectiveDate}
        </p>
        <div className="mt-8 space-y-4 text-sm leading-relaxed">{children}</div>
        <footer className="mt-12 border-t border-[var(--surface-border)] pt-6 text-sm text-muted-foreground">
          <p>{t.imprintName}</p>
          <p className="mt-1">{t.imprintAddress}</p>
          <nav className="mt-4 flex flex-wrap gap-x-4 gap-y-2" aria-label={t.legalNavLabel}>
            {LEGAL_PAGE_LINKS.filter((item) => item.href !== pathname).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="focus-ring rounded-sm text-foreground underline-offset-4 hover:underline"
              >
                {t[item.titleKey]}
              </Link>
            ))}
          </nav>
        </footer>
      </article>
    </div>
  );
}
