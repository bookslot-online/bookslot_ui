import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

describe("platform landing locale follows client language switch", () => {
  it("reads copy from useAppLocale instead of frozen server props", () => {
    const landing = readFileSync(join(root, "components/platform/PlatformLanding.tsx"), "utf8");
    expect(landing).toContain("useAppLocale");
    expect(landing).toMatch(/const \{ locale \} = useAppLocale\(\)/);
    expect(landing).toMatch(/platformStrings\(locale\)/);
    expect(landing).not.toMatch(/copy:\s*PlatformCopy/);
    expect(landing).not.toMatch(/locale:\s*AppLocale/);
    expect(landing).not.toContain("locale={locale}");
  });

  it("does not bake platformStrings into the home page RSC payload", () => {
    const page = readFileSync(join(root, "app/(platform)/page.tsx"), "utf8");
    expect(page).not.toContain("platformStrings");
    expect(page).not.toMatch(/copy=\{copy\}/);
    expect(page).not.toMatch(/locale=\{locale\}/);
    expect(page).toMatch(/<PlatformLanding demoUrl=\{demoUrl\} \/>/);
  });
});
