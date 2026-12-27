import { describe, expect, it } from "vitest";
import { ownerTranslationErrorCopy } from "./ownerTranslationErrorCopy";

const labels = {
  failed: "Не вдалося перекласти.",
  timedOut: "Переклад зайняв занадто багато часу. Спробуйте ще раз.",
};

describe("ownerTranslationErrorCopy", () => {
  it("maps Gemini blocking-read nanosecond timeouts to timed-out copy", () => {
    expect(
      ownerTranslationErrorCopy(
        "TRANSLATION_FAILED: request failed (Timeout on blocking read for 60000000000 NANOSECONDS)",
        labels,
      ),
    ).toBe(labels.timedOut);
  });

  it("maps the server timeout code to timed-out copy", () => {
    expect(ownerTranslationErrorCopy("TRANSLATION_TIMEOUT", labels)).toBe(labels.timedOut);
  });

  it("never shows raw TRANSLATION_FAILED internals", () => {
    expect(ownerTranslationErrorCopy("TRANSLATION_FAILED: HTTP 429", labels)).toBe(labels.failed);
    expect(ownerTranslationErrorCopy("TRANSLATION_FAILED", labels)).toBe(labels.failed);
  });

  it("uses failed copy when the message is empty", () => {
    expect(ownerTranslationErrorCopy(null, labels)).toBe(labels.failed);
    expect(ownerTranslationErrorCopy("", labels)).toBe(labels.failed);
  });
});
