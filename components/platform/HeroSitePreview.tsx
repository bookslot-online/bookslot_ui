import { CalendarDays } from "lucide-react";
import type { PlatformCopy } from "@/lib/i18n/platform-strings";

const DURATIONS = ["45 min", "60 min", "90 min"] as const;

export function HeroSitePreview({
  copy,
  host,
}: {
  copy: PlatformCopy;
  host: string;
}) {
  const services = copy.niches.slice(0, 3);

  return (
    <aside className="glass-panel-strong rounded-[1.75rem] p-3" aria-hidden="true">
      <div className="overflow-hidden rounded-[1.35rem] border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_55%,transparent)]">
        <div className="flex items-center gap-2 border-b border-[var(--surface-border)] px-3 py-2.5">
          <span className="size-2 rounded-full bg-[#e8a0a0]" />
          <span className="size-2 rounded-full bg-[#e6d08a]" />
          <span className="size-2 rounded-full bg-[#9dcea8]" />
          <span className="ml-2 min-w-0 flex-1 truncate rounded-full bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] px-3 py-1 text-[0.7rem] text-muted-foreground">
            {host}
          </span>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
              <CalendarDays className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{copy.brandLabel}</p>
              <p className="truncate text-xs text-muted-foreground">{copy.heroToday}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1">
            {copy.heroDays.map((label, index) => (
              <span
                key={label}
                className={`rounded-lg px-0.5 py-1.5 text-center text-[0.65rem] font-medium ${
                  index === 2
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] text-muted-foreground"
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <ul className="mt-4 flex flex-col gap-2">
            {services.map((name, index) => (
              <li
                key={name}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{name}</p>
                  <p className="text-[0.7rem] text-muted-foreground">{DURATIONS[index]}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[0.65rem] font-semibold text-[var(--accent-foreground)]">
                  {copy.heroBook}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
