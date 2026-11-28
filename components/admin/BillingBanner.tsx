"use client";

import Link from "next/link";
import type { BookslotBillingStatus } from "@/lib/bookslot/billingApi";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { billingStrings, formatDaysLeft } from "@/lib/i18n/billing-strings";

const HIDDEN: BookslotBillingStatus[] = ["ACTIVE", "COMPED", "NONE"];

function resolveDaysLeft(daysLeft?: number | null, trialEndsAt?: string | null): number {
  if (typeof daysLeft === "number") return Math.max(0, daysLeft);
  if (!trialEndsAt) return 0;
  const ms = new Date(trialEndsAt).getTime() - Date.now();
  if (Number.isNaN(ms)) return 0;
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

export function BillingBanner({
  status,
  trialEndsAt,
  daysLeft,
}: {
  status: BookslotBillingStatus;
  trialEndsAt?: string | null;
  daysLeft?: number | null;
}) {
  const { locale } = useAppLocale();
  const copy = billingStrings(locale);

  if (HIDDEN.includes(status)) return null;

  const message =
    status === "TRIAL"
      ? formatDaysLeft(copy.bannerTrial, resolveDaysLeft(daysLeft, trialEndsAt))
      : status === "PAST_DUE"
        ? copy.bannerPastDue
        : copy.bannerUnpaid;

  return (
    <div className="glass-panel mb-8 flex flex-col gap-3 rounded-2xl px-4 py-3 md:mb-10 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm leading-relaxed">{message}</p>
      <Link href="/admin/billing" className="btn-primary focus-ring shrink-0 self-start sm:self-auto">
        {copy.payNow}
      </Link>
    </div>
  );
}
