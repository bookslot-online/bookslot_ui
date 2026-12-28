import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("StorefrontView hero hint", () => {
  it("does not hide the default text under the buttons on unclaimed new sites", () => {
    const src = readFileSync(join(__dirname, "StorefrontView.tsx"), "utf8");
    expect(src).not.toMatch(/flowHint:\s*["']{2}/);
    expect(src).not.toMatch(/unclaimed\s*\?\s*\{\s*\.\.\.copy,\s*flowHint/);
  });
});
