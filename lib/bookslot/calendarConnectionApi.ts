import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type CalendarConnectionDto = {
  workspaceId: string;
  caldavConfigured: boolean;
  caldavUsername: string;
  caldavServerUrl: string;
  caldavTokenVersion: number;
  googleStatus: "disconnected" | "connected" | "error";
  googleEmail: string | null;
  googleCalendarId: string | null;
  googleLastError: string | null;
};

export type CaldavTokenResponseDto = {
  serverUrl: string;
  username: string;
  password: string;
  tokenVersion: number;
};

export function googleBannerFromQuery(search: string): "connected" | "error" | null {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const value = params.get("google");
  if (value === "connected" || value === "error") return value;
  return null;
}

export function calendarIntegrationConnected(
  connection: CalendarConnectionDto | null | undefined,
): boolean {
  if (!connection) return false;
  return connection.googleStatus === "connected" || connection.caldavConfigured;
}

export function googleCalendarAccountLabel(
  template: string,
  email: string | null | undefined,
): string | null {
  const trimmed = email?.trim();
  if (!trimmed) return null;
  return template.replace("{email}", trimmed);
}

export async function fetchCalendarConnection(workspaceId: string): Promise<CalendarConnectionDto> {
  const params = new URLSearchParams({ workspaceId });
  return fetchJSON<CalendarConnectionDto>(
    `${API_BASE}/api/v1/bookslot/admin/calendar/connection?${params.toString()}`,
  );
}

export async function issueCaldavToken(workspaceId: string): Promise<CaldavTokenResponseDto> {
  return fetchJSON<CaldavTokenResponseDto>(`${API_BASE}/api/v1/bookslot/admin/calendar/caldav/token`, {
    method: "POST",
    body: JSON.stringify({ workspaceId }),
  });
}

export async function syncCalendarConnection(workspaceId: string): Promise<CalendarConnectionDto> {
  return fetchJSON<CalendarConnectionDto>(`${API_BASE}/api/v1/bookslot/admin/calendar/sync`, {
    method: "POST",
    body: JSON.stringify({ workspaceId }),
  });
}

export async function startGoogleCalendar(workspaceId: string): Promise<void> {
  const { authorizationUrl } = await fetchJSON<{ authorizationUrl: string }>(
    `${API_BASE}/api/v1/bookslot/admin/calendar/google/start`,
    {
      method: "POST",
      body: JSON.stringify({ workspaceId }),
    },
  );
  const view = globalThis as typeof globalThis & {
    window?: { location: { assign: (href: string) => void } };
  };
  view.window?.location.assign(authorizationUrl);
}

export async function disconnectGoogleCalendar(workspaceId: string): Promise<void> {
  await fetchJSON(`${API_BASE}/api/v1/bookslot/admin/calendar/google/disconnect`, {
    method: "POST",
    body: JSON.stringify({ workspaceId }),
  });
}

export async function disconnectCaldav(workspaceId: string): Promise<CalendarConnectionDto> {
  return fetchJSON<CalendarConnectionDto>(`${API_BASE}/api/v1/bookslot/admin/calendar/caldav/disconnect`, {
    method: "POST",
    body: JSON.stringify({ workspaceId }),
  });
}
