import { describe, expect, it } from "vitest";
import { demoSalonAbsoluteUrl, hostStorefrontAbsoluteUrl } from "./demoSalonUrl";

describe("demoSalonAbsoluteUrl", () => {
  it("uses subdomain localhost in development", () => {
    expect(demoSalonAbsoluteUrl("development", "http://localhost:3000")).toBe(
      "http://oksananails.localhost:3000",
    );
  });
  it("uses bookslot.online in production", () => {
    expect(demoSalonAbsoluteUrl("production", "https://bookslot.online")).toBe(
      "https://oksananails.bookslot.online",
    );
  });
  it("uses the production demo when the apex host is bookslot.online", () => {
    expect(demoSalonAbsoluteUrl("development", "https://www.bookslot.online")).toBe(
      "https://oksananails.bookslot.online",
    );
  });
});

describe("hostStorefrontAbsoluteUrl", () => {
  it("returns null when hostLabel is missing", () => {
    expect(hostStorefrontAbsoluteUrl("", "http://localhost:3000", "development")).toBeNull();
    expect(hostStorefrontAbsoluteUrl(null, "http://localhost:3000", "development")).toBeNull();
    expect(hostStorefrontAbsoluteUrl("  ", "http://localhost:3000", "development")).toBeNull();
  });

  it("builds a localhost subdomain from window origin in development", () => {
    expect(hostStorefrontAbsoluteUrl("maria-nails", "http://localhost:3000", "development")).toBe(
      "http://maria-nails.localhost:3000",
    );
    expect(hostStorefrontAbsoluteUrl("maria-nails", "http://127.0.0.1:3000", "development")).toBe(
      "http://maria-nails.localhost:3000",
    );
    expect(hostStorefrontAbsoluteUrl("maria-nails", "http://oksananails.localhost:3001", "development")).toBe(
      "http://maria-nails.localhost:3001",
    );
  });

  it("uses the production host when env is production or origin is bookslot.online", () => {
    expect(hostStorefrontAbsoluteUrl("maria-nails", "https://bookslot.online", "development")).toBe(
      "https://maria-nails.bookslot.online",
    );
    expect(hostStorefrontAbsoluteUrl("maria-nails", "http://localhost:3000", "production")).toBe(
      "https://maria-nails.bookslot.online",
    );
    expect(hostStorefrontAbsoluteUrl("maria-nails", "https://www.bookslot.online", "development")).toBe(
      "https://maria-nails.bookslot.online",
    );
  });
});
