import { describe, expect, it } from "vitest";
import { bookingSiteUrl } from "./bookingSiteUrl";

describe("bookingSiteUrl", () => {
  it("builds the public studio host", () => {
    expect(bookingSiteUrl("katka-nails-cz")).toBe("https://katka-nails-cz.bookslot.online");
  });
});
