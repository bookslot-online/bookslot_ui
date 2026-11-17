import { describe, expect, it } from "vitest";
import { demoSalonAbsoluteUrl } from "./demoSalonUrl";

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
