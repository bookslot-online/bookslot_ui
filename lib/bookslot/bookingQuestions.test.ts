import { describe, expect, it } from "vitest";
import { newBookingQuestion, sanitizeBookingQuestions } from "./bookingQuestions";

describe("sanitizeBookingQuestions", () => {
  it("drops blank prompts and caps at 5", () => {
    const q = { ...newBookingQuestion(), promptByLocale: { uk: "  Локація  " }, required: true };
    const blank = { ...newBookingQuestion(), promptByLocale: { uk: "  " }, required: true };
    const extra = Array.from({ length: 6 }, (_, i) => ({
      ...newBookingQuestion(),
      promptByLocale: { uk: `Q${i}` },
      required: i === 0,
    }));
    expect(sanitizeBookingQuestions([q, blank], "uk")).toEqual([
      expect.objectContaining({ promptByLocale: { uk: "Локація" }, required: true }),
    ]);
    expect(sanitizeBookingQuestions(extra, "uk")).toHaveLength(5);
  });

  it("caps prompt at 200", () => {
    const q = { ...newBookingQuestion(), promptByLocale: { uk: "x".repeat(201) }, required: true };
    expect(sanitizeBookingQuestions([q], "uk")[0].promptByLocale.uk).toHaveLength(200);
  });
});
