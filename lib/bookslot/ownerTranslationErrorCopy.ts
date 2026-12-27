export function ownerTranslationErrorCopy(
  raw: string | null | undefined,
  labels: { failed: string; timedOut: string },
): string {
  const text = (raw ?? "").trim();
  if (!text) {
    return labels.failed;
  }
  const lower = text.toLowerCase();
  if (
    text === "TRANSLATION_TIMEOUT" ||
    lower.includes("timeout") ||
    lower.includes("timed out") ||
    lower.includes("nanoseconds")
  ) {
    return labels.timedOut;
  }
  return labels.failed;
}
