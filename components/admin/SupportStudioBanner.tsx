"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";
import { hostAvailabilityLine } from "@/lib/bookslot/hostAvailabilityCopy";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";

export function SupportStudioBanner({
  host,
  onBack,
}: {
  host: string;
  onBack: () => void;
}) {
  const { locale } = useAppLocale();
  const copy = platformClaimStrings(locale);
  const message = hostAvailabilityLine(copy.supportBanner.replaceAll("{host}", "{label}"), host);

  return (
    <div className="glass-panel mb-4 flex flex-col gap-3 rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm leading-relaxed">{message}</p>
      <button
        type="button"
        className="btn-ghost focus-ring shrink-0 self-start sm:self-auto"
        onClick={onBack}
      >
        {copy.supportBack}
      </button>
    </div>
  );
}
