"use client";

import { useEffect } from "react";
import { applyLocalizedNativeValidity, isNativeValidityControl } from "@/lib/i18n/nativeValidity";
import { useAppLocale } from "./LocaleProvider";

export function NativeValidityI18n() {
  const { copy } = useAppLocale();
  const fieldRequired = copy.fieldRequired;

  useEffect(() => {
    const onInvalid = (event: Event) => {
      if (!isNativeValidityControl(event.target)) return;
      applyLocalizedNativeValidity(event.target, { fieldRequired });
    };
    const clear = (event: Event) => {
      const target = event.target;
      if (isNativeValidityControl(target)) {
        target.setCustomValidity("");
        return;
      }
      if (target instanceof HTMLFormElement) {
        for (const el of target.elements) {
          if (isNativeValidityControl(el)) el.setCustomValidity("");
        }
      }
    };
    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("input", clear, true);
    document.addEventListener("change", clear, true);
    document.addEventListener("reset", clear, true);
    return () => {
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("input", clear, true);
      document.removeEventListener("change", clear, true);
      document.removeEventListener("reset", clear, true);
    };
  }, [fieldRequired]);

  return null;
}
