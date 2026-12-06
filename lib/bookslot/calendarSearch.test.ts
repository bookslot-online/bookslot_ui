import { describe, expect, it } from "vitest";
import {
  applyDeepLink,
  parseCalendarSearchParams,
  shouldApplyAnchorFromSearch,
} from "./calendarSearch";

function params(query: string): URLSearchParams {
  return new URLSearchParams(query);
}

describe("parseCalendarSearchParams", () => {
  it("defaults filter to pending when the query is empty", () => {
    expect(parseCalendarSearchParams(params(""))).toEqual({
      filter: "pending",
      eventId: null,
      at: null,
    });
  });

  it("reads filter, event, and ISO at from the query", () => {
    const parsed = parseCalendarSearchParams(
      params("filter=confirmed&event=res-1&at=2026-12-06T10:00:00.000Z"),
    );
    expect(parsed.filter).toBe("confirmed");
    expect(parsed.eventId).toBe("res-1");
    expect(parsed.at?.toISOString()).toBe("2026-12-06T10:00:00.000Z");
  });

  it("accepts every calendar filter token", () => {
    for (const filter of ["pending", "all", "confirmed", "cancelled", "no_show", "blocked"] as const) {
      expect(parseCalendarSearchParams(params(`filter=${filter}`)).filter).toBe(filter);
    }
  });

  it("falls back to pending for unknown or empty filter values", () => {
    expect(parseCalendarSearchParams(params("filter=PENDING")).filter).toBe("pending");
    expect(parseCalendarSearchParams(params("filter=")).filter).toBe("pending");
    expect(parseCalendarSearchParams(params("filter=no-show")).filter).toBe("pending");
  });

  it("ignores blank event and invalid at without throwing", () => {
    const parsed = parseCalendarSearchParams(params("event=&at=not-a-date"));
    expect(parsed.eventId).toBeNull();
    expect(parsed.at).toBeNull();
  });
});

describe("applyDeepLink", () => {
  it("shifts the visible range to the at day even when the event is missing", () => {
    const parsed = parseCalendarSearchParams(params("event=missing&at=2026-12-06T09:30:00.000Z"));
    const result = applyDeepLink(parsed, []);
    expect(result.anchor?.toISOString()).toBe("2026-12-06T09:30:00.000Z");
    expect(result.selectedId).toBeNull();
    expect(result.openDialog).toBe(false);
  });

  it("selects the reservation and opens the dialog when the id is in range", () => {
    const parsed = parseCalendarSearchParams(params("event=res-9&filter=pending"));
    const result = applyDeepLink(parsed, [{ id: "res-8" }, { id: "res-9" }]);
    expect(result.anchor).toBeNull();
    expect(result.selectedId).toBe("res-9");
    expect(result.openDialog).toBe(true);
  });

  it("does not open the dialog when event is absent", () => {
    const parsed = parseCalendarSearchParams(params("filter=all"));
    const result = applyDeepLink(parsed, [{ id: "res-1" }]);
    expect(result.selectedId).toBeNull();
    expect(result.openDialog).toBe(false);
  });
});

describe("shouldApplyAnchorFromSearch", () => {
  const at = "2026-12-06T10:00:00.000Z";
  const event = "res-1";

  it("does not re-apply when only the filter chip would change", () => {
    expect(shouldApplyAnchorFromSearch(at, at, event, event)).toBe(false);
  });

  it("applies when the at query string changes", () => {
    expect(shouldApplyAnchorFromSearch(at, "2026-12-13T10:00:00.000Z", event, event)).toBe(true);
  });

  it("applies when the event query string changes", () => {
    expect(shouldApplyAnchorFromSearch(at, at, event, "res-2")).toBe(true);
  });

  it("does not apply when at and event stay absent", () => {
    expect(shouldApplyAnchorFromSearch(null, null, null, null)).toBe(false);
  });
});
