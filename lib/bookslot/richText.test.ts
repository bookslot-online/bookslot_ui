import { describe, expect, it } from "vitest";
import { aboutToDisplayHtml, isAboutEmpty, purifyOwnerHtml, sanitizeAboutHtml } from "./richText";

describe("richText", () => {
  it("turns plain paragraphs into html", () => {
    expect(aboutToDisplayHtml("Hello\n\nNext")).toBe("<p>Hello</p><p>Next</p>");
  });

  it("keeps line breaks inside a paragraph", () => {
    expect(aboutToDisplayHtml("Hello\nthere")).toBe("<p>Hello<br>there</p>");
  });

  it("turns bullet lines into a list", () => {
    expect(aboutToDisplayHtml("Що входить\n• 60 хвилин\n• онлайн-галерея")).toBe(
      "<p>Що входить</p><ul><li>60 хвилин</li><li>онлайн-галерея</li></ul>",
    );
  });

  it("strips scripts and unsafe links", () => {
    const html = `<p>Hi</p><script>alert(1)</script><a href="javascript:alert(1)">x</a><a href="https://ok.example">ok</a>`;
    const clean = sanitizeAboutHtml(html);
    expect(clean).toContain("<p>Hi</p>");
    expect(clean).not.toContain("javascript");
    expect(clean).not.toContain("script");
    expect(clean).toContain('href="https://ok.example"');
  });

  it("purifyOwnerHtml keeps allowlisted tags and drops others", () => {
    const clean = purifyOwnerHtml(
      '<p>Hi <strong>x</strong></p><img src="https://ok.example/x"><iframe></iframe>',
    );
    expect(clean).toContain("<p>");
    expect(clean).toContain("<strong>x</strong>");
    expect(clean).not.toContain("<img");
    expect(clean).not.toContain("iframe");
  });

  it("treats empty editor markup as empty", () => {
    expect(isAboutEmpty("<p><br></p>")).toBe(true);
    expect(isAboutEmpty("  ")).toBe(true);
    expect(isAboutEmpty("<p>Hi</p>")).toBe(false);
  });
});
