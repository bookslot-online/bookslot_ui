"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { LoginTurnstile, type LoginTurnstileHandle } from "@/components/auth/LoginTurnstile";
import { getTurnstileSiteKey, isCaptchaRequiredBody, TURNSTILE_RESET_ACTION } from "@/lib/auth/loginCaptcha";
import { isValidEmailAddress } from "@/lib/email/emailVerificationApi";
import { ApiRequestError } from "@/lib/api";
import { authLockMessage } from "@/lib/auth/authHttpError";
import { useSubmitLock } from "@/lib/auth/useSubmitLock";
import { requestPasswordReset } from "@/lib/auth/passwordResetApi";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function ForgotPasswordForm() {
  const t = useBookslotTranslation();
  const lock = useSubmitLock({ template: t.auth.temporarilyLocked, waitButton: t.auth.waitButton });
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const turnstileRef = useRef<LoginTurnstileHandle>(null);
  const captchaNeeded = Boolean(getTurnstileSiteKey());

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (lock.locked) return;
    setError(null);
    if (!isValidEmailAddress(email)) {
      setError(t.auth.invalidEmail);
      return;
    }
    setPending(true);
    try {
      await requestPasswordReset(email, captchaToken);
      setSent(true);
    } catch (err) {
      setError(
        lock.applyLockFromUnknown(err) ??
          (err instanceof ApiRequestError && isCaptchaRequiredBody({ errorCode: err.errorCode, error: err.message })
            ? t.auth.captchaRequired
            : t.auth.resetFailed),
      );
    } finally {
      turnstileRef.current?.reset();
      setPending(false);
    }
  }

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      <p className="section-label">bookslot.online</p>
      <h1 className="section-title mt-2">{t.auth.forgotTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t.auth.forgotSubtitle}</p>

      {sent ? (
        <div className="mt-8 space-y-4">
          <p className="text-sm font-medium">{t.auth.emailSent}</p>
          <p className="text-sm text-muted-foreground">{t.auth.checkEmail}</p>
          <Link href="/auth/login" className="btn-primary focus-ring inline-flex w-full justify-center">
            {t.auth.backToLogin}
          </Link>
          <button
            type="button"
            className="w-full text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
            onClick={() => {
              setSent(false);
              setError(null);
            }}
          >
            {t.auth.useDifferentEmail}
          </button>
        </div>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={(e) => void onSubmit(e)}>
          <label className="block text-sm font-medium">
            {t.account.emailAddress}
            <input
              type="email"
              className="field-control focus-ring mt-1.5"
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
              autoComplete="email"
              required
            />
          </label>
          {error ? (
            <p className="text-sm text-[var(--danger)]">
              {lock.locked ? authLockMessage(t.auth.temporarilyLocked, lock.remainingSeconds) : error}
            </p>
          ) : null}
          <LoginTurnstile ref={turnstileRef} action={TURNSTILE_RESET_ACTION} onToken={setCaptchaToken} />
          <button
            type="submit"
            disabled={pending || lock.submitDisabled || (captchaNeeded && !captchaToken)}
            className="btn-primary focus-ring w-full"
          >
            {pending ? t.auth.sending : lock.locked ? lock.waitLabel : t.auth.sendResetLink}
          </button>
          <p className="text-center text-sm">
            <Link href="/auth/login" className="font-medium text-[var(--accent)] underline-offset-4 hover:underline">
              {t.auth.backToLogin}
            </Link>
          </p>
        </form>
      )}
    </section>
  );
}
