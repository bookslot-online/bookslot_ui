import { describe, expect, it } from "vitest";
import { parseGooglePlace } from "./parseGooglePlace";

describe("parseGooglePlace", () => {
  it("reads street, city, and place id from Google components", () => {
    expect(
      parseGooglePlace({
        place_id: "ChIJ_prague",
        formatted_address: "Korunní 64, 120 00 Praha, Czechia",
        address_components: [
          { long_name: "64", types: ["street_number"] },
          { long_name: "Korunní", types: ["route"] },
          { long_name: "Praha", types: ["locality"] },
        ],
      }),
    ).toEqual({
      addressLine: "Korunní 64",
      city: "Praha",
      mapsPlaceId: "ChIJ_prague",
      formatted: "Korunní 64, 120 00 Praha, Czechia",
    });
  });

  it("returns null without a place id", () => {
    expect(parseGooglePlace({ formatted_address: "Praha" })).toBeNull();
  });
});
