import { describe, expect, it } from "vitest";
import { publishedStorefrontUrl } from "./onboardingPublishUrl";

describe("publishedStorefrontUrl", () => {
  it("uses hostLabel.localhost with port on local hosts", () => {
    expect(publishedStorefrontUrl("maria-nails", "localhost", "3000")).toBe(
      "http://maria-nails.localhost:3000",
    );
    expect(publishedStorefrontUrl("maria-nails", "127.0.0.1")).toBe(
      "http://maria-nails.localhost:3000",
    );
    expect(publishedStorefrontUrl("maria-nails", "localhost", "")).toBe(
      "http://maria-nails.localhost:3000",
    );
  });

  it("uses bookslot.online on public hosts", () => {
    expect(publishedStorefrontUrl("maria-nails", "bookslot.online")).toBe(
      "https://maria-nails.bookslot.online",
    );
  });
});
