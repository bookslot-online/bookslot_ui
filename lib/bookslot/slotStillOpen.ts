export function slotStillOpen(
  slotsByDate: Record<string, { startsAt: string }[]>,
  date: string,
  startsAt: string | null | undefined,
): boolean {
  if (!date || !startsAt) return false;
  return (slotsByDate[date] ?? []).some((slot) => slot.startsAt === startsAt);
}

export function afterAvailabilityRefresh({
  slotsByDate,
  date,
  startsAt,
  step,
}: {
  slotsByDate: Record<string, { startsAt: string }[]>;
  date: string;
  startsAt: string | null | undefined;
  step: string;
}): { slotGone: boolean; bounceToTime: boolean } {
  if (step === "done") {
    return { slotGone: false, bounceToTime: false };
  }
  const slotGone = Boolean(startsAt) && !slotStillOpen(slotsByDate, date, startsAt);
  return {
    slotGone,
    bounceToTime: slotGone && (step === "contact" || step === "questions"),
  };
}
