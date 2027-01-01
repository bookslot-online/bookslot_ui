import { describe, expect, it } from "vitest";
import { sseBlockRequestsCalendarRefresh, splitSseBlocks } from "./calendarLive";

describe("calendarLive sse", () => {
  it("splits complete SSE blocks and keeps a partial tail", () => {
    const split = splitSseBlocks(": ping\n\nevent: calendar\ndata: ok\n\npartial");
    expect(split.blocks).toEqual([": ping", "event: calendar\ndata: ok"]);
    expect(split.rest).toBe("partial");
  });

  it("refreshes only on calendar events", () => {
    expect(sseBlockRequestsCalendarRefresh(": ping")).toBe(false);
    expect(sseBlockRequestsCalendarRefresh("event: calendar\ndata: ok")).toBe(true);
    expect(sseBlockRequestsCalendarRefresh("data: ok")).toBe(false);
  });
});
