import { describe, expect, it } from "vitest";
import { placePickerPopover, pickerPortalRoot, usesPickerSheet } from "./pickerPlacement";

describe("usesPickerSheet", () => {
  it("uses a bottom sheet on phone-sized viewports", () => {
    expect(usesPickerSheet(390)).toBe(true);
    expect(usesPickerSheet(639)).toBe(true);
    expect(usesPickerSheet(640)).toBe(false);
    expect(usesPickerSheet(1280)).toBe(false);
  });
});

describe("placePickerPopover", () => {
  it("aligns to the trigger and stays in the viewport", () => {
    expect(
      placePickerPopover(
        { top: 80, bottom: 120, left: 200, right: 280 },
        { width: 184, height: 228 },
        { width: 390, height: 800 },
      ),
    ).toEqual({ top: 128, left: 96 });
  });

  it("opens upward when there is no room below", () => {
    expect(
      placePickerPopover(
        { top: 700, bottom: 740, left: 20, right: 100 },
        { width: 184, height: 228 },
        { width: 800, height: 760 },
      ),
    ).toEqual({ top: 464, left: 8 });
  });
});

describe("pickerPortalRoot", () => {
  it("renders inside an enclosing dialog so the picker stays in the top layer", () => {
    const dialog = { id: "dialog" };
    const trigger = { closest: (selector: string) => (selector === "dialog" ? dialog : null) };
    const body = { id: "body" };
    expect(pickerPortalRoot(trigger, body)).toBe(dialog);
  });

  it("falls back to the document body outside a dialog", () => {
    const trigger = { closest: () => null };
    const body = { id: "body" };
    expect(pickerPortalRoot(trigger, body)).toBe(body);
  });
});
