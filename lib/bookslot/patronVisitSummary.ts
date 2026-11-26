export type PatronVisitSummaryCopy = {
  noVisits: string;
  visits: string;
  lastVisit: string;
  nextVisit: string;
};

export function formatPatronVisitSummary({
  visitCount,
  lastVisitAt,
  nextVisitAt,
  locale,
  copy,
}: {
  visitCount: number;
  lastVisitAt?: string | null;
  nextVisitAt?: string | null;
  locale: string;
  copy: PatronVisitSummaryCopy;
}): string {
  if (!visitCount) return copy.noVisits;
  const parts = [`${visitCount} ${copy.visits}`];
  if (lastVisitAt) {
    parts.push(`${copy.lastVisit} ${formatVisitDay(lastVisitAt, locale)}`);
  }
  if (nextVisitAt) {
    parts.push(`${copy.nextVisit} ${formatVisitDay(nextVisitAt, locale)}`);
  }
  return parts.join(" · ");
}

function formatVisitDay(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(locale, { day: "numeric", month: "short" });
}
