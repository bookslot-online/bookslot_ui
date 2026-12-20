import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "../..");

const NO_NEXT_LINK = [
  "app/admin/platform/sites/page.tsx",
  "app/admin/platform/sites/new/page.tsx",
  "app/admin/clients/page.tsx",
  "app/admin/clients/[id]/page.tsx",
  "app/admin/account/page.tsx",
  "components/admin/BillingBanner.tsx",
  "components/admin/BillingPageClient.tsx",
  "components/admin/PushEnableStrip.tsx",
  "components/onboarding/StepPublish.tsx",
];

describe("admin in-app routes do not use next/link", () => {
  it.each(NO_NEXT_LINK)("%s does not import next/link", (rel) => {
    const src = readFileSync(resolve(ROOT, rel), "utf8");
    expect(src).not.toMatch(/from ["']next\/link["']/);
  });
});

describe("admin cross-page navigation uses the document", () => {
  it("sites new page does not call router.replace", () => {
    const src = readFileSync(resolve(ROOT, "app/admin/platform/sites/new/page.tsx"), "utf8");
    expect(src).not.toMatch(/router\.replace/);
    expect(src).toMatch(/navigateDocument/);
  });

  it("support back uses navigateDocument", () => {
    const src = readFileSync(resolve(ROOT, "components/admin/AdminShell.tsx"), "utf8");
    expect(src).toMatch(/navigateDocument\("\/admin\/platform\/sites"/);
    expect(src).toMatch(/pathname,/);
  });

  it("calendar filter does not use router.replace", () => {
    const src = readFileSync(resolve(ROOT, "components/admin/AdminCalendar.tsx"), "utf8");
    expect(src).not.toMatch(/router\.replace/);
    expect(src).toMatch(/history\.replaceState/);
  });

  it("ClientRedirect uses navigateDocument replace", () => {
    const src = readFileSync(resolve(ROOT, "components/navigation/ClientRedirect.tsx"), "utf8");
    expect(src).not.toMatch(/router\.replace/);
    expect(src).toMatch(/navigateDocument\(href, "replace"\)/);
  });
});

const NO_NEXT_LINK_CHROME = [
  "components/admin/AdminShell.tsx",
  "components/platform/PlatformShell.tsx",
  "components/platform/AccountMenu.tsx",
];

describe("admin chrome does not import next/link", () => {
  it.each(NO_NEXT_LINK_CHROME)("%s does not import next/link", (rel) => {
    const src = readFileSync(resolve(ROOT, rel), "utf8");
    expect(src).not.toMatch(/from ["']next\/link["']/);
  });
});
