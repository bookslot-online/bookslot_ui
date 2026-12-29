import { describe, expect, it } from "vitest";
import {
  calendarBlockClass,
  calendarHourClass,
  eventBlockClass,
  heroCoverClass,
  previewZoomClass,
  widthPctClass,
} from "./styleClasses";

describe("styleClasses", () => {
  it("maps calendar hours and blocks onto discrete CSS classes", () => {
    expect(calendarHourClass(8)).toBe("cal-hour-0");
    expect(calendarHourClass(20)).toBe("cal-hour-12");
    expect(calendarBlockClass(72, 72)).toBe("cal-r-12 cal-h-12");
  });

  it("snaps hero cover focus and zoom", () => {
    expect(heroCoverClass(22, 78, 1.5)).toBe("hero-cover photo-zoom hero-fx-20 hero-fy-80 hero-zs-15");
    expect(eventBlockClass("CONFIRMED")).toBe("cal-ev-confirmed");
    expect(widthPctClass(47)).toBe("w-pct-45");
  });

  it("scales the 1440 desktop hero from the top-left of the preview frame", () => {
    expect(previewZoomClass(0.5)).toBe("hero-preview-stage crop-zoom-50");
    expect(previewZoomClass(0.004)).toBe("hero-preview-stage crop-zoom-1");
  });
});
