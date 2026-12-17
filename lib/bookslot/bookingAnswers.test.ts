import { describe, expect, it } from "vitest";
import { requiredQuestionsMissing, payloadAnswers, sortQuestionsForGuest } from "./bookingAnswers";
import type { BookingQuestionDto } from "./types";

const qs: BookingQuestionDto[] = [
  { id: "q2", required: false, promptByLocale: { uk: "Нотатка" } },
  { id: "q1", required: true, promptByLocale: { uk: "Локація" } },
];

describe("bookingAnswers", () => {
  it("sorts required first preserving order within groups", () => {
    expect(sortQuestionsForGuest(qs).map((q) => q.id)).toEqual(["q1", "q2"]);
  });

  it("blocks continue when required blank", () => {
    expect(requiredQuestionsMissing(qs, { q1: "  " })).toBe(true);
    expect(requiredQuestionsMissing(qs, { q1: "Студія" })).toBe(false);
  });

  it("omits blank optional and caps 200", () => {
    expect(payloadAnswers(qs, { q1: "Студія", q2: "  " })).toEqual([{ questionId: "q1", answer: "Студія" }]);
    expect(payloadAnswers(qs, { q1: "x".repeat(201) })[0].answer).toHaveLength(200);
  });
});
