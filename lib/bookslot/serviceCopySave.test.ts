import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("service editor translation save", () => {
  it("includes translation drafts when saving a service", () => {
    const src = readFileSync(new URL("../../app/admin/services/page.tsx", import.meta.url), "utf8");
    expect(src).toMatch(/onDraftChange=\{rememberCopyDraft\}/);
    const handleSave = src.slice(src.indexOf("async function handleSave"), src.indexOf("async function retryWithPolicy"));
    expect(handleSave).toMatch(/copyMapsRef\.current/);
    expect(handleSave).not.toMatch(/treatmentCopyPayload\(editing\)/);
  });
});
