"use client";

import Script from "next/script";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import {
  getTurnstileSiteKey,
  TURNSTILE_LOGIN_ACTION,
  TURNSTILE_SCRIPT_SRC,
} from "@/lib/auth/loginCaptcha";

type TurnstileWidgetId = string;
type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => TurnstileWidgetId;
  reset: (widgetId: TurnstileWidgetId) => void;
  remove: (widgetId: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type LoginTurnstileHandle = {
  reset: () => void;
};

export const LoginTurnstile = forwardRef<
  LoginTurnstileHandle,
  { onToken: (token: string | undefined) => void; action?: string }
>(function LoginTurnstile({ onToken, action = TURNSTILE_LOGIN_ACTION }, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const siteKey = getTurnstileSiteKey();

  const renderTurnstile = useCallback(() => {
    if (!siteKey || !hostRef.current || widgetIdRef.current !== null || !window.turnstile) {
      return;
    }
    widgetIdRef.current = window.turnstile.render(hostRef.current, {
      sitekey: siteKey,
      action,
      callback: (token) => onToken(token),
      "expired-callback": () => onToken(undefined),
      "error-callback": () => onToken(undefined),
    });
  }, [action, onToken, siteKey]);

  useImperativeHandle(ref, () => ({
    reset() {
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
      onToken(undefined);
    },
  }));

  useEffect(() => {
    renderTurnstile();
    return () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [renderTurnstile]);

  if (!siteKey) return null;

  return (
    <>
      <div ref={hostRef} className="flex justify-center" />
      <Script
        id="cloudflare-turnstile"
        src={TURNSTILE_SCRIPT_SRC}
        strategy="afterInteractive"
        onReady={renderTurnstile}
      />
    </>
  );
});
