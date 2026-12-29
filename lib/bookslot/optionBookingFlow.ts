import type { TreatmentPriceOption } from "./treatmentPricing";

export function shouldFetchChosenDurationAvailability(
  needsChosenDuration: boolean,
  durationMinutes: number | null,
): boolean {
  if (!needsChosenDuration) return true;
  return durationMinutes != null;
}

export function afterOptionPick(
  option: TreatmentPriceOption,
  previous: TreatmentPriceOption | null,
): {
  optionId: string;
  durationMinutes: number;
  nextStep: "date";
  clearSlots: boolean;
} {
  return {
    optionId: option.id,
    durationMinutes: option.durationMinutes,
    nextStep: "date",
    clearSlots: previous == null || previous.durationMinutes !== option.durationMinutes,
  };
}
