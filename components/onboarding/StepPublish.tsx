"use client";

import { useRef } from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";

export function StepPublish({
  copy,
  hostLabel,
  displayName,
  serviceCount,
  city,
  addressLine,
  phone,
  liveUrl,
  adminUrl,
}: {
  copy: OnboardingCopy;
  hostLabel: string;
  displayName: string;
  serviceCount: number;
  city: string;
  addressLine: string;
  phone: string;
  liveUrl?: string | null;
  adminUrl?: string | null;
}) {
  const urlRef = useRef<HTMLParagraphElement>(null);

  async function copyLiveUrl() {
    if (!liveUrl) return;
    try {
      await navigator.clipboard.writeText(liveUrl);
    } catch {
      const node = urlRef.current;
      if (!node) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(node);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }

  if (liveUrl) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Globe className="size-5 text-[var(--accent)]" aria-hidden />
          <h2 className="text-xl font-semibold">{copy.liveTitle}</h2>
        </div>
        <p className="text-sm text-muted-foreground">{copy.liveCopy}</p>
        <div className="glass-panel space-y-3 rounded-2xl p-4">
          <h3 className="text-base font-semibold tracking-tight">{copy.livePayTitle}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{copy.livePayBody}</p>
          <Link href="/admin/billing" className="btn-primary focus-ring inline-flex">
            {copy.livePayCta}
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">{copy.livePaySkip}</p>
        <p ref={urlRef} className="break-all text-2xl font-semibold tracking-tight">
          {liveUrl}
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-secondary focus-ring" onClick={() => void copyLiveUrl()}>
            {copy.liveCopyLink}
          </button>
          <a className="btn-primary focus-ring" href={liveUrl} target="_blank" rel="noreferrer">
            {copy.liveOpenSite}
          </a>
          {adminUrl ? (
            <a className="btn-secondary focus-ring" href={adminUrl} target="_blank" rel="noreferrer">
              {copy.liveOpenAdmin}
            </a>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Globe className="size-5 text-[var(--accent)]" aria-hidden />
        <h2 className="text-xl font-semibold">{copy.publishTitle}</h2>
      </div>
      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-muted-foreground">{copy.publishSummaryHost}</dt>
          <dd className="font-medium">{hostLabel ? `${hostLabel}.bookslot.online` : "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{copy.publishSummaryName}</dt>
          <dd className="font-medium">{displayName || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{copy.publishSummaryServices}</dt>
          <dd className="font-medium">{serviceCount}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{copy.publishSummaryAddress}</dt>
          <dd className="font-medium">{[addressLine, city].filter(Boolean).join(", ") || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{copy.publishSummaryPhone}</dt>
          <dd className="font-medium">{phone || "—"}</dd>
        </div>
      </dl>
    </div>
  );
}
