import { describe, expect, it } from "vitest";
import { formatPatronDisplayName } from "./patronDisplay";

describe("formatPatronDisplayName", () => {
  it("joins given and family name when both exist", () => {
    expect(formatPatronDisplayName("Olena", "Koval")).toBe("Olena Koval");
  });

  it("uses given name alone when family name is missing", () => {
    expect(formatPatronDisplayName("Olena", "")).toBe("Olena");
    expect(formatPatronDisplayName("Olena", "  ")).toBe("Olena");
    expect(formatPatronDisplayName("Olena")).toBe("Olena");
  });
});
