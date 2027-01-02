"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

export type StatisticsKpiTile = {
  id: string;
  label: string;
  value: string;
  detail?: string | null;
  delta?: string | null;
  periodLabel?: string | null;
  tone?: "up" | "down" | "flat" | null;
};

export function StatisticsKpiBoard({
  hero,
  holes,
}: {
  hero: StatisticsKpiTile[];
  holes: StatisticsKpiTile[];
}) {
  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {hero.map((item) => (
          <div key={item.id} className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5">
            <p className="text-[0.7rem] font-medium uppercase tracking-wide text-foreground/55 sm:text-xs">
              {item.label}
            </p>
            <p className="mt-2 break-words text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">
              {item.value}
            </p>
            {item.delta ? <KpiDeltaChip item={item} /> : null}
          </div>
        ))}
      </div>
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-3 gap-4">
          {holes.map((item) => (
            <div key={item.id} className="min-w-0">
              <p className="text-xs text-foreground/55">{item.label}</p>
              <p className="mt-1 break-words text-xl font-semibold tabular-nums tracking-tight">{item.value}</p>
              {item.detail ? (
                <p className="mt-1 truncate text-xs text-foreground/45">{item.detail}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiDeltaChip({ item }: { item: StatisticsKpiTile }) {
  const signed = signedDelta(item.tone, item.delta ?? "");
  const period = item.periodLabel ?? "";
  return (
    <p className="mt-2 flex min-w-0 flex-wrap items-center gap-1.5" aria-label={chipAriaLabel(signed, period)}>
      <span
        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${chipClass(item.tone)}`}
        aria-hidden="true"
      >
        {item.tone === "up" ? <ChevronUp className="size-3.5 shrink-0" /> : null}
        {item.tone === "down" ? <ChevronDown className="size-3.5 shrink-0" /> : null}
        {item.delta}
      </span>
      {period ? <span className="min-w-0 truncate text-xs text-foreground/45">{period}</span> : null}
    </p>
  );
}

function signedDelta(tone: StatisticsKpiTile["tone"], delta: string): string {
  if (tone === "up") return `+${delta}`;
  if (tone === "down") return `−${delta}`;
  return delta;
}

function chipAriaLabel(signed: string, period: string): string {
  if (!period) return signed;
  return `${signed}, ${period}`;
}

function chipClass(tone: StatisticsKpiTile["tone"]): string {
  if (tone === "up") {
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
  }
  if (tone === "down") {
    return "bg-[color-mix(in_srgb,var(--danger)_16%,transparent)] text-[var(--danger)]";
  }
  return "bg-foreground/[0.06] text-foreground/55";
}
