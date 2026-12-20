"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { lockMessageFromUnknown } from "@/lib/auth/authHttpError";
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
  normalizePhoneInput,
  sendPhoneVerificationCode,
  verifyPhoneVerificationCode,
  type PhoneVerificationPurpose,
} from "@/lib/phone/phoneVerificationApi";
import {
  resolvePhoneVerificationError,
  shouldPromptPhoneVerificationResend,
} from "@/lib/phone/resolvePhoneVerificationError";
import {
  accountEmailFieldError,
  accountPhoneFieldError,
} from "@/lib/users/accountContactFieldErrors";

export type AccountContactChannel = "email" | "phone";

type Props = {
  channel: AccountContactChannel;
  phonePurpose?: PhoneVerificationPurpose;
  currentEmail?: string;
  currentPhone?: string;
  requireEmailStepUp?: boolean;
  onVerified: (result: {
    value: string;
    verificationToken: string;
    currentPassword?: string;
    mfaCode?: string;
  }) => void | Promise<void>;
  onCancel: () => void;
};

export function AccountContactVerify({
  channel,
  phonePurpose = "CHANGE_PHONE",
  currentEmail,
  currentPhone,
  requireEmailStepUp = false,
  onVerified,
  onCancel,
}: Props) {
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = onboardingStrings(locale);
  const smsLocale = locale || "uk";

  const [value, setValue] = useState("");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [phoneFieldCommitted, setPhoneFieldCommitted] = useState(false);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);
  const verifyInFlightRef = useRef(false);

  const normalizedEmail = value.trim().toLowerCase();
  const normalizedPhone = normalizePhoneInput(value);
  const sent = Boolean(challengeId);
  const fieldCopy = {
    phoneInvalidFormat: copy.phoneInvalidFormat,
    phoneUnchanged: copy.phoneUnchanged,
    invalidEmail: copy.invalidEmail,
    emailUnchanged: copy.emailUnchanged,
  };
  const phoneFieldError = accountPhoneFieldError(
    value,
    phonePurpose === "CHANGE_PHONE" ? currentPhone : undefined,
    fieldCopy,
    { commit: phoneFieldCommitted },
  );
  const phoneSendError = accountPhoneFieldError(
    value,
    phonePurpose === "CHANGE_PHONE" ? currentPhone : undefined,
    fieldCopy,
    { commit: true },
  );
  const fieldError = sent
    ? null
    : channel === "email"
      ? accountEmailFieldError(value, currentEmail, fieldCopy)
      : phoneFieldError;
  const sendBlocked =
    !value.trim() ||
    (channel === "email" ? Boolean(accountEmailFieldError(value, currentEmail, fieldCopy)) : Boolean(phoneSendError));
  useEffect(() => {
    if (resendSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setResendSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSecondsLeft]);

  const sendCode = useCallback(async () => {
    if (sendBlocked) return;
    setActionError(null);
    if (channel === "email") {
      setPending(true);
      try {
        const data = await sendEmailVerificationCode(normalizedEmail, "CHANGE_EMAIL", smsLocale);
        setChallengeId(data.challengeId);
        setResendSecondsLeft(data.resendCooldownSeconds);
        setCode("");
      } catch (e: unknown) {
        const retryAfter = retryAfterSecondsFromUnknown(e);
        if (retryAfter) setResendSecondsLeft(retryAfter);
        const raw = e instanceof Error ? e.message : null;
        setActionError(
          lockMessageFromUnknown(e, t.auth.temporarilyLocked) ??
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

    setPending(true);
    try {
      const data = await sendPhoneVerificationCode(normalizedPhone, phonePurpose, smsLocale);
      setChallengeId(data.challengeId);
      setResendSecondsLeft(data.resendCooldownSeconds);
      setCode("");
    } catch (e: unknown) {
      const retryAfter = retryAfterSecondsFromUnknown(e);
      if (retryAfter) setResendSecondsLeft(retryAfter);
      const raw = e instanceof Error ? e.message : null;
      setActionError(
        lockMessageFromUnknown(e, t.auth.temporarilyLocked) ??
          formatVerificationResendWait(
            resolvePhoneVerificationError(raw, copy, copy.phoneVerificationSendFailed),
            retryAfter ?? 1,
          ),
      );
    } finally {
      setPending(false);
    }
  }, [channel, copy, normalizedEmail, normalizedPhone, phonePurpose, sendBlocked, smsLocale, t.auth.temporarilyLocked]);

  const verifyCode = useCallback(async () => {
    if (verifyInFlightRef.current || pending || !challengeId) return;
    const trimmedCode = code.trim().replace(/\D/g, "");
    if (trimmedCode.length !== 6) {
      setActionError(channel === "email" ? copy.emailVerificationInvalidCode : copy.phoneVerificationInvalidCode);
      return;
    }
    const stepUpPassword = currentPassword.trim();
    const stepUpMfa = mfaCode.trim();
    if (channel === "email" && requireEmailStepUp && !stepUpPassword && !stepUpMfa) {
      setActionError(t.account.emailStepUpHint);
      return;
    }
    verifyInFlightRef.current = true;
    setPending(true);
    setActionError(null);
    try {
      if (channel === "email") {
        const data = await verifyEmailVerificationCode(challengeId, normalizedEmail, trimmedCode);
        await Promise.resolve(
          onVerified({
            value: data.email,
            verificationToken: data.verificationToken,
            currentPassword: stepUpPassword || undefined,
            mfaCode: stepUpMfa || undefined,
          }),
        );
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
        setActionError(
          lockMessageFromUnknown(e, t.auth.temporarilyLocked) ??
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
        setActionError(
          lockMessageFromUnknown(e, t.auth.temporarilyLocked) ??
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
  }, [
    challengeId,
    channel,
    code,
    copy,
    currentPassword,
    mfaCode,
    normalizedEmail,
    normalizedPhone,
    onVerified,
    pending,
    requireEmailStepUp,
    t.account.emailStepUpHint,
    t.auth.temporarilyLocked,
  ]);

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
          onChange={(e) => {
            setValue(e.target.value);
            setActionError(null);
            if (channel === "phone") setPhoneFieldCommitted(false);
          }}
          onBlur={() => {
            if (channel === "phone" && value.trim()) setPhoneFieldCommitted(true);
          }}
          disabled={sent || pending}
          type={channel === "email" ? "email" : "tel"}
          autoComplete={channel === "email" ? "email" : "tel"}
          aria-invalid={Boolean(fieldError)}
        />
      </label>

      {fieldError ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {fieldError}
        </p>
      ) : null}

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
          {channel === "email" && requireEmailStepUp ? (
            <>
              <p className="text-sm text-muted-foreground">{t.account.emailStepUpHint}</p>
              <label className="block text-sm">
                {t.account.currentPassword}
                <input
                  type="password"
                  autoComplete="current-password"
                  className="field-control focus-ring mt-1 w-full"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </label>
              <label className="block text-sm">
                {t.account.authenticatorOrRecoveryCode}
                <input
                  autoComplete="one-time-code"
                  className="field-control focus-ring mt-1 w-full"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                />
              </label>
            </>
          ) : null}
        </>
      ) : null}

      {actionError ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {actionError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {!sent ? (
          <button
            type="button"
            disabled={pending || sendBlocked}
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
              disabled={
                pending ||
                code.length !== 6 ||
                (channel === "email" && requireEmailStepUp && !currentPassword.trim() && !mfaCode.trim())
              }
              onClick={() => void verifyCode()}
              className="btn-primary focus-ring h-10 px-4 disabled:opacity-60"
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
