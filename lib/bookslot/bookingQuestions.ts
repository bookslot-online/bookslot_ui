import type { BookingQuestionDto } from "./types";

export function newBookingQuestion(): BookingQuestionDto {
  return {
    id: "q_" + crypto.randomUUID().replace(/-/g, "").slice(0, 10),
    promptByLocale: {},
    required: true,
  };
}

export function sanitizeBookingQuestions(
  questions: BookingQuestionDto[],
  sourceLocale: string,
): BookingQuestionDto[] {
  const out: BookingQuestionDto[] = [];
  for (const q of questions) {
    const prompt = (q.promptByLocale?.[sourceLocale] ?? "").trim().slice(0, 200);
    if (!prompt) continue;
    out.push({
      id: q.id,
      required: Boolean(q.required),
      promptByLocale: { ...q.promptByLocale, [sourceLocale]: prompt },
    });
    if (out.length === 5) break;
  }
  return out;
}
