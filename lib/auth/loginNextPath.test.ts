import { describe, expect, it } from "vitest";
import { loginNextPath } from "./loginNextPath";

describe("loginNextPath", () => {
  it("keeps calendar deep-link query on the login next path", () => {
    expect(
      loginNextPath("/admin/calendar", "?event=res-1&at=2026-12-06T10:00:00.000Z&filter=pending"),
    ).toBe("/admin/calendar?event=res-1&at=2026-12-06T10:00:00.000Z&filter=pending");
  });

  it("decodes already-encoded search so next= is not double-encoded", () => {
    expect(
      loginNextPath("/admin/calendar", "?event=missing&at=2026-12-06T10%3A00%3A00.000Z&filter=pending"),
    ).toBe("/admin/calendar?event=missing&at=2026-12-06T10:00:00.000Z&filter=pending");
  });

  it("returns the pathname when search is empty", () => {
    expect(loginNextPath("/admin/calendar", "")).toBe("/admin/calendar");
    expect(loginNextPath("/admin/calendar", "?")).toBe("/admin/calendar");
  });
});
