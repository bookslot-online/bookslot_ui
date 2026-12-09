import { describe, expect, it } from "vitest";
import { afterDeleteAccountFailure } from "./deleteAccountDialogState";

describe("deleteAccountDialogState", () => {
  it("closes the confirm dialog so the page-level error is visible", () => {
    expect(afterDeleteAccountFailure("Could not start account deletion.")).toEqual({
      confirmOpen: false,
      pending: false,
      deleteError: "Could not start account deletion.",
    });
  });
});
