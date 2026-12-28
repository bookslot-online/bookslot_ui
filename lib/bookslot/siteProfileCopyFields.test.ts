import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("site profile copy fields", () => {
  it("puts city under salon name for the selected language", () => {
    const src = readFileSync(new URL("../../app/admin/settings/site/page.tsx", import.meta.url), "utf8");
    const profile = src.slice(
      src.indexOf('id="site-profile"'),
      src.indexOf("<OwnerCopyTranslationsEditor"),
    );
    const name = profile.indexOf("{t.admin.salonName}");
    const city = profile.indexOf("{t.admin.city}");
    const about = profile.indexOf("{t.admin.about}");
    expect(name).toBeGreaterThan(-1);
    expect(city).toBeGreaterThan(name);
    expect(about).toBeGreaterThan(city);
    expect(profile).toMatch(/value=\{city\}/);
    expect(profile).toMatch(/placeholder=\{t\.admin\.cityPlaceholder\}/);
  });
});

describe("site profile translation save", () => {
  it("includes translation drafts when saving the salon profile", () => {
    const src = readFileSync(new URL("../../app/admin/settings/site/page.tsx", import.meta.url), "utf8");
    expect(src).toMatch(/onDraftChange=\{rememberCopyDraft\}/);
    const saveProfile = src.slice(src.indexOf("async function saveProfile"), src.indexOf("async function save("));
    expect(saveProfile).toMatch(/copyMapsRef\.current/);
    expect(saveProfile).toMatch(/manualLocalesByField/);
    expect(saveProfile).not.toMatch(/siteCopyPatch\(\)/);
  });
});

describe("locale translate progress", () => {
  it("renders in-card progress while a language is translating", () => {
    const src = readFileSync(
      new URL("../../components/admin/OwnerCopyTranslationsEditor.tsx", import.meta.url),
      "utf8",
    );
    expect(src).toMatch(/locale-translate-progress/);
    expect(src).toMatch(/Loader2/);
    expect(src).toMatch(/translateLocaleWorking/);
    expect(src).toMatch(/aria-busy=\{translating\}/);
    expect(src).toMatch(/onDraftChange\?:/);
    expect(src).toMatch(/onDraftChange\?\.\(/);
  });
});
