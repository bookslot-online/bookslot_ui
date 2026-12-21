"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import {
  billingCheckoutUrls,
  billingPortalReturnUrl,
  createBillingCheckout,
  createBillingPortal,
  fetchAdminBilling,
  type BookslotBillingDto,
  type BookslotBillingStatus,
} from "@/lib/bookslot/billingApi";
import { billingStatusLabel, billingStrings, formatDaysLeft } from "@/lib/i18n/billing-strings";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";

const PAY_STATUSES: BookslotBillingStatus[] = ["TRIAL", "UNPAID", "CANCELED"];
const MANAGE_STATUSES: BookslotBillingStatus[] = ["ACTIVE", "PAST_DUE"];

function daysUntil(iso: string | null): number | null {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(ms)) return null;
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

function formatInstant(iso: string | null, locale: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
}

export function BillingPageClient() {
  const { locale } = useAppLocale();
  const copy = billingStrings(locale);
  const dateLocale = intlLocale(locale);
  const searchParams = useSearchParams();
  const checkoutQuery = searchParams.get("checkout");
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");

  const [billing, setBilling] = useState<BookslotBillingDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [managing, setManaging] = useState(false);

  useEffect(() => {
    if (!workspaceId) {
      setBilling(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetchAdminBilling(workspaceId)
      .then((dto) => {
        if (cancelled) return;
        setBilling(dto);
        setError(null);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error && e.message ? e.message : copy.loadError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [copy.loadError, workspaceId]);

  async function payNow() {
    if (!workspaceId) return;
    setPaying(true);
    setError(null);
    try {
      const { successUrl, cancelUrl } = billingCheckoutUrls(window.location.origin);
      const checkout = await createBillingCheckout(successUrl, cancelUrl, workspaceId);
      window.location.assign(checkout.url);
    } catch (e: unknown) {
      setError(e instanceof Error && e.message ? e.message : copy.loadError);
      setPaying(false);
    }
  }

  async function manage() {
    if (!workspaceId) return;
    setManaging(true);
    setError(null);
    try {
      const portal = await createBillingPortal(billingPortalReturnUrl(window.location.origin), workspaceId);
      window.location.assign(portal.url);
    } catch (e: unknown) {
      setError(e instanceof Error && e.message ? e.message : copy.loadError);
      setManaging(false);
    }
  }

  const status = billing?.status;
  const freeMode = billing != null && billing.paymentsEnabled !== true;
  const showPay = !freeMode && status != null && PAY_STATUSES.includes(status);
  const showManage = !freeMode && status != null && MANAGE_STATUSES.includes(status);
  const unpublished = status === "NONE";
  const payDisabled = !billing?.checkoutConfigured || paying;
  const trialDays = status === "TRIAL" ? daysUntil(billing?.trialEndsAt ?? null) : null;
  const trialEnd = formatInstant(billing?.trialEndsAt ?? null, dateLocale);
  const periodEnd = formatInstant(billing?.currentPeriodEnd ?? null, dateLocale);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">{copy.title}</h1>
      {freeMode ? (
        <div className="glass-panel space-y-2 rounded-2xl p-6">
          <p className="text-base font-semibold tracking-tight">{copy.freeNowTitle}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{copy.freeNowBody}</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{copy.planName}</p>
          {billing?.priceLabel ? <p className="text-sm text-muted-foreground">{billing.priceLabel}</p> : null}
        </>
      )}

      {checkoutQuery === "success" ? <p className="text-sm text-emerald-600">{copy.success}</p> : null}
      {checkoutQuery === "cancel" ? <p className="text-sm text-muted-foreground">{copy.cancelReturn}</p> : null}

      {loading ? <p className="text-sm text-muted-foreground">…</p> : null}

      {billing && status && !freeMode ? (
        <div className="space-y-2">
          <p className="text-sm">{billingStatusLabel(status, copy)}</p>
          {trialDays != null ? <p className="text-sm text-muted-foreground">{formatDaysLeft(copy.daysLeft, trialDays)}</p> : null}
          {trialEnd && status === "TRIAL" ? (
            <p className="text-sm text-muted-foreground">{trialEnd}</p>
          ) : null}
          {periodEnd && (status === "ACTIVE" || status === "PAST_DUE") ? (
            <p className="text-sm text-muted-foreground">{periodEnd}</p>
          ) : null}
          {status === "PAST_DUE" ? (
            <p className="text-sm text-muted-foreground">{copy.pastDueHelp}</p>
          ) : null}
          {status === "UNPAID" || status === "CANCELED" ? (
            <p className="text-sm text-muted-foreground">{copy.bookingsPaused}</p>
          ) : null}
        </div>
      ) : null}

      {unpublished ? (
        <p className="text-sm text-muted-foreground">
          {copy.publishFirst}{" "}
          <a href="/onboarding" className="font-medium text-[var(--accent)] underline-offset-4 hover:underline">
            /onboarding
          </a>
        </p>
      ) : null}

      {showPay && billing && !billing.checkoutConfigured ? (
        <p className="text-sm text-muted-foreground">{copy.checkoutMissing}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {showPay ? (
          <button
            type="button"
            className="btn-primary focus-ring min-w-[7rem] px-5 disabled:opacity-60"
            disabled={payDisabled}
            onClick={() => void payNow()}
          >
            {paying ? "…" : copy.payNow}
          </button>
        ) : null}
        {showManage ? (
          <button
            type="button"
            className="btn-secondary focus-ring min-w-[7rem] px-5 disabled:opacity-60"
            disabled={managing}
            onClick={() => void manage()}
          >
            {managing ? "…" : status === "PAST_DUE" ? copy.updatePayment : copy.manage}
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
