import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

describe("platform and salon footers", () => {
  it("platform landing copyright is Bookslot and links /privacy", () => {
    const src = readFileSync(join(root, "components/platform/PlatformLanding.tsx"), "utf8");
    expect(src).toContain("© {COPYRIGHT_YEAR} Bookslot");
    expect(src).not.toContain("Denys Panasiuk");
    expect(src).toContain("/privacy");
  });

  it("legal pages keep Denys Panasiuk as imprint", () => {
    const shell = readFileSync(join(root, "components/legal/LegalShell.tsx"), "utf8");
    const legal = readFileSync(join(root, "lib/i18n/legal-strings.ts"), "utf8");
    expect(shell).toContain("imprintName");
    expect(legal).toContain('const IMPRINT_NAME = "Denys Panasiuk · Bookslot · support@bookslot.online"');
  });

  it("styles the back-home control as an app primary button", () => {
    const shell = readFileSync(join(root, "components/legal/LegalShell.tsx"), "utf8");
    expect(shell).toMatch(/href="\/"[\s\S]*className="btn-primary focus-ring min-h-11"/);
    expect(shell).toContain("ArrowLeft");
    expect(shell).not.toMatch(/text-muted-foreground underline-offset-4 hover:underline/);
  });

  it("storefront footer does not use © 2026 Bookslot as copyright", () => {
    const src = readFileSync(join(root, "components/public/StorefrontView.tsx"), "utf8");
    expect(src).not.toMatch(/© \{COPYRIGHT_YEAR\} Bookslot/);
    expect(src).toContain("salonFooterCopy");
    expect(src).toContain("/report");
  });
});
