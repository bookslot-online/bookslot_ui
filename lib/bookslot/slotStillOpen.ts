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
}): { slotGone: boolean; bounceToDatetime: boolean } {
  const slotGone = Boolean(startsAt) && !slotStillOpen(slotsByDate, date, startsAt);
  return {
    slotGone,
    bounceToDatetime: slotGone && step === "contact",
  };
}
