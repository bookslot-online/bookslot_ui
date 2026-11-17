"use client";

import { Globe } from "lucide-react";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";

export function StepPublish({
  copy,
  hostLabel,
  displayName,
  serviceCount,
  city,
  phone,
}: {
  copy: OnboardingCopy;
  hostLabel: string;
  displayName: string;
  serviceCount: number;
  city: string;
  phone: string;
}) {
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
          <dt className="text-muted-foreground">{copy.publishSummaryCity}</dt>
          <dd className="font-medium">{city || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{copy.publishSummaryPhone}</dt>
          <dd className="font-medium">{phone || "—"}</dd>
        </div>
      </dl>
    </div>
  );
}
