import { describe, expect, it } from "vitest";
import { acceptContentResponsibilityIso } from "./acceptContentResponsibilityIso";

describe("acceptContentResponsibilityIso", () => {
  it("returns null when not accepted", () => {
    expect(acceptContentResponsibilityIso(false, () => "2026-12-09T12:00:00.000Z")).toBeNull();
  });

  it("returns ISO from now only when accepted", () => {
    expect(acceptContentResponsibilityIso(true, () => "2026-12-09T12:00:00.000Z")).toBe(
      "2026-12-09T12:00:00.000Z",
    );
  });
});
