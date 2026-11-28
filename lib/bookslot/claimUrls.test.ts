import { describe, expect, it } from "vitest";
import { apexClaimUrl } from "./claimUrls";

describe("apexClaimUrl", () => {
  it("builds an absolute apex claim URL from a salon origin", () => {
    expect(apexClaimUrl("https://marianails.bookslot.online", "tok/a")).toBe(
      "https://bookslot.online/claim/tok%2Fa",
    );
    expect(apexClaimUrl("http://marianails.localhost:3000", "abc")).toBe("http://localhost:3000/claim/abc");
  });
});
