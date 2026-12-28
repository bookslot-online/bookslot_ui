import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function read(path: string) {
  return readFileSync(join(root, path), "utf8");
}

describe("shared date and time pickers", () => {
  it("uses the same overlay for date, time, and date-time fields", () => {
    expect(read("components/ui/PickerOverlay.tsx")).toContain("usesPickerSheet");
    expect(read("components/ui/PickerOverlay.tsx")).toContain("pickerPortalRoot");
    expect(read("components/ui/DateField.tsx")).toContain("PickerOverlay");
    expect(read("components/ui/TimeField.tsx")).toContain("PickerOverlay");
    expect(read("components/ui/DateTimeField.tsx")).toContain("DateField");
    expect(read("components/ui/DateTimeField.tsx")).toContain("TimeField");
  });

  it("lets calendar events pick date and hours without typing HH:MM", () => {
    const source = read("components/admin/BusyBlockDialog.tsx");
    expect(source).toContain("DateField");
    expect(source).toContain("TimeField");
    expect(source).not.toMatch(/maskClock/);
    expect(source).not.toMatch(/placeholder="10:00"/);
  });

  it("uses DateField for custom statistics periods instead of native type=date", () => {
    const source = read("components/admin/statistics/StatisticsFilterBar.tsx");
    expect(source).toContain("DateField");
    expect(source).not.toMatch(/type=["']date["']/);
  });
});
