export function shouldFetchHourlyAvailability(
  isHourly: boolean,
  durationMinutes: number | null,
): boolean {
  if (!isHourly) return true;
  return durationMinutes != null;
}

export function afterDurationPick(
  pickedMinutes: number,
  previousMinutes: number | null,
): {
  durationMinutes: number;
  nextStep: "date";
  clearSlots: boolean;
} {
  return {
    durationMinutes: pickedMinutes,
    nextStep: "date",
    clearSlots: previousMinutes !== pickedMinutes,
  };
}
