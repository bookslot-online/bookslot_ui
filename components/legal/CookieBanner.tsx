"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { Checkbox } from "@/components/ui/Checkbox";
import { legalStrings } from "@/lib/i18n/legal-strings";
import {
  openCookieSettings,
  readCookieConsent,
  setCookieConsent,
  subscribeCookieSettings,
} from "@/lib/legal/cookieConsent";

function persistChoice(maps: boolean) {
  setCookieConsent({ maps, decidedAt: new Date().toISOString() });
}

export function CookieBanner() {
  const { locale } = useAppLocale();
  const t = legalStrings(locale);
  const mapsToggleId = useId();
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [maps, setMaps] = useState(false);

  useEffect(() => {
    const existing = readCookieConsent();
    setMaps(existing?.maps ?? false);
    setVisible(existing == null);
    setReady(true);
    return subscribeCookieSettings(() => {
      const current = readCookieConsent();
      setMaps(current?.maps ?? false);
      setCustomize(true);
      setVisible(true);
    });
  }, []);

  if (!ready || !visible) return null;

  function closeWith(mapsValue: boolean) {
    persistChoice(mapsValue);
    setMaps(mapsValue);
    setCustomize(false);
    setVisible(false);
  }

  return (
    <div
      role="region"
      aria-label={t.cookieBannerTitle}
      className="glass-panel-strong fixed inset-x-0 bottom-0 z-[2400] max-h-[min(85dvh,100%)] overflow-y-auto overscroll-contain rounded-t-[1.75rem] border-x-0 border-b-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3">
        <div>
          <p className="text-sm font-semibold">{t.cookieBannerTitle}</p>
          <p className="mt-1 text-pretty text-sm leading-snug text-muted-foreground">{t.cookieBannerBody}</p>
          <p className="mt-2">
            <Link href="/cookies" className="focus-ring rounded-sm text-sm underline-offset-4 hover:underline">
              {t.cookiePolicyLink}
            </Link>
          </p>
        </div>

        {customize ? (
          <div className="space-y-3 rounded-2xl border border-[var(--surface-border)] p-3">
            <p className="flex items-center justify-between gap-3 text-sm">
              <span>{t.cookieNecessaryLabel}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{t.cookieNecessaryAlways}</span>
            </p>
            <label className="flex items-center justify-between gap-3 text-sm" htmlFor={mapsToggleId}>
              <span>{t.cookieMapsLabel}</span>
              <Checkbox
                id={mapsToggleId}
                checked={maps}
                onChange={(event) => setMaps(event.target.checked)}
                className="focus-ring"
              />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>
                {t.cookieAnalyticsLabel}
                <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{t.cookieNotUsed}</span>
              </span>
              <Checkbox checked={false} disabled className="focus-ring" />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>
                {t.cookieAdsLabel}
                <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{t.cookieNotUsed}</span>
              </span>
              <Checkbox checked={false} disabled className="focus-ring" />
            </label>
            <button
              type="button"
              className="btn-primary focus-ring min-h-11 w-full sm:w-auto"
              onClick={() => closeWith(maps)}
            >
              {t.cookieSaveChoices}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              className="btn-primary focus-ring min-h-11 w-full sm:w-auto"
              onClick={() => closeWith(true)}
            >
              {t.cookieAcceptOptional}
            </button>
            <button
              type="button"
              className="btn-secondary focus-ring min-h-11 w-full bg-[var(--background)] sm:w-auto"
              onClick={() => closeWith(false)}
            >
              {t.cookieNecessaryOnly}
            </button>
            <button
              type="button"
              className="focus-ring min-h-11 self-start rounded-sm px-2 py-1 text-sm underline-offset-4 hover:underline sm:self-auto"
              onClick={() => setCustomize(true)}
            >
              {t.cookieCustomize}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CookieSettingsButton({ appearance = "button" }: { appearance?: "button" | "text" }) {
  const { locale } = useAppLocale();
  const t = legalStrings(locale);
  return (
    <button
      type="button"
      className={
        appearance === "text"
          ? "focus-ring inline rounded-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          : "btn-secondary focus-ring mt-2"
      }
      onClick={() => openCookieSettings()}
    >
      {t.cookieChangeChoices}
    </button>
  );
}
