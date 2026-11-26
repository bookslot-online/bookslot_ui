import { describe, expect, it } from "vitest";
import { formatPhoneDisplay, formatSalonAddress, mapsSearchUrl } from "./salonAddress";

describe("formatSalonAddress", () => {
  it("joins street and city for display and maps", () => {
    expect(formatSalonAddress("Korunní 64", "Praha")).toEqual({
      street: "Korunní 64",
      city: "Praha",
      full: "Korunní 64, Praha",
    });
  });

  it("returns null when both parts are empty", () => {
    expect(formatSalonAddress("  ", "")).toBeNull();
    expect(formatSalonAddress(null, undefined)).toBeNull();
  });

  it("keeps a city-only or street-only address", () => {
    expect(formatSalonAddress("", "Praha")?.full).toBe("Praha");
    expect(formatSalonAddress("Korunní 64", " ")?.full).toBe("Korunní 64");
  });
});

describe("formatPhoneDisplay", () => {
  it("groups a Czech mobile number", () => {
    expect(formatPhoneDisplay("+420777123456")).toBe("+420 777 123 456");
  });
});

describe("mapsSearchUrl", () => {
  it("encodes the query for Google Maps", () => {
    expect(mapsSearchUrl("Korunní 64, Praha")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Korunn%C3%AD+64%2C+Praha",
    );
  });

  it("pins a Google Place when a place id is stored", () => {
    expect(mapsSearchUrl("Korunní 64, Praha", "ChIJ123")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Korunn%C3%AD+64%2C+Praha&query_place_id=ChIJ123",
    );
  });
});
