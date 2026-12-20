import type { ReactNode } from "react";

export function SiteProfileSaveBar({
  saved,
  error,
  pending,
  savedLabel,
  saveLabel,
  savingLabel,
  extra,
}: {
  saved: boolean;
  error: string | null;
  pending: boolean;
  savedLabel: string;
  saveLabel: string;
  savingLabel: string;
  extra: ReactNode;
}) {
  return (
    <div className="site-profile-save-dock">
      <div className="site-profile-save-bar glass-panel-strong">
        <p className="site-profile-save-status" role="status" aria-live="polite">
          {error ? <span className="site-profile-save-status-chip is-error">{error}</span> : null}
          {!error && saved ? (
            <span className="site-profile-save-status-chip is-ok">{savedLabel}</span>
          ) : null}
          {!error && !saved ? <span className="sr-only">{saveLabel}</span> : null}
        </p>
        <div className="site-profile-save-actions">
          <button
            type="submit"
            form="salon-profile-form"
            disabled={pending}
            className="btn-primary disabled:opacity-50"
          >
            {pending ? savingLabel : saveLabel}
          </button>
          {extra}
        </div>
      </div>
    </div>
  );
}
