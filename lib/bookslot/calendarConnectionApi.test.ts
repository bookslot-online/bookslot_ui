import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));
vi.mock("@/lib/api", () => ({ fetchJSON }));

import {
  calendarIntegrationConnected,
  disconnectCaldav,
  disconnectGoogleCalendar,
  fetchCalendarConnection,
  googleBannerFromQuery,
  googleCalendarAccountLabel,
  issueCaldavToken,
  startGoogleCalendar,
  syncCalendarConnection,
} from "./calendarConnectionApi";

const connection = {
  workspaceId: "ws",
  caldavConfigured: true,
  caldavUsername: "salon",
  caldavServerUrl: "https://api.example/caldav/ws/calendar/",
  caldavTokenVersion: 2,
  googleStatus: "connected" as const,
  googleEmail: "owner@example.com",
  googleCalendarId: "primary",
  googleLastError: null,
};

describe("googleBannerFromQuery", () => {
  it("reads google query", () => {
    expect(googleBannerFromQuery("?google=connected")).toBe("connected");
    expect(googleBannerFromQuery("?google=error")).toBe("error");
    expect(googleBannerFromQuery("")).toBe(null);
  });
});

describe("fetchCalendarConnection", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue(connection);
  });

  it("calls admin calendar connection with workspaceId", async () => {
    await fetchCalendarConnection("ws");
    const url = String(fetchJSON.mock.calls[0][0]);
    expect(url).toContain("/api/v1/bookslot/admin/calendar/connection");
    expect(url).toContain("workspaceId=ws");
  });
});

describe("issueCaldavToken", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({
      serverUrl: "https://api.example/caldav/ws/calendar/",
      username: "salon",
      password: "once-secret",
      tokenVersion: 3,
    });
  });

  it("posts workspaceId to caldav token", async () => {
    const dto = await issueCaldavToken("ws");
    expect(dto.password).toBe("once-secret");
    expect(String(fetchJSON.mock.calls[0][0])).toContain("/api/v1/bookslot/admin/calendar/caldav/token");
    expect(fetchJSON.mock.calls[0][1]).toEqual({
      method: "POST",
      body: JSON.stringify({ workspaceId: "ws" }),
    });
  });
});

describe("startGoogleCalendar", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({ authorizationUrl: "https://accounts.google.com/auth" });
  });

  it("posts workspaceId then assigns window.location", async () => {
    const assign = vi.fn();
    vi.stubGlobal("window", { location: { assign } });

    await startGoogleCalendar("ws");

    expect(String(fetchJSON.mock.calls[0][0])).toContain("/api/v1/bookslot/admin/calendar/google/start");
    expect(fetchJSON.mock.calls[0][1]).toEqual({
      method: "POST",
      body: JSON.stringify({ workspaceId: "ws" }),
    });
    expect(assign).toHaveBeenCalledWith("https://accounts.google.com/auth");
  });
});

describe("googleCalendarAccountLabel", () => {
  it("fills the connected template with a trimmed email", () => {
    expect(googleCalendarAccountLabel("Connected as {email}", "  owner@gmail.com ")).toBe(
      "Connected as owner@gmail.com",
    );
  });

  it("is null when the calendar has no Google email yet", () => {
    expect(googleCalendarAccountLabel("Connected as {email}", null)).toBeNull();
    expect(googleCalendarAccountLabel("Connected as {email}", "   ")).toBeNull();
  });
});

describe("calendarIntegrationConnected", () => {
  it("is true when Google is connected or CalDAV is configured", () => {
    expect(calendarIntegrationConnected(connection)).toBe(true);
    expect(calendarIntegrationConnected({ ...connection, googleStatus: "disconnected", caldavConfigured: true })).toBe(
      true,
    );
    expect(calendarIntegrationConnected({ ...connection, googleStatus: "connected", caldavConfigured: false })).toBe(
      true,
    );
    expect(calendarIntegrationConnected({ ...connection, googleStatus: "disconnected", caldavConfigured: false })).toBe(
      false,
    );
    expect(calendarIntegrationConnected(null)).toBe(false);
  });
});

describe("syncCalendarConnection", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue(connection);
  });

  it("posts workspaceId to calendar sync", async () => {
    const dto = await syncCalendarConnection("ws");
    expect(dto.googleStatus).toBe("connected");
    expect(String(fetchJSON.mock.calls[0][0])).toContain("/api/v1/bookslot/admin/calendar/sync");
    expect(fetchJSON.mock.calls[0][1]).toEqual({
      method: "POST",
      body: JSON.stringify({ workspaceId: "ws" }),
    });
  });
});

describe("disconnectCaldav", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({ ...connection, caldavConfigured: false });
  });

  it("posts workspaceId to caldav disconnect", async () => {
    await disconnectCaldav("ws");
    expect(String(fetchJSON.mock.calls[0][0])).toContain("/api/v1/bookslot/admin/calendar/caldav/disconnect");
    expect(fetchJSON.mock.calls[0][1]).toEqual({
      method: "POST",
      body: JSON.stringify({ workspaceId: "ws" }),
    });
  });
});

describe("disconnectGoogleCalendar", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue(undefined);
  });

  it("posts workspaceId to google disconnect", async () => {
    await disconnectGoogleCalendar("ws");
    expect(String(fetchJSON.mock.calls[0][0])).toContain("/api/v1/bookslot/admin/calendar/google/disconnect");
    expect(fetchJSON.mock.calls[0][1]).toEqual({
      method: "POST",
      body: JSON.stringify({ workspaceId: "ws" }),
    });
  });
});
