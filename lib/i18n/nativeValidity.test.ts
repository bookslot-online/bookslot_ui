import { describe, expect, it, vi } from "vitest";
import { applyLocalizedNativeValidity } from "./nativeValidity";

function fakeInput(validity: Partial<ValidityState>) {
  return {
    validity: {
      valueMissing: false,
      typeMismatch: false,
      ...validity,
    } as ValidityState,
    setCustomValidity: vi.fn(),
  };
}

describe("applyLocalizedNativeValidity", () => {
  it("replaces the browser valueMissing tooltip with app copy", () => {
    const el = fakeInput({ valueMissing: true });
    applyLocalizedNativeValidity(el, { fieldRequired: "Заповніть це поле" });
    expect(el.setCustomValidity).toHaveBeenCalledWith("Заповніть це поле");
  });

  it("clears custom validity when the field is no longer missing", () => {
    const el = fakeInput({ valueMissing: false });
    applyLocalizedNativeValidity(el, { fieldRequired: "Заповніть це поле" });
    expect(el.setCustomValidity).toHaveBeenCalledWith("");
  });
});
