"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { hostAvailabilityLine } from "@/lib/bookslot/hostAvailabilityCopy";
import { publishPlatformWorkspace } from "@/lib/bookslot/platformWorkspaceApi";
import { platformPublishErrorMessage } from "@/lib/bookslot/platformPublishError";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";

export function SupportStudioBanner({
  host,
  workspaceId,
  published,
  onPublished,
  onBack,
}: {
  host: string;
  workspaceId: string;
  published: boolean;
  onPublished: () => void;
  onBack: () => void;
}) {
  const { locale } = useAppLocale();
  const copy = platformClaimStrings(locale);
  const message = hostAvailabilityLine(copy.supportBanner.replaceAll("{host}", "{label}"), host);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPublish() {
    setError(null);
    setPending(true);
    try {
      await publishPlatformWorkspace(workspaceId, new Date().toISOString());
      onPublished();
    } catch (err) {
      setError(platformPublishErrorMessage(err, copy.publishFailed, copy.publishNeedServices));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="glass-panel mb-4 rounded-2xl px-4 py-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="text-sm leading-relaxed">{message}</p>
          {!published ? (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <Globe className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" aria-hidden />
              <span>{copy.unpublishedBanner}</span>
            </p>
          ) : null}
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
          {!published ? (
            <button
              type="button"
              className="btn-primary focus-ring text-sm"
              disabled={pending}
              aria-busy={pending}
              onClick={() => void onPublish()}
            >
              {copy.actionPublish}
            </button>
          ) : null}
          <button type="button" className="btn-ghost focus-ring text-sm" onClick={onBack}>
            {copy.supportBack}
          </button>
        </div>
      </div>
    </div>
  );
}