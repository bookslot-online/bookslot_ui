import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function cssRule(css: string, selector: string): string {
  const start = css.indexOf(selector);
  expect(start, selector).toBeGreaterThan(-1);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
}

describe("TimeField click target", () => {
  it("does not cover the typed HH:MM segments with the native picker overlay", () => {
    const css = readFileSync(join(root, "app/globals.css"), "utf8");
    const rule = cssRule(css, ".time-field::-webkit-calendar-picker-indicator");
    const coversField = /inset\s*:\s*0/.test(rule);
    const ignoresClicks = /pointer-events\s*:\s*none/.test(rule) || /display\s*:\s*none/.test(rule);
    expect(coversField && !ignoresClicks).toBe(false);
    expect(ignoresClicks).toBe(true);
  });

  it("styles a custom themed time popover instead of the native clock UI", () => {
    const css = readFileSync(join(root, "app/globals.css"), "utf8");
    expect(css).toContain(".picker-overlay");
    expect(css).toContain(".picker-sheet");
    expect(css).toContain(".time-picker-wheel");
    const source = readFileSync(join(root, "components/ui/TimeField.tsx"), "utf8");
    expect(source).not.toMatch(/type=["']time["']/);
    expect(source).toContain("PickerOverlay");
  });
});
