import type { BookingQuestionDto } from "./types";

export function sortQuestionsForGuest(questions: BookingQuestionDto[]): BookingQuestionDto[] {
  const required = questions.filter((q) => q.required);
  const optional = questions.filter((q) => !q.required);
  return [...required, ...optional];
}

export function requiredQuestionsMissing(
  questions: BookingQuestionDto[],
  answers: Record<string, string>,
): boolean {
  return questions.some((q) => q.required && !(answers[q.id] ?? "").trim());
}

export function payloadAnswers(
  questions: BookingQuestionDto[],
  answers: Record<string, string>,
): { questionId: string; answer: string }[] {
  const out: { questionId: string; answer: string }[] = [];
  for (const q of questions) {
    const answer = (answers[q.id] ?? "").trim().slice(0, 200);
    if (!answer) continue;
    out.push({ questionId: q.id, answer });
  }
  return out;
}
