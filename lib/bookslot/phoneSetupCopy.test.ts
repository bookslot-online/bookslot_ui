import { describe, expect, it } from "vitest";
import { phoneSetupStrings } from "@/lib/i18n/phone-setup-strings";
import { phoneSetupStepCopy } from "./phoneSetupCopy";

const copy = phoneSetupStrings("en");

describe("phoneSetupStepCopy", () => {
  it("uses Share copy for the first iPhone step", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "share-or-menu", index: 0, total: 4 },
      "open-on-phone",
    );
    expect(screen.title).toBe(copy.stepShareTitle);
    expect(screen.body).toBe(copy.stepShareBody);
    expect(screen.art).toBe("ios-share");
  });

  it("uses See More copy for the iOS see-more step", () => {
    const uk = phoneSetupStrings("uk");
    const screen = phoneSetupStepCopy(
      uk,
      { kind: "step", platform: "ios", step: "see-more", index: 1, total: 4 },
      "open-on-phone",
    );
    expect(screen.title).toBe("Переглянути ще");
    expect(screen.art).toBe("ios-see-more");
  });

  it("uses ios-home-screen art for the iOS add-to-home step", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "add-to-home", index: 2, total: 4 },
      "open-on-phone",
    );
    expect(screen.title).toBe(copy.stepIosAddTitle);
    expect(screen.art).toBe("ios-home-screen");
  });

  it("uses ios-add art for the iOS confirm step", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "confirm-add", index: 3, total: 4 },
      "open-on-phone",
    );
    expect(screen.title).toBe(copy.stepIosConfirmTitle);
    expect(screen.art).toBe("ios-add");
  });

  it("uses three-dots copy for the first Android step", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "android", step: "share-or-menu", index: 0, total: 3 },
      "os-prompt",
    );
    expect(screen.title).toBe(copy.stepAndroidMenuTitle);
    expect(screen.art).toBe("menu");
  });

  it("uses denied Settings copy when allow-kind is settings-recovery", () => {
    const ios = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "allow", index: 0, total: 1 },
      "settings-recovery",
    );
    expect(ios.body).toBe(copy.stepAllowDeniedIosBody);
    const android = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "android", step: "allow", index: 0, total: 1 },
      "settings-recovery",
    );
    expect(android.body).toBe(copy.stepAllowDeniedAndroidBody);
  });

  it("uses desktop allow body when allow-kind is open-on-phone", () => {
    const screen = phoneSetupStepCopy(
      copy,
      { kind: "step", platform: "ios", step: "allow", index: 0, total: 1 },
      "open-on-phone",
    );
    expect(screen.body).toBe(copy.stepAllowDesktopBody);
  });

  it("maps wrong-browser surfaces to the matching copy", () => {
    const chrome = phoneSetupStepCopy(
      copy,
      { kind: "wrong-browser", surface: "ios-wrong-browser" },
      "open-on-phone",
    );
    expect(chrome.title).toBe(copy.wrongIosTitle);
    expect(chrome.action).toBe(copy.wrongIosAction);
    const inApp = phoneSetupStepCopy(
      copy,
      { kind: "wrong-browser", surface: "ios-in-app" },
      "open-on-phone",
    );
    expect(inApp.title).toBe(copy.inAppIosTitle);
    const android = phoneSetupStepCopy(
      copy,
      { kind: "wrong-browser", surface: "android-in-app" },
      "open-on-phone",
    );
    expect(android.title).toBe(copy.inAppAndroidTitle);
  });
});
