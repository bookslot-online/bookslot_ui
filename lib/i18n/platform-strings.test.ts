import { describe, expect, it } from "vitest";
import { platformStrings } from "./platform-strings";

describe("platformStrings", () => {
  it("uk hero is SaaS not a single salon", () => {
    const c = platformStrings("uk");
    expect(c.heroCta.toLowerCase()).toMatch(/сайт|створ/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
    expect(c.priceBody.toLowerCase()).toMatch(/mvp|без оплат|безкоштов/);
  });
  it("en CTA creates a site", () => {
    const c = platformStrings("en");
    expect(c.heroCta.toLowerCase()).toMatch(/create|site|website/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
  });
  it("falls back to uk then en, never cs", () => {
    const missing = platformStrings("missing" as never);
    expect(missing).toEqual(platformStrings("uk"));
    expect(missing.heroCta).not.toBe(platformStrings("cs").heroCta);
  });
});
