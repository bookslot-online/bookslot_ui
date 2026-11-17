import { describe, expect, it } from "vitest";
import { summarizeReservations } from "./analytics";

describe("summarizeReservations", () => {
  it("counts statuses", () => {
    const s = summarizeReservations([
      {
        id: "1",
        workspaceId: "w",
        startsAt: "",
        status: "CONFIRMED",
        treatmentSnapshot: { priceMinorUnits: 45000 },
      },
      { id: "2", workspaceId: "w", startsAt: "", status: "PENDING" },
      { id: "3", workspaceId: "w", startsAt: "", status: "NO_SHOW" },
    ]);
    expect(s.total).toBe(3);
    expect(s.noShowPercent).toBe(50);
    expect(s.revenueMinorConfirmed).toBe(45000);
  });
});