"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { getBearerToken } from "@/lib/auth/authSession";
import {
  formatVerificationResendWait,
  retryAfterSecondsFromUnknown,
} from "@/lib/auth/verificationResendWait";
import {
  sendEmailVerificationCode,
  verifyEmailVerificationCode,
} from "@/lib/email/emailVerificationApi";
import {
  resolveEmailVerificationError,
  shouldPromptEmailVerificationResend,
} from "@/lib/email/resolveEmailVerificationError";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import {
  isValidPhoneNumber,
  normalizePhoneInput,
  sendPhoneVerificationCode,
  verifyPhoneVerificationCode,
  type PhoneVerificationPurpose,
} from "@/lib/phone/phoneVerificationApi";
import {
  resolvePhoneVerificationError,
  shouldPromptPhoneVerificationResend,
} from "@/lib/phone/resolvePhoneVerificationError";

export type AccountContactChannel = "email" | "phone";

type Props = {
  channel: AccountContactChannel;
  phonePurpose?: PhoneVerificationPurpose;
  onVerified: (result: { value: string; verificationToken: string }) => void | Promise<void>;
  onCancel: () => void;
};

export function AccountContactVerify({ channel, phonePurpose = "CHANGE_PHONE", onVerified, onCancel }: Props) {
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = onboardingStrings(locale);
  const authToken = getBearerToken();
  const smsLocale = locale || "uk";

  const [value, setValue] = useState("");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);
  const verifyInFlightRef = useRef(false);

  const normalizedEmail = value.trim().toLowerCase();
  const normalizedPhone = normalizePhoneInput(value);
  const sent = Boolean(challengeId);

  useEffect(() => {
    if (resendSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setResendSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSecondsLeft]);

  const sendCode = useCallback(async () => {
    setError(null);
    if (channel === "email") {
      if (!normalizedEmail.includes("@")) {
        setError(copy.invalidEmail);
        return;
      }
      setPending(true);
      try {
        const data = await sendEmailVerificationCode(normalizedEmail, "CHANGE_EMAIL", smsLocale, authToken);
        setChallengeId(data.challengeId);
        setResendSecondsLeft(data.resendCooldownSeconds);
        setCode("");
      } catch (e: unknown) {
        const retryAfter = retryAfterSecondsFromUnknown(e);
        if (retryAfter) setResendSecondsLeft(retryAfter);
        const raw = e instanceof Error ? e.message : null;
        setError(
          formatVerificationResendWait(
            resolveEmailVerificationError(raw, copy, copy.emailVerificationSendFailed),
            retryAfter ?? 1,
          ),
        );
      } finally {
        setPending(false);
      }
      return;
    }

    if (!isValidPhoneNumber(normalizedPhone)) {
      setError(copy.phoneInvalidFormat);
      return;
    }
    setPending(true);
    try {
      const data = await sendPhoneVerificationCode(normalizedPhone, phonePurpose, smsLocale, authToken);
      setChallengeId(data.challengeId);
      setResendSecondsLeft(data.resendCooldownSeconds);
      setCode("");
    } catch (e: unknown) {
      const retryAfter = retryAfterSecondsFromUnknown(e);
      if (retryAfter) setResendSecondsLeft(retryAfter);
      const raw = e instanceof Error ? e.message : null;
      setError(
        formatVerificationResendWait(
          resolvePhoneVerificationError(raw, copy, copy.phoneVerificationSendFailed),
          retryAfter ?? 1,
        ),
      );
    } finally {
      setPending(false);
    }
  }, [authToken, channel, copy, normalizedEmail, normalizedPhone, phonePurpose, smsLocale]);

  const verifyCode = useCallback(async () => {
    if (verifyInFlightRef.current || pending || !challengeId) return;
    const trimmedCode = code.trim().replace(/\D/g, "");
    if (trimmedCode.length !== 6) {
      setError(channel === "email" ? copy.emailVerificationInvalidCode : copy.phoneVerificationInvalidCode);
      return;
    }
    verifyInFlightRef.current = true;
    setPending(true);
    setError(null);
    try {
      if (channel === "email") {
        const data = await verifyEmailVerificationCode(challengeId, normalizedEmail, trimmedCode);
        await Promise.resolve(onVerified({ value: data.email, verificationToken: data.verificationToken }));
      } else {
        const data = await verifyPhoneVerificationCode(challengeId, normalizedPhone, trimmedCode);
        await Promise.resolve(onVerified({ value: data.phone, verificationToken: data.verificationToken }));
      }
    } catch (e: unknown) {
      const raw = e instanceof Error ? e.message : null;
      const retryAfter = retryAfterSecondsFromUnknown(e);
      if (retryAfter) setResendSecondsLeft(retryAfter);
      if (channel === "email") {
        if (shouldPromptEmailVerificationResend(raw)) {
          setChallengeId(null);
          setCode("");
        }
        setError(
          formatVerificationResendWait(
            resolveEmailVerificationError(raw, copy, copy.emailVerificationVerifyFailed),
            retryAfter ?? 1,
          ),
        );
      } else {
        if (shouldPromptPhoneVerificationResend(raw)) {
          setChallengeId(null);
          setCode("");
        }
        setError(
          formatVerificationResendWait(
            resolvePhoneVerificationError(raw, copy, copy.phoneVerificationVerifyFailed),
            retryAfter ?? 1,
          ),
        );
      }
    } finally {
      verifyInFlightRef.current = false;
      setPending(false);
    }
  }, [challengeId, channel, code, copy, normalizedEmail, normalizedPhone, onVerified, pending]);

  const codeSentHint =
    channel === "email"
      ? copy.emailVerificationCodeSent.replace("{email}", normalizedEmail)
      : copy.phoneVerificationCodeSent.replace("{phone}", normalizedPhone);

  return (
    <div className="glass-panel space-y-4 rounded-2xl p-4">
      <label className="block text-sm">
        {channel === "email" ? t.account.newEmail : t.account.newPhone}
        <input
          className="field-control focus-ring mt-1 w-full"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={sent || pending}
          type={channel === "email" ? "email" : "tel"}
          autoComplete={channel === "email" ? "email" : "tel"}
        />
      </label>

      {sent ? (
        <>
          <p className="text-sm text-muted-foreground">{codeSentHint}</p>
          <label className="block text-sm font-medium">
            {copy.mfaCodeLabel}
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="field-control focus-ring mt-2 text-center text-lg tracking-[0.35em]"
              placeholder={copy.mfaCodePlaceholder}
            />
          </label>
        </>
      ) : null}

      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {!sent ? (
          <button
            type="button"
            disabled={pending || !value.trim()}
            onClick={() => void sendCode()}
            className="btn-primary focus-ring h-10 px-4 disabled:opacity-60"
          >
            {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
            {t.account.sendCode}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={pending || code.length !== 6}
              onClick={() => void verifyCode()}
              className="btn-primary focus-ring h-10 px-4 disabled:opacity-60"
              aria-busy={pending}
            >
              {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
              {pending ? copy.phoneVerificationVerifying : copy.mfaVerify}
            </button>
            <button
              type="button"
              disabled={pending || resendSecondsLeft > 0}
              onClick={() => void sendCode()}
              className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline disabled:opacity-40"
            >
              {resendSecondsLeft > 0
                ? formatVerificationResendWait(copy.phoneVerificationResendInlineWait, resendSecondsLeft)
                : copy.phoneVerificationResendInline}
            </button>
          </>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={onCancel}
          className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline disabled:opacity-40"
        >
          {t.common.cancel}
        </button>
      </div>
    </div>
  );
}
