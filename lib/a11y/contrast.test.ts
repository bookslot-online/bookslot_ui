import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { legalStrings } from "@/lib/i18n/legal-strings";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { uiStrings } from "@/lib/i18n/ui-strings";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";

const root = join(__dirname, "../..");

function hexToRgb(hex: string): [number, number, number] {
  const n = hex.replace("#", "").trim();
  expect(n).toMatch(/^[0-9a-fA-F]{6}$/);
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

function cssBlock(css: string, opener: string): string {
  const idx = css.indexOf(opener);
  expect(idx).toBeGreaterThan(-1);
  const start = css.indexOf("{", idx);
  const end = css.indexOf("}", start);
  return css.slice(start + 1, end);
}

function cssVar(block: string, name: string): string {
  const m = block.match(new RegExp(`${name}:\\s*([^;]+);`));
  expect(m, `${name} in CSS block`).toBeTruthy();
  return m![1].trim();
}

describe("muted text contrast", () => {
  it("uses solid hex muted-foreground tokens with AA contrast on background", () => {
    const css = readFileSync(join(root, "app/globals.css"), "utf8");
    expect(css).not.toMatch(/--muted-foreground:\s*color-mix\([^)]*62%/);
    expect(css).not.toMatch(/--muted-foreground:\s*color-mix\([^)]*68%/);

    const light = cssBlock(css, ":root,\n.light");
    const dark = cssBlock(css, "\n.dark {");
    const lightFg = cssVar(light, "--muted-foreground");
    const lightBg = cssVar(light, "--background");
    const darkFg = cssVar(dark, "--muted-foreground");
    const darkBg = cssVar(dark, "--background");

    expect(lightBg.toLowerCase()).toBe("#f7f3ef");
    expect(darkBg.toLowerCase()).toBe("#12100e");
    expect(lightFg).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(darkFg).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(contrastRatio(lightFg, lightBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkFg, darkBg)).toBeGreaterThanOrEqual(4.5);
  });

  it("documents the chosen pairs at ≥ 4.5:1", () => {
    expect(contrastRatio("#534840", "#f7f3ef")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#d5c8bc", "#12100e")).toBeGreaterThanOrEqual(4.5);
  });
});

describe("html lang and legal a11y leftovers", () => {
  it("sets document.documentElement.lang from locale in LocaleProvider", () => {
    const src = readFileSync(join(root, "components/providers/LocaleProvider.tsx"), "utf8");
    expect(src).toMatch(/document\.documentElement\.lang\s*=\s*locale/);
    expect(src).toMatch(/useEffect/);
  });

  it("does not read cookies or headers in the root layout (blocks /_not-found prerender)", () => {
    const src = readFileSync(join(root, "app/layout.tsx"), "utf8");
    expect(src).not.toMatch(/readRequestAppLocale/);
    expect(src).not.toMatch(/cookies\(|headers\(/);
    expect(src).toMatch(/<Suspense fallback=\{null\}>/);
    expect(src).toMatch(/<LocalizedApp>/);
    expect(src).not.toMatch(/RootLocaleSync/);
    expect(src).not.toMatch(/initialLocale="uk"/);
  });

  it("adds focus-ring on ConfirmDialog confirm", () => {
    const src = readFileSync(join(root, "components/admin/ConfirmDialog.tsx"), "utf8");
    expect(src).not.toMatch(/className=\{confirmClassName\}/);
    expect(src).toMatch(/\$\{confirmClassName\} focus-ring/);
  });

  it("does not depend on motion in the cookie banner", () => {
    const src = readFileSync(join(root, "components/legal/CookieBanner.tsx"), "utf8");
    expect(src).not.toMatch(/framer-motion|motion\./);
    expect(src).not.toMatch(/\banimate-/);
    expect(src).not.toMatch(/@keyframes/);
  });

  it("stacks cookie banner actions on mobile so long labels fit", () => {
    const src = readFileSync(join(root, "components/legal/CookieBanner.tsx"), "utf8");
    expect(src).toMatch(/flex flex-col[\s\S]*sm:flex-row/);
    expect(src).toMatch(/w-full[\s\S]*sm:w-auto/);
    expect(src).toMatch(/safe-area-inset-bottom/);
    expect(src).not.toMatch(/flex flex-wrap items-center gap-2/);
  });

  it("uses action verbs on legal-flow submits", () => {
    expect(onboardingStrings("en").registerSubmit).toBe("Create account");
    expect(uiStrings("en").bookConfirm).toBe("Book appointment");
    expect(bookslotTranslations("en").account.deleteAccount).toBe("Delete my account");
    expect(legalStrings("en").deleteRequestSubmit).toBe("Send request");
    expect(legalStrings("en").reportSubmit).toMatch(/Send /);
    expect(onboardingStrings("en").publish).toBe("Publish site");
  });
});
