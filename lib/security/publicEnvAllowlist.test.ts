import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PUBLIC_ENV_ALLOWLIST, isPublicEnvName } from "./publicEnvAllowlist";

describe("publicEnvAllowlist", () => {
  it("allows only browser-safe names", () => {
    expect(PUBLIC_ENV_ALLOWLIST).toEqual([
      "NEXT_PUBLIC_API_BASE_URL",
      "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
      "NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN",
      "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
    ]);
    expect(isPublicEnvName("NEXT_PUBLIC_API_BASE_URL")).toBe(true);
    expect(isPublicEnvName("NEXT_PUBLIC_DEV_WORKSPACE_ID")).toBe(false);
    expect(isPublicEnvName("STRIPE_SECRET_KEY")).toBe(false);
    expect(isPublicEnvName("JWT_SECRET")).toBe(false);
  });

  it("keeps .env.example NEXT_PUBLIC_ keys on the allowlist", () => {
    const example = readFileSync(resolve(process.cwd(), ".env.example"), "utf8");
    const names = [...example.matchAll(/^(NEXT_PUBLIC_[A-Z0-9_]+)=/gm)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(isPublicEnvName(name)).toBe(true);
    }
  });
});
