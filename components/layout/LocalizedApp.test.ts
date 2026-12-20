import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

describe("LocalizedApp SSR locale", () => {
  it("passes readRequestAppLocale into Providers before children render", () => {
    const src = readFileSync(join(root, "components/layout/LocalizedApp.tsx"), "utf8");
    expect(src).toMatch(/export async function LocalizedApp/);
    expect(src).toMatch(/const initialLocale = await readRequestAppLocale\(\)/);
    expect(src).toMatch(/<Providers initialLocale=\{initialLocale\}>/);
    expect(src).toMatch(/\{children\}/);
    expect(src).not.toMatch(/useLayoutEffect/);
    expect(src).not.toMatch(/ApplyDetectedLocale/);
  });

  it("does not mutate locale from a layout-effect sibling", () => {
    const applyPath = join(root, "components/layout/ApplyDetectedLocale.tsx");
    let exists = true;
    try {
      readFileSync(applyPath);
    } catch {
      exists = false;
    }
    expect(exists).toBe(false);
  });

  it("keeps LocaleProvider initial state on the server prop (no cookie read in render)", () => {
    const src = readFileSync(join(root, "components/providers/LocaleProvider.tsx"), "utf8");
    expect(src).toMatch(/useState<AppLocale>\(initialLocale\)/);
    expect(src).not.toMatch(/readLocaleCookie/);
    expect(src).not.toMatch(/useLayoutEffect/);
  });
});
