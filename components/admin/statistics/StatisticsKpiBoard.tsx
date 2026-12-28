"use client";

export type StatisticsKpiTile = {
  id: string;
  label: string;
  value: string;
  delta?: string | null;
  tone?: "up" | "down" | "flat" | null;
};

export function StatisticsKpiBoard({
  hero,
  holes,
  holesHint,
}: {
  hero: StatisticsKpiTile[];
  holes: StatisticsKpiTile[];
  holesHint: string;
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
            {item.delta ? (
              <p className={`mt-1 text-xs font-medium tabular-nums ${toneClass(item.tone)}`}>{item.delta}</p>
            ) : null}
          </div>
        ))}
      </div>
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-3 gap-4">
          {holes.map((item) => (
            <div key={item.id} className="min-w-0">
              <p className="text-xs text-foreground/55">{item.label}</p>
              <p className="mt-1 break-words text-sm font-semibold tabular-nums">{item.value}</p>
            </div>
          ))}
        </div>
        {holesHint ? <p className="mt-3 text-sm text-foreground/60">{holesHint}</p> : null}
      </div>
    </div>
  );
}

function toneClass(tone: StatisticsKpiTile["tone"]): string {
  if (tone === "up") return "text-emerald-600";
  if (tone === "down") return "text-[var(--danger)]";
  return "text-foreground/50";
}
