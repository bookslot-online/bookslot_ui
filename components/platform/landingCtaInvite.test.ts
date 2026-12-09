import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

describe("landing Create a site invite animation", () => {
  it("defines a 2.8s invite pulse and disables it under reduced motion", () => {
    const css = readFileSync(join(root, "app/globals.css"), "utf8");
    expect(css).toContain("@keyframes btn-primary-invite-glow");
    expect(css).toMatch(
      /\.btn-primary--invite[\s\S]{0,400}animation:\s*btn-primary-invite-glow 4\.8s ease-in-out infinite/,
    );
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.btn-primary--invite[\s\S]{0,200}animation:\s*none/,
    );
  });

  it("applies btn-primary--invite to the three primary CTAs, not the footer text link", () => {
    const src = readFileSync(join(root, "components/platform/PlatformLanding.tsx"), "utf8");
    const invites = src.match(/btn-primary--invite/g) ?? [];
    expect(invites).toHaveLength(3);
    expect(src).toMatch(
      /<Link href="\/onboarding" className="btn-primary btn-primary--invite" style=\{\{ "--invite-delay": "0\.8s" \}/,
    );
    expect(src).toMatch(
      /<Link href="\/onboarding" className="btn-primary btn-primary--invite w-full sm:w-auto" style=\{\{ "--invite-delay": "0\.15s" \}/,
    );
    expect(src).toMatch(
      /<Link href="\/onboarding" className="btn-primary btn-primary--invite mt-8" style=\{\{ "--invite-delay": "1\.6s" \}/,
    );
    expect(src).toMatch(/<Link href="\/onboarding">\{copy\.navCta\}<\/Link>/);
  });
});
