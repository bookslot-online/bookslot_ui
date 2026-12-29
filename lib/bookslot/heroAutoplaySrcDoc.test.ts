import { describe, expect, it } from "vitest";
import { heroAutoplaySrcDoc } from "./heroAutoplaySrcDoc";

describe("heroAutoplaySrcDoc", () => {
  it("emits a muted autoplay video the HTML parser can start without a gesture", () => {
    const html = heroAutoplaySrcDoc({
      src: "/api/v1/bookslot/public/portfolio-files/ws/clip.mp4",
      objectFit: "contain",
      loop: true,
    });
    expect(html.startsWith("<video ")).toBe(true);
    expect(html).not.toContain("iframe");
    expect(html).not.toContain("<!DOCTYPE");
    expect(html).toContain("muted");
    expect(html).toMatch(/(?:^|\s)autoplay(?:\s|>)/);
    expect(html).toContain("playsinline");
    expect(html).toContain("webkit-playsinline");
    expect(html).toContain('src="/api/v1/bookslot/public/portfolio-files/ws/clip.mp4"');
    expect(html).toContain(" loop");
    expect(html).toContain("hero-autoplay-video");
    expect(html).not.toContain("style=");
  });

  it("omits autoplay for bloom stills that must not steal the lead clip slot", () => {
    const html = heroAutoplaySrcDoc({
      src: "/clip.mp4",
      autoplay: false,
    });
    expect(html).toContain("muted");
    expect(html).not.toMatch(/(?:^|\s)autoplay(?:\s|>)/);
  });

  it("escapes quotes in the media URL", () => {
    const html = heroAutoplaySrcDoc({ src: 'https://cdn.example/a"b.mp4' });
    expect(html).toContain("&quot;");
    expect(html).not.toContain('src="https://cdn.example/a"b.mp4"');
  });
});