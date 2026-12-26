"use client";

import { BookingQr } from "@/components/admin/BookingQr";

export function StudioBookingShare({
  url,
  title,
  hint,
  copyLabel,
}: {
  url: string;
  title: string;
  hint: string;
  copyLabel: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
      <div className="mx-auto size-[148px] shrink-0 overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-white p-2 sm:mx-0 sm:size-[160px]">
        <BookingQr url={url} alt={title} />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{hint}</p>
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          <a
            href={url}
            className="min-h-11 min-w-0 flex-1 truncate rounded-lg border border-[var(--surface-border)] px-3 py-2 text-sm text-[var(--accent)]"
          >
            {url}
          </a>
          <button
            type="button"
            className="btn-ghost min-h-11 w-full shrink-0 sm:w-auto"
            onClick={() => {
              void navigator.clipboard.writeText(url);
            }}
          >
            {copyLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
