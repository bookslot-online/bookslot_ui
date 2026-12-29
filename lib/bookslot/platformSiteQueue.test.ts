import { describe, expect, it } from "vitest";
import {
  canDeletePlatformSite,
  isClaimedTab,
  platformSitePrimaryAction,
  platformSiteStatus,
  platformSitesNavActive,
  shouldIssueClaimToken,
  visiblePlatformSites,
} from "./platformSiteQueue";

const draft = {
  claimStatus: "UNCLAIMED",
  token: null,
  tokenExpired: false,
  workspace: { published: false, id: "a", hostLabel: "maria" },
};
const waiting = {
  claimStatus: "UNCLAIMED",
  token: "live",
  tokenExpired: false,
  workspace: { published: true, id: "b", hostLabel: "maria" },
};
const expired = {
  claimStatus: "UNCLAIMED",
  token: "old",
  tokenExpired: true,
  workspace: { published: true, id: "c", hostLabel: "maria" },
};
const claimed = {
  claimStatus: "CLAIMED",
  token: null,
  tokenExpired: false,
  workspace: { published: true, id: "d", hostLabel: "maria" },
};

describe("platformSiteStatus", () => {
  it("maps claim + publish + token expiry", () => {
    expect(platformSiteStatus(draft)).toBe("draft");
    expect(platformSiteStatus(waiting)).toBe("waiting");
    expect(platformSiteStatus(expired)).toBe("expired");
    expect(platformSiteStatus(claimed)).toBe("claimed");
  });
});

describe("visiblePlatformSites", () => {
  it("hides claimed from queue and unclaimed from handed over", () => {
    const rows = [draft, waiting, expired, claimed];
    expect(visiblePlatformSites(rows, false).map((r) => r.workspace.id)).toEqual(["a", "b", "c"]);
    expect(visiblePlatformSites(rows, true).map((r) => r.workspace.id)).toEqual(["d"]);
  });
});

describe("platformSitePrimaryAction", () => {
  it("is finish / copy / renew / open", () => {
    expect(platformSitePrimaryAction("draft")).toBe("finish");
    expect(platformSitePrimaryAction("waiting")).toBe("copy");
    expect(platformSitePrimaryAction("expired")).toBe("renew");
    expect(platformSitePrimaryAction("claimed")).toBe("open");
  });
});

describe("canDeletePlatformSite", () => {
  it("is allowed only while the client has not claimed the site", () => {
    expect(canDeletePlatformSite("draft")).toBe(true);
    expect(canDeletePlatformSite("waiting")).toBe(true);
    expect(canDeletePlatformSite("expired")).toBe(true);
    expect(canDeletePlatformSite("claimed")).toBe(false);
  });
});

describe("shouldIssueClaimToken", () => {
  it("issues when missing or expired, not when live", () => {
    expect(shouldIssueClaimToken(draft)).toBe(true);
    expect(shouldIssueClaimToken(waiting)).toBe(false);
    expect(shouldIssueClaimToken(expired)).toBe(true);
  });
});

describe("isClaimedTab", () => {
  it("reads tab=claimed from query string or URLSearchParams", () => {
    expect(isClaimedTab("tab=claimed")).toBe(true);
    expect(isClaimedTab("?tab=claimed")).toBe(true);
    expect(isClaimedTab(new URLSearchParams("tab=claimed"))).toBe(true);
    expect(isClaimedTab("")).toBe(false);
    expect(isClaimedTab(null)).toBe(false);
  });
});

describe("platformSitesNavActive", () => {
  it("is active for every client-sites path, ignoring query", () => {
    expect(platformSitesNavActive("/admin/platform/sites", "/admin/platform/sites?tab=claimed")).toBe(true);
    expect(platformSitesNavActive("/admin/platform/sites/new", "")).toBe(true);
    expect(platformSitesNavActive("/admin/calendar", "")).toBe(false);
  });
});
