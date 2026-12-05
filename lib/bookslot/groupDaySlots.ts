import type { PublicSlot } from "@/lib/bookslot/availabilityApi";

export type SlotPeriod = "morning" | "afternoon" | "evening";

const PERIOD_ORDER: SlotPeriod[] = ["morning", "afternoon", "evening"];

export function slotPeriod(localTime: string): SlotPeriod {
  const hour = parseInt(localTime.split(":")[0] ?? "", 10);
  if (Number.isNaN(hour)) return "morning";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export function groupDaySlotsByPeriod(slots: PublicSlot[]): { period: SlotPeriod; slots: PublicSlot[] }[] {
  const buckets: Record<SlotPeriod, PublicSlot[]> = {
    morning: [],
    afternoon: [],
    evening: [],
  };
  for (const slot of slots) {
    buckets[slotPeriod(slot.localTime)].push(slot);
  }
  return PERIOD_ORDER.filter((period) => buckets[period].length > 0).map((period) => ({
    period,
    slots: buckets[period],
  }));
}