import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const files = [
  "../../app/admin/services/page.tsx",
  "../../app/admin/settings/site/page.tsx",
  "../../components/onboarding/StepBrand.tsx",
];

function nestedInLabel(src: string): boolean {
  const editor = src.indexOf("<RichTextEditor");
  if (editor < 0) return false;
  const before = src.slice(0, editor);
  const lastLabel = before.lastIndexOf("<label");
  const lastClose = before.lastIndexOf("</label>");
  return lastLabel > lastClose;
}

describe("RichTextEditor is not wrapped in a label", () => {
  it.each(files)("%s keeps contenteditable out of <label> so Safari can type without holding the mouse", (rel) => {
    const src = readFileSync(new URL(rel, import.meta.url), "utf8");
    expect(nestedInLabel(src), rel).toBe(false);
  });
});
