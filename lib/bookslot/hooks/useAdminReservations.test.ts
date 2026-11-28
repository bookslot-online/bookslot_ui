import { describe, expect, it } from "vitest";
import { isAdminReservationsPending } from "./useAdminReservations";

describe("isAdminReservationsPending", () => {
  it("treats a missing workspace as pending so SSR matches the client token read", () => {
    expect(isAdminReservationsPending("", false)).toBe(true);
    expect(isAdminReservationsPending("", true)).toBe(true);
  });

  it("is pending only while the query is loading once a workspace exists", () => {
    expect(isAdminReservationsPending("ws_studio", true)).toBe(true);
    expect(isAdminReservationsPending("ws_studio", false)).toBe(false);
  });
});
