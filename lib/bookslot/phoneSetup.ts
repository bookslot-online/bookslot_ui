import { isInAppBrowser } from "@/lib/bookslot/inAppBrowser";
import {
  isDuckDuckGoUserAgent,
  isIosDevice,
  isIosSafariBrowser,
  type PushPermissionState,
} from "@/lib/bookslot/webPush";

export const PHONE_SETUP_SKIPPED_KEY = "bookslot.phoneSetup.skipped";

export type PhoneSetupPlatform = "ios" | "android";

export type PhoneSetupSurface =
  | "desktop"
  | "ios-safari"
  | "ios-standalone"
  | "ios-wrong-browser"
  | "ios-in-app"
  | "android-chrome"
  | "android-standalone"
  | "android-wrong-browser"
  | "android-in-app";

export type PhoneSetupInstallStep =
  | "share-or-menu"
  | "see-more"
  | "add-to-home"
  | "confirm-add"
  | "open-icon"
  | "allow";

export type PhoneSetupAllowKind = "os-prompt" | "settings-recovery" | "open-on-phone";

export type PhoneSetupView =
  | { kind: "pick" }
  | { kind: "wrong-browser"; surface: PhoneSetupSurface }
  | {
      kind: "step";
      platform: PhoneSetupPlatform;
      step: PhoneSetupInstallStep;
      index: number;
      total: number;
    }
  | { kind: "done" };

export type PhoneSetupStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

const IOS_INSTALL_STEPS: PhoneSetupInstallStep[] = [
  "share-or-menu",
  "see-more",
  "add-to-home",
  "confirm-add",
];
const ANDROID_INSTALL_STEPS: PhoneSetupInstallStep[] = [
  "share-or-menu",
  "add-to-home",
  "confirm-add",
];

function normalizePath(pathname: string): string {
  return (pathname.split("?")[0] ?? "").replace(/\/$/, "") || "/";
}

function searchParams(search: string | null | undefined): URLSearchParams {
  const raw = (search ?? "").replace(/^\?/, "");
  return new URLSearchParams(raw);
}

export function phoneSetupSurface(input: {
  userAgent: string;
  maxTouchPoints?: number;
  standalone: boolean;
}): PhoneSetupSurface {
  const ua = input.userAgent ?? "";
  const ios = isIosDevice(ua, input.maxTouchPoints ?? 0);
  const android = /Android/i.test(ua) && !ios;
  if (ios) {
    if (input.standalone) return "ios-standalone";
    if (isInAppBrowser(ua)) return "ios-in-app";
    if (isIosSafariBrowser(ua)) return "ios-safari";
    return "ios-wrong-browser";
  }
  if (android) {
    if (input.standalone) return "android-standalone";
    if (isInAppBrowser(ua)) return "android-in-app";
    if (isDuckDuckGoUserAgent(ua)) return "android-wrong-browser";
    if (/Chrome/i.test(ua) && !/SamsungBrowser/i.test(ua)) return "android-chrome";
    return "android-wrong-browser";
  }
  return "desktop";
}

export function defaultPhoneSetupPlatform(surface: PhoneSetupSurface): PhoneSetupPlatform | null {
  if (surface.startsWith("ios-")) return "ios";
  if (surface.startsWith("android-")) return "android";
  return null;
}

export function phoneSetupNeedsWrongBrowserGate(surface: PhoneSetupSurface): boolean {
  return (
    surface === "ios-wrong-browser" ||
    surface === "ios-in-app" ||
    surface === "android-wrong-browser" ||
    surface === "android-in-app"
  );
}

export function phoneSetupInstallSteps(platform: PhoneSetupPlatform): PhoneSetupInstallStep[] {
  return [...(platform === "ios" ? IOS_INSTALL_STEPS : ANDROID_INSTALL_STEPS)];
}

export function readPhoneSetupSkipped(storage: PhoneSetupStorage | null | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(PHONE_SETUP_SKIPPED_KEY) === "1";
  } catch {
    return false;
  }
}

export function writePhoneSetupSkipped(storage: PhoneSetupStorage | null | undefined, skipped: boolean): void {
  if (!storage) return;
  try {
    if (skipped) storage.setItem(PHONE_SETUP_SKIPPED_KEY, "1");
    else storage.removeItem(PHONE_SETUP_SKIPPED_KEY);
  } catch {
    /* storage blocked */
  }
}

export function isPhoneSetupComplete(input: {
  standalone: boolean;
  permission: PushPermissionState;
}): boolean {
  return input.standalone && input.permission === "granted";
}

export function isPhoneSetupPath(pathname: string): boolean {
  return normalizePath(pathname) === "/admin/phone-setup";
}

export function phoneSetupGuideHref(): string {
  return "/admin/phone-setup?from=account";
}

export function phoneSetupFromAccount(search: string | null | undefined): boolean {
  return searchParams(search).get("from") === "account";
}

export function phoneSetupExitPath(search: string | null | undefined): string {
  return phoneSetupFromAccount(search) ? "/admin/account" : "/admin/calendar";
}

export function phoneSetupDonePath(): string {
  return "/admin/calendar";
}

export function shouldAutoOpenPhoneSetup(state: {
  pathname: string;
  skipped: boolean;
  setupComplete: boolean;
  workspacePublished: boolean;
  workspaceKnown: boolean;
  platformRoute: boolean;
  supportPinned: boolean;
  workspaceId: string;
}): boolean {
  if (state.platformRoute) return false;
  if (state.supportPinned) return false;
  if (!state.workspaceId) return false;
  if (!state.workspaceKnown || !state.workspacePublished) return false;
  if (state.setupComplete || state.skipped) return false;
  return normalizePath(state.pathname) === "/admin/calendar";
}

export function phoneSetupAllowKind(input: {
  surface: PhoneSetupSurface;
  permission: PushPermissionState;
}): PhoneSetupAllowKind {
  if (input.permission === "denied") return "settings-recovery";
  const canPrompt =
    input.surface === "ios-standalone" ||
    input.surface === "android-chrome" ||
    input.surface === "android-standalone";
  if (canPrompt) return "os-prompt";
  return "open-on-phone";
}

export function initialPhoneSetupView(input: {
  surface: PhoneSetupSurface;
  platformOverride: PhoneSetupPlatform | null;
  setupComplete: boolean;
  permission: PushPermissionState;
}): PhoneSetupView {
  if (input.setupComplete) return { kind: "done" };
  const platform = input.platformOverride ?? defaultPhoneSetupPlatform(input.surface);
  if (!platform) return { kind: "pick" };
  if (phoneSetupNeedsWrongBrowserGate(input.surface) && !input.platformOverride) {
    return { kind: "wrong-browser", surface: input.surface };
  }
  const steps = phoneSetupInstallSteps(platform);
  if (input.surface === "ios-standalone" || input.surface === "android-standalone") {
    return { kind: "step", platform, step: "allow", index: 0, total: 1 };
  }
  return { kind: "step", platform, step: steps[0], index: 0, total: steps.length };
}
