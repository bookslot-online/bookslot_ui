import type { PhoneSetupCopy } from "@/lib/i18n/phone-setup-strings";
import type { PhoneSetupAllowKind, PhoneSetupView } from "./phoneSetup";

export type PhoneSetupArtId =
  | "phones"
  | "share"
  | "menu"
  | "add-to-home"
  | "confirm"
  | "icon"
  | "allow"
  | "safari"
  | "chrome"
  | "ios-share"
  | "ios-see-more"
  | "ios-home-screen"
  | "ios-add";

export type PhoneSetupScreenCopy = {
  title: string;
  body: string;
  action: string | null;
  note: string | null;
  art: PhoneSetupArtId;
};

export function phoneSetupStepCopy(
  copy: PhoneSetupCopy,
  view: PhoneSetupView,
  allowKind: PhoneSetupAllowKind,
): PhoneSetupScreenCopy {
  if (view.kind === "pick") {
    return { title: copy.pickTitle, body: copy.pickBody, action: null, note: null, art: "phones" };
  }
  if (view.kind === "done") {
    return { title: copy.doneTitle, body: copy.doneBody, action: null, note: null, art: "icon" };
  }
  if (view.kind === "wrong-browser") {
    if (view.surface === "ios-in-app") {
      return { title: copy.inAppIosTitle, body: copy.inAppIosBody, action: copy.inAppIosAction, note: null, art: "safari" };
    }
    if (view.surface === "ios-wrong-browser") {
      return { title: copy.wrongIosTitle, body: copy.wrongIosBody, action: copy.wrongIosAction, note: null, art: "safari" };
    }
    if (view.surface === "android-in-app") {
      return {
        title: copy.inAppAndroidTitle,
        body: copy.inAppAndroidBody,
        action: copy.inAppAndroidAction,
        note: null,
        art: "chrome",
      };
    }
    return {
      title: copy.wrongAndroidTitle,
      body: copy.wrongAndroidBody,
      action: copy.wrongAndroidAction,
      note: null,
      art: "chrome",
    };
  }
  const ios = view.platform === "ios";
  if (view.step === "share-or-menu") {
    return ios
      ? { title: copy.stepShareTitle, body: copy.stepShareBody, action: null, note: null, art: "ios-share" }
      : { title: copy.stepAndroidMenuTitle, body: copy.stepAndroidMenuBody, action: null, note: null, art: "menu" };
  }
  if (view.step === "see-more") {
    return {
      title: copy.stepIosSeeMoreTitle,
      body: copy.stepIosSeeMoreBody,
      action: null,
      note: null,
      art: "ios-see-more",
    };
  }
  if (view.step === "add-to-home") {
    return ios
      ? { title: copy.stepIosAddTitle, body: copy.stepIosAddBody, action: null, note: null, art: "ios-home-screen" }
      : { title: copy.stepAndroidAddTitle, body: copy.stepAndroidAddBody, action: null, note: null, art: "add-to-home" };
  }
  if (view.step === "confirm-add") {
    return ios
      ? { title: copy.stepIosConfirmTitle, body: copy.stepIosConfirmBody, action: null, note: null, art: "ios-add" }
      : {
          title: copy.stepAndroidConfirmTitle,
          body: copy.stepAndroidConfirmBody,
          action: null,
          note: null,
          art: "confirm",
        };
  }
  const body =
    allowKind === "settings-recovery"
      ? ios
        ? copy.stepAllowDeniedIosBody
        : copy.stepAllowDeniedAndroidBody
      : allowKind === "open-on-phone"
        ? copy.stepAllowDesktopBody
        : copy.stepAllowBody;
  return { title: copy.stepAllowTitle, body, action: null, note: null, art: "allow" };
}
