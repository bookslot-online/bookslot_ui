"use client";

/**
 * Dumb KPI board. Parent formats values and labels
 * (hero includes visitsKpi; secondary includes bookedMinutes).
 */
export function StatisticsKpiBoard({
  hero,
  secondary,
}: {
  hero: { id: string; label: string; value: string }[];
  secondary: { id: string; label: string; value: string }[];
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
          </div>
        ))}
      </div>
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {secondary.map((item) => (
            <div key={item.id} className="min-w-0">
              <p className="text-xs text-foreground/55">{item.label}</p>
              <p className="mt-1 break-words text-sm font-semibold tabular-nums">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
