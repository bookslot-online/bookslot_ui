import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

describe("platform and salon footers", () => {
  it("platform landing names Denys Panasiuk and links /privacy", () => {
    const src = readFileSync(join(root, "components/platform/PlatformLanding.tsx"), "utf8");
    expect(src).toContain("Denys Panasiuk");
    expect(src).toContain("/privacy");
  });

  it("storefront footer does not use © 2026 Bookslot as copyright", () => {
    const src = readFileSync(join(root, "components/public/StorefrontView.tsx"), "utf8");
    expect(src).not.toMatch(/© \{COPYRIGHT_YEAR\} Bookslot/);
    expect(src).toContain("salonFooterCopy");
    expect(src).toContain("/report");
  });
});
