"use client";

import { useEffect, useRef } from "react";
import { getTurnstileSiteKey, TURNSTILE_SCRIPT_SRC } from "@/lib/auth/loginCaptcha";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        },
      ) => string;
      remove: (widgetId: string) => void;
    };
  }
}

function ensureTurnstileScript(): void {
  if (document.querySelector('script[data-bookslot="turnstile"]')) return;
  const script = document.createElement("script");
  script.src = TURNSTILE_SCRIPT_SRC;
  script.async = true;
  script.dataset.bookslot = "turnstile";
  document.head.appendChild(script);
}

export function LoginTurnstile({
  onToken,
}: {
  onToken: (token: string | undefined) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const siteKey = getTurnstileSiteKey();

  useEffect(() => {
    if (!siteKey) return;
    ensureTurnstileScript();
    let cancelled = false;
    let widgetId: string | undefined;
    const timer = window.setInterval(() => {
      if (cancelled || widgetId || !hostRef.current || !window.turnstile) return;
      widgetId = window.turnstile.render(hostRef.current, {
        sitekey: siteKey,
        callback: (token) => onToken(token),
        "expired-callback": () => onToken(undefined),
      });
    }, 100);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [onToken, siteKey]);

  if (!siteKey) return null;
  return <div ref={hostRef} className="flex justify-center" />;
}
