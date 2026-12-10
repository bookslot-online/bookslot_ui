"use client";

import { useCallback, useEffect, useState } from "react";
import {
  authLockMessage,
  classifiedAuthErrorFromUnknown,
  formatLockCountdown,
} from "@/lib/auth/authHttpError";

export function lockUntil(nowMs: number, seconds: number): number {
  return nowMs + Math.max(1, seconds) * 1000;
}

export function remainingLockSeconds(lockedUntilMs: number, nowMs: number): number {
  return Math.max(0, Math.ceil((lockedUntilMs - nowMs) / 1000));
}

export function submitLockWaitLabel(waitButton: string, remainingSeconds: number): string {
  return waitButton.replaceAll("{time}", formatLockCountdown(remainingSeconds));
}

export function lockSecondsFromUnknown(error: unknown): number | undefined {
  const classified = classifiedAuthErrorFromUnknown(error);
  if (classified.kind !== "lock") return undefined;
  return classified.retryAfterSeconds;
}

export function useSubmitLock({ template, waitButton }: { template: string; waitButton?: string }) {
  const [lockedUntilMs, setLockedUntilMs] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const remainingSeconds = remainingLockSeconds(lockedUntilMs, nowMs);
  const locked = remainingSeconds > 0;

  useEffect(() => {
    if (!locked) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [locked]);

  const applyLockSeconds = useCallback((seconds: number) => {
    const now = Date.now();
    setLockedUntilMs(lockUntil(now, seconds));
    setNowMs(now);
  }, []);

  const applyLockFromUnknown = useCallback(
    (error: unknown): string | undefined => {
      const seconds = lockSecondsFromUnknown(error);
      if (seconds == null) return undefined;
      applyLockSeconds(seconds);
      return authLockMessage(template, seconds);
    },
    [applyLockSeconds, template],
  );

  const waitLabel = submitLockWaitLabel(waitButton ?? "{time}", remainingSeconds);

  return {
    locked,
    remainingSeconds,
    applyLockFromUnknown,
    applyLockSeconds,
    submitDisabled: locked,
    waitLabel,
  };
}
