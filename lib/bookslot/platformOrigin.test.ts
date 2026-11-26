import { describe, expect, it } from "vitest";
import { platformApexUrl, platformOperatorUrl, platformOriginFromHost } from "./platformOrigin";

describe("platformOriginFromHost", () => {
  it("maps salon localhost subdomains to the platform apex", () => {
    expect(platformOriginFromHost("velvetnails.localhost:3000", "http:")).toBe("http://localhost:3000");
  });

  it("maps salon production hosts to bookslot.online", () => {
    expect(platformOriginFromHost("velvetnails.bookslot.online", "https:")).toBe("https://bookslot.online");
  });
});

describe("platformApexUrl", () => {
  it("keeps local admin on the platform, not the salon host", () => {
    expect(platformApexUrl("http://localhost:3000")).toBe("http://localhost:3000");
    expect(platformApexUrl("http://velvetnails.localhost:3000")).toBe("http://localhost:3000");
  });

  it("points production chrome at bookslot.online", () => {
    expect(platformApexUrl("https://bookslot.online")).toBe("https://bookslot.online");
    expect(platformApexUrl("https://maria-nails.bookslot.online")).toBe("https://bookslot.online");
  });
});

describe("platformOperatorUrl", () => {
  it("sends salon auth and admin to the platform", () => {
    expect(platformOperatorUrl("velvetnails.localhost:3000", "http:", "/auth/login")).toBe(
      "http://localhost:3000/auth/login",
    );
    expect(platformOperatorUrl("velvetnails.localhost:3000", "http:", "/admin/calendar")).toBe(
      "http://localhost:3000/admin/calendar",
    );
  });

  it("leaves the platform host alone", () => {
    expect(platformOperatorUrl("localhost:3000", "http:", "/auth/login")).toBeNull();
    expect(platformOperatorUrl("bookslot.online", "https:", "/admin/calendar")).toBeNull();
  });
});
