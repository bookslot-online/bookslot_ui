import { describe, expect, it } from "vitest";
import { LIVE_NEXT_STEP_HREFS } from "./onboardingLiveNextSteps";

describe("LIVE_NEXT_STEP_HREFS", () => {
  it("deep-links into the matching admin section", () => {
    expect(LIVE_NEXT_STEP_HREFS.hero).toBe("/admin/settings/site#site-hero");
    expect(LIVE_NEXT_STEP_HREFS.servicePhotos).toBe("/admin/services#service-photos");
    expect(LIVE_NEXT_STEP_HREFS.hours).toBe("/admin/opening-hours#opening-hours");
  });
});
