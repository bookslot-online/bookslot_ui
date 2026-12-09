import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("ci audit:prod script", () => {
  it("runs npm audit on production deps at high severity", () => {
    const pkg = JSON.parse(
      readFileSync(resolve(process.cwd(), "package.json"), "utf8"),
    ) as { scripts?: Record<string, string> };
    const script = pkg.scripts?.["audit:prod"] ?? "";
    expect(script).toContain("npm audit --omit=dev");
    expect(script).toContain("--audit-level=high");
  });
});
