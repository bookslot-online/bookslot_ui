import { describe, expect, it } from "vitest";
import {
  PHONE_SETUP_SKIPPED_KEY,
  defaultPhoneSetupPlatform,
  initialPhoneSetupView,
  isPhoneSetupStandaloneSurface,
  isPhoneSetupComplete,
  isPhoneSetupPath,
  phoneSetupAllowKind,
  phoneSetupDonePath,
  phoneSetupExitPath,
  phoneSetupFromAccount,
  phoneSetupGuideHref,
  phoneSetupInstallSteps,
  phoneSetupNeedsWrongBrowserGate,
  phoneSetupSurface,
  readPhoneSetupSkipped,
  shouldAutoOpenPhoneSetup,
  writePhoneSetupSkipped,
} from "./phoneSetup";

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1";
const IPHONE_INSTAGRAM =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0";
const IPHONE_TELEGRAM = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) AppleWebKit/605.1.15 Telegram/11.0";
const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const ANDROID_SAMSUNG =
  "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/120.0.0.0 Mobile Safari/537.36";
const ANDROID_WV =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";

function memoryStorage(initial: Record<string, string> = {}) {
  const store = { ...initial };
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
  };
}

describe("phoneSetupSurface", () => {
  it("classifies iPhone Safari tab, Chrome, in-app, and standalone", () => {
    expect(phoneSetupSurface({ userAgent: IPHONE_SAFARI, standalone: false })).toBe("ios-safari");
    expect(phoneSetupSurface({ userAgent: IPHONE_CHROME, standalone: false })).toBe("ios-wrong-browser");
    expect(phoneSetupSurface({ userAgent: IPHONE_INSTAGRAM, standalone: false })).toBe("ios-in-app");
    expect(phoneSetupSurface({ userAgent: IPHONE_TELEGRAM, standalone: false })).toBe("ios-in-app");
    expect(phoneSetupSurface({ userAgent: IPHONE_SAFARI, standalone: true })).toBe("ios-standalone");
  });

  it("classifies Android Chrome, Samsung, WebView, and standalone", () => {
    expect(phoneSetupSurface({ userAgent: ANDROID_CHROME, standalone: false })).toBe("android-chrome");
    expect(phoneSetupSurface({ userAgent: ANDROID_SAMSUNG, standalone: false })).toBe("android-wrong-browser");
    expect(phoneSetupSurface({ userAgent: ANDROID_WV, standalone: false })).toBe("android-in-app");
    expect(phoneSetupSurface({ userAgent: ANDROID_CHROME, standalone: true })).toBe("android-standalone");
  });

  it("classifies Mac Safari as desktop", () => {
    expect(phoneSetupSurface({ userAgent: MAC_SAFARI, standalone: false })).toBe("desktop");
  });
});

describe("defaultPhoneSetupPlatform", () => {
  it("returns null on desktop and the matching OS on phones", () => {
    expect(defaultPhoneSetupPlatform("desktop")).toBe(null);
    expect(defaultPhoneSetupPlatform("ios-safari")).toBe("ios");
    expect(defaultPhoneSetupPlatform("ios-wrong-browser")).toBe("ios");
    expect(defaultPhoneSetupPlatform("android-chrome")).toBe("android");
    expect(defaultPhoneSetupPlatform("android-in-app")).toBe("android");
  });
});

describe("phoneSetupNeedsWrongBrowserGate", () => {
  it("gates only wrong-browser and in-app surfaces", () => {
    expect(phoneSetupNeedsWrongBrowserGate("ios-wrong-browser")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("ios-in-app")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("android-wrong-browser")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("android-in-app")).toBe(true);
    expect(phoneSetupNeedsWrongBrowserGate("ios-safari")).toBe(false);
    expect(phoneSetupNeedsWrongBrowserGate("android-chrome")).toBe(false);
    expect(phoneSetupNeedsWrongBrowserGate("desktop")).toBe(false);
  });
});

describe("phoneSetupInstallSteps", () => {
  it("uses four iOS Safari steps including see-more, without allow", () => {
    expect(phoneSetupInstallSteps("ios")).toEqual([
      "share-or-menu",
      "see-more",
      "add-to-home",
      "confirm-add",
    ]);
  });

  it("uses three Android Chrome steps, without see-more or allow", () => {
    expect(phoneSetupInstallSteps("android")).toEqual([
      "share-or-menu",
      "add-to-home",
      "confirm-add",
    ]);
  });

  it("returns a copy so callers cannot mutate the module list", () => {
    const steps = phoneSetupInstallSteps("ios");
    steps.pop();
    expect(phoneSetupInstallSteps("ios")).toHaveLength(4);
    expect(phoneSetupInstallSteps("android")).toHaveLength(3);
  });
});

describe("skip storage", () => {
  it("is per storage object so a laptop skip does not hide the phone", () => {
    const laptop = memoryStorage();
    const phone = memoryStorage();
    writePhoneSetupSkipped(laptop, true);
    expect(readPhoneSetupSkipped(laptop)).toBe(true);
    expect(readPhoneSetupSkipped(phone)).toBe(false);
    expect(PHONE_SETUP_SKIPPED_KEY).toBe("bookslot.phoneSetup.skipped");
  });

  it("treats throwing storage as not skipped", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(readPhoneSetupSkipped(broken)).toBe(false);
    expect(() => writePhoneSetupSkipped(broken, true)).not.toThrow();
  });
});

