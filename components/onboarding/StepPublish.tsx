"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Clock, Globe, ImageIcon, Images } from "lucide-react";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import { LIVE_NEXT_STEP_HREFS, type LiveNextStepId } from "@/lib/bookslot/onboardingLiveNextSteps";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";

const STEP_ICONS: Record<LiveNextStepId, typeof ImageIcon> = {
  hero: ImageIcon,
  servicePhotos: Images,
  hours: Clock,
};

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
  contentResponsibilityAccepted,
  onContentResponsibilityAccepted,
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
  contentResponsibilityAccepted: boolean;
  onContentResponsibilityAccepted: (accepted: boolean) => void;
}) {
  const urlRef = useRef<HTMLParagraphElement>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  function markCopied() {
    setCopied(true);
    if (copiedTimerRef.current != null) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copiedTimerRef.current = null;
    }, 1600);
  }

  async function copyLiveUrl() {
    if (!liveUrl) return;
    try {
      await navigator.clipboard.writeText(liveUrl);
      markCopied();
    } catch {
      const node = urlRef.current;
      if (!node) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(node);
      selection?.removeAllRanges();
      selection?.addRange(range);
      markCopied();
    }
  }

  if (liveUrl) {
    return (
      <div className="space-y-4">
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
        <p className="text-sm font-medium text-[var(--accent)]">{copy.liveFinishHint}</p>
        <p className="text-sm text-muted-foreground">{copy.livePaySkip}</p>
        <ul className="space-y-2">
          {copy.liveNextSteps.map((step) => {
            const Icon = STEP_ICONS[step.id];
            return (
              <li key={step.id}>
                <Link
                  href={LIVE_NEXT_STEP_HREFS[step.id]}
                  className="group flex items-center gap-3 rounded-[1.35rem] border border-[color-mix(in_srgb,var(--accent)_32%,var(--surface-border))] bg-[color-mix(in_srgb,var(--accent)_9%,transparent)] px-3 py-3 no-underline transition-[border-color,background,transform] duration-150 hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--accent)_58%,var(--surface-border))] hover:bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-[var(--accent)]">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block font-semibold leading-tight underline decoration-[color-mix(in_srgb,var(--accent)_55%,transparent)] underline-offset-4 group-hover:decoration-[var(--accent)]">
                      {step.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{step.hint}</span>
                  </span>
                  <ChevronRight
                    className="size-5 shrink-0 text-[var(--accent)] transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
        </ul>
        <p ref={urlRef} className="break-all text-lg font-semibold tracking-tight sm:text-xl">
          {liveUrl}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            aria-live="polite"
            className={`btn-secondary focus-ring transition-transform duration-150 ${
              copied ? "scale-105 !border-[var(--accent)]" : ""
            }`}
            onClick={() => void copyLiveUrl()}
          >
            {copied ? <Check className="size-4" aria-hidden /> : null}
            {copied ? copy.liveCopyLinkCopied : copy.liveCopyLink}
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
    <div className="space-y-3">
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
      <ConsentCheckbox
        id="onboarding-publish-consent"
        checked={contentResponsibilityAccepted}
        onChange={onContentResponsibilityAccepted}
      >
        {copy.publishConsent}
      </ConsentCheckbox>
    </div>
  );
}
