import { describe, expect, it } from "vitest";
import { phoneSetupHelpSearchUrl } from "./phoneSetupHelp";

describe("phoneSetupHelpSearchUrl", () => {
  it("opens Google with an iPhone Safari install query", () => {
    const url = phoneSetupHelpSearchUrl({ platform: "ios", locale: "uk" });
    expect(url.startsWith("https://www.google.com/search?q=")).toBe(true);
    const q = decodeURIComponent(new URL(url).searchParams.get("q") ?? "");
    expect(q).toBe("як встановити веб-додаток на початковий екран iPhone Safari");
  });

  it("opens Google with an Android Chrome install query", () => {
    const q = decodeURIComponent(
      new URL(phoneSetupHelpSearchUrl({ platform: "android", locale: "uk" })).searchParams.get("q") ?? "",
    );
    expect(q).toBe("як встановити веб-додаток на головний екран Android Chrome");
  });

  it("uses English queries for en", () => {
    const q = decodeURIComponent(
      new URL(phoneSetupHelpSearchUrl({ platform: "ios", locale: "en" })).searchParams.get("q") ?? "",
    );
    expect(q).toBe("how to add a web app to the Home Screen iPhone Safari");
  });
});