describe("paths", () => {
  it("detects the setup route and account query", () => {
    expect(isPhoneSetupPath("/admin/phone-setup")).toBe(true);
    expect(isPhoneSetupPath("/admin/phone-setup/")).toBe(true);
    expect(isPhoneSetupPath("/admin/calendar")).toBe(false);
    expect(phoneSetupFromAccount("from=account")).toBe(true);
    expect(phoneSetupFromAccount("?from=account")).toBe(true);
    expect(phoneSetupFromAccount("")).toBe(false);
    expect(phoneSetupExitPath("from=account")).toBe("/admin/account");
    expect(phoneSetupExitPath("")).toBe("/admin/calendar");
    expect(phoneSetupDonePath()).toBe("/admin/calendar");
  });
});

describe("phoneSetupGuideHref", () => {
  it("opens the wizard from account", () => {
    expect(phoneSetupGuideHref()).toBe("/admin/phone-setup?from=account");
  });
});

describe("isPhoneSetupComplete", () => {
  it("requires standalone and granted permission", () => {
    expect(isPhoneSetupComplete({ standalone: true, permission: "granted" })).toBe(true);
    expect(isPhoneSetupComplete({ standalone: false, permission: "granted" })).toBe(false);
    expect(isPhoneSetupComplete({ standalone: true, permission: "default" })).toBe(false);
  });
});

describe("shouldAutoOpenPhoneSetup", () => {
  const ready = {
    pathname: "/admin/calendar",
    skipped: false,
    setupComplete: false,
    workspacePublished: true,
    workspaceKnown: true,
    platformRoute: false,
    supportPinned: false,
    workspaceId: "ws-1",
  };

  it("opens on the first published calendar visit", () => {
    expect(shouldAutoOpenPhoneSetup(ready)).toBe(true);
    expect(shouldAutoOpenPhoneSetup({ ...ready, pathname: "/admin/calendar/" })).toBe(true);
  });

  it("does not open when skipped, complete, unpublished, unknown, or not calendar", () => {
    expect(shouldAutoOpenPhoneSetup({ ...ready, skipped: true })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, setupComplete: true })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, workspacePublished: false })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, workspaceKnown: false })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, pathname: "/admin/clients" })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, pathname: "/admin/phone-setup" })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, platformRoute: true })).toBe(false);
  });

  it("does not open for support-pinned salons or a missing workspace", () => {
    expect(shouldAutoOpenPhoneSetup({ ...ready, supportPinned: true })).toBe(false);
    expect(shouldAutoOpenPhoneSetup({ ...ready, workspaceId: "" })).toBe(false);
  });
});

describe("phoneSetupAllowKind", () => {
  it("prompts in a capable installed or Android Chrome runtime", () => {
    expect(phoneSetupAllowKind({ surface: "ios-standalone", permission: "default" })).toBe("os-prompt");
    expect(phoneSetupAllowKind({ surface: "android-chrome", permission: "default" })).toBe("os-prompt");
    expect(phoneSetupAllowKind({ surface: "android-standalone", permission: "default" })).toBe("os-prompt");
  });

  it("sends denied users to Settings and everyone else to the phone", () => {
    expect(phoneSetupAllowKind({ surface: "ios-standalone", permission: "denied" })).toBe("settings-recovery");
    expect(phoneSetupAllowKind({ surface: "desktop", permission: "default" })).toBe("open-on-phone");
    expect(phoneSetupAllowKind({ surface: "ios-safari", permission: "default" })).toBe("open-on-phone");
  });
});

describe("initialPhoneSetupView", () => {
  it("picks a phone on desktop", () => {
    expect(initialPhoneSetupView({ surface: "desktop", platformOverride: null })).toEqual({
      kind: "pick",
    });
  });

  it("starts iPhone Safari on the first install step", () => {
    expect(initialPhoneSetupView({ surface: "ios-safari", platformOverride: null })).toEqual({
      kind: "step",
      platform: "ios",
      step: "share-or-menu",
      index: 0,
      total: 4,
    });
  });

  it("gates Chrome on iPhone", () => {
    expect(
      initialPhoneSetupView({
        surface: "ios-wrong-browser",
        platformOverride: null,
      }),
    ).toEqual({ kind: "wrong-browser", surface: "ios-wrong-browser" });
  });

  it("starts installed apps on the phone picker, not Done", () => {
    expect(isPhoneSetupStandaloneSurface("ios-standalone")).toBe(true);
    expect(isPhoneSetupStandaloneSurface("android-standalone")).toBe(true);
    expect(isPhoneSetupStandaloneSurface("ios-safari")).toBe(false);
    expect(initialPhoneSetupView({ surface: "ios-standalone", platformOverride: null })).toEqual({
      kind: "pick",
    });
    expect(initialPhoneSetupView({ surface: "android-standalone", platformOverride: null })).toEqual({
      kind: "pick",
    });
  });

  it("starts install steps after a platform pick from an installed app", () => {
    expect(
      initialPhoneSetupView({
        surface: "ios-standalone",
        platformOverride: "ios",
      }),
    ).toEqual({ kind: "step", platform: "ios", step: "share-or-menu", index: 0, total: 4 });
  });

  it("honors an Android override on desktop", () => {
    expect(initialPhoneSetupView({ surface: "desktop", platformOverride: "android" })).toEqual({
      kind: "step",
      platform: "android",
      step: "share-or-menu",
      index: 0,
      total: 3,
    });
  });
});
