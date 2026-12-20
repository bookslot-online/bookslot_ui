import { describe, expect, it } from "vitest";
import {
  calendarEventGuestLine,
  calendarEventMetaLine,
  calendarEventMonthDetailLine,
  calendarEventServiceLine,
} from "./calendarEventSummary";
import type { ReservationPublicDto } from "./types";

const base: ReservationPublicDto = {
  id: "1",
  workspaceId: "w",
  startsAt: "2026-12-07T11:00:00.000Z",
  status: "PENDING",
  guestGivenName: "Denys",
  guestFamilyName: "Panasiuk",
  treatmentSnapshot: {
    titlesByLocale: { cs: "Rodinné focení", uk: "Сімейна фотосесія", en: "Family photoshoot" },
    durationMinutes: 60,
    priceMinorUnits: 45000,
    currency: "CZK",
  },
};

describe("calendarEventSummary", () => {
  it("formats guest and service lines", () => {
    expect(calendarEventGuestLine(base, "Blocked")).toBe("Denys Panasiuk");
    expect(calendarEventServiceLine(base, "cs")).toBe("Rodinné focení");
  });

  it("shows the service name in the admin panel locale", () => {
    expect(calendarEventServiceLine(base, "uk")).toBe("Сімейна фотосесія");
    expect(calendarEventServiceLine(base, "en")).toBe("Family photoshoot");
  });

  it("builds meta with time, duration, and price", () => {
    const meta = calendarEventMetaLine(base, "cs-CZ", "cs");
    expect(meta).toMatch(/11:00|12:00/);
    expect(meta).toMatch(/1 h|60/);
    expect(meta).toMatch(/450|Kč/);
  });

  it("builds month detail without price", () => {
    const line = calendarEventMonthDetailLine(base, "cs-CZ", "cs");
    expect(line).toContain("Rodinné focení");
    expect(line).not.toMatch(/Kč/);
  });

  it("omits price on blocked events", () => {
    const blocked: ReservationPublicDto = {
      ...base,
      status: "BLOCKED",
      guestGivenName: "Dovolená",
      guestFamilyName: "",
    };
    const meta = calendarEventMetaLine(blocked, "cs-CZ", "cs");
    expect(meta).not.toMatch(/Kč|CZK|0,00/);
  });
});