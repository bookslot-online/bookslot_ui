import { describe, expect, it } from "vitest";
import { publishedAdminUrl, publishedPlatformAdminUrl, publishedStorefrontUrl } from "./onboardingPublishUrl";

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

describe("publishedAdminUrl", () => {
  it("opens the tenant admin calendar after publish", () => {
    expect(publishedAdminUrl("maria-nails", "localhost", "3000")).toBe(
      "http://maria-nails.localhost:3000/admin/calendar",
    );
    expect(publishedAdminUrl("maria-nails", "bookslot.online")).toBe(
      "https://maria-nails.bookslot.online/admin/calendar",
    );
  });
});

describe("publishedPlatformAdminUrl", () => {
  it("opens calendar on the current platform origin", () => {
    expect(publishedPlatformAdminUrl("http://localhost:3000")).toBe(
      "http://localhost:3000/admin/calendar",
    );
  });
});
