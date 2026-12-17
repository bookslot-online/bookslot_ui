import { describe, expect, it } from "vitest";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import { uiStrings } from "@/lib/i18n/ui-strings";
import { mapCalendarSaveError } from "./mapCalendarSaveError";

describe("mapCalendarSaveError", () => {
  it("maps duration_invalid and duration_required to errDurationInvalid", () => {
    const admin = bookslotTranslations("en").admin;
    const durationInvalid = uiStrings("en").errDurationInvalid;
    expect(mapCalendarSaveError("duration_invalid", admin, durationInvalid)).toBe(durationInvalid);
    expect(mapCalendarSaveError("duration_required", admin, durationInvalid)).toBe(durationInvalid);
    expect(mapCalendarSaveError("400 duration_invalid", admin, durationInvalid)).toBe(durationInvalid);
  });

  it("still maps slot_conflict and leaves unrelated codes", () => {
    const admin = bookslotTranslations("en").admin;
    const durationInvalid = uiStrings("en").errDurationInvalid;
    expect(mapCalendarSaveError("slot_conflict", admin, durationInvalid)).toBe(admin.slotConflict);
    expect(mapCalendarSaveError("save_failed", admin, durationInvalid)).toBe("save_failed");
  });
});
