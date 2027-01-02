"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { LoginTurnstile, type LoginTurnstileHandle } from "@/components/auth/LoginTurnstile";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { getTurnstileSiteKey, isCaptchaRequiredBody, TURNSTILE_OTP_ACTION } from "@/lib/auth/loginCaptcha";
import {
  EmailVerificationRequestError,
  sendEmailVerificationCode,
  verifyEmailVerificationCode,
  type EmailVerificationPurpose,
} from "@/lib/email/emailVerificationApi";
import {
  isValidPhoneNumber,
  normalizePhoneInput,
  PhoneVerificationRequestError,
  sendPhoneVerificationCode,
  verifyPhoneVerificationCode,
  type PhoneVerificationPurpose,
} from "@/lib/phone/phoneVerificationApi";
import {
  resolveEmailVerificationError,
  shouldPromptEmailVerificationResend,
} from "@/lib/email/resolveEmailVerificationError";
import {
  resolvePhoneVerificationError,
  shouldPromptPhoneVerificationResend,
} from "@/lib/phone/resolvePhoneVerificationError";
import {
  formatVerificationResendWait,
  retryAfterSecondsFromUnknown,
} from "@/lib/auth/verificationResendWait";
import { runSkippedPhoneVerification } from "@/lib/auth/skippedPhoneVerification";
import { lockMessageFromUnknown } from "@/lib/auth/authHttpError";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";

export type AccountVerificationPurpose = EmailVerificationPurpose;

function errorWithLock(e: unknown, fallback: string, lockTemplate: string): string {
  return lockMessageFromUnknown(e, lockTemplate) ?? fallback;
}

function captchaErrorCopy(e: unknown, captchaCopy: string): string | null {
  if (e instanceof EmailVerificationRequestError || e instanceof PhoneVerificationRequestError) {
    if (isCaptchaRequiredBody({ errorCode: e.errorCode, error: e.message })) {
      return captchaCopy;
    }
  }
  return null;
}

function toPhoneVerificationPurpose(purpose: EmailVerificationPurpose): PhoneVerificationPurpose {
  if (purpose === "CHANGE_EMAIL") {
    return "CHANGE_PHONE";
  }
  if (purpose === "COMPLETE_ACCOUNT") {
    return "REGISTER";
  }
  return purpose;
}

export type AccountVerificationResult = {
  emailVerificationToken: string;
  phoneVerificationToken: string;
  phone: string;
};

type Props = {
  email: string;
  phone: string;
  purpose: AccountVerificationPurpose;
  authToken?: string | null;
  onComplete: (result: AccountVerificationResult) => void | Promise<void>;
  onBack?: () => void;
};

type VerifyStep = "email" | "phone";

export function SequentialAccountVerification({
  email,
  phone,
  purpose,
  authToken,
  onComplete,
  onBack,
}: Props) {
  const { locale } = useAppLocale();
  const copy = onboardingStrings(locale);
  const authCopy = bookslotTranslations(locale).auth;
  const lockTemplate = authCopy.temporarilyLocked;
  const smsLocale = locale || "uk";
  const normalizedPhone = normalizePhoneInput(phone);
  const normalizedEmail = email.trim().toLowerCase();

  const [step, setStep] = useState<VerifyStep>("email");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [pendingAction, setPendingAction] = useState<"send" | "verify" | null>(null);
  const pending = pendingAction !== null;
  const [error, setError] = useState<string | null>(null);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);
  const [emailToken, setEmailToken] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const turnstileRef = useRef<LoginTurnstileHandle>(null);
  const siteKey = getTurnstileSiteKey();
  const verifyInFlightRef = useRef(false);
  const initialSendDoneRef = useRef(false);

  useEffect(() => {
    if (resendSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setResendSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSecondsLeft]);

  const sendEmailCode = useCallback(async () => {
    setError(null);
    setPendingAction("send");
    try {
      const data = await sendEmailVerificationCode(
        normalizedEmail,
        purpose,
        smsLocale,
        authToken,
        captchaToken,
      );
      setChallengeId(data.challengeId);
      setResendSecondsLeft(data.resendCooldownSeconds);
      setCode("");
    } catch (e: unknown) {
      const retryAfter = retryAfterSecondsFromUnknown(e);
      if (retryAfter) {
        setResendSecondsLeft(retryAfter);
      }
      const raw = e instanceof Error ? e.message : null;
      setError(
        errorWithLock(
          e,
          formatVerificationResendWait(
            captchaErrorCopy(e, authCopy.captchaRequired)
              ?? resolveEmailVerificationError(raw, copy, copy.emailVerificationSendFailed),
            retryAfter ?? 1,
          ),
          lockTemplate,
        ),
      );
    } finally {
      turnstileRef.current?.reset();
      setPendingAction(null);
    }
  }, [authCopy.captchaRequired, authToken, captchaToken, copy, lockTemplate, normalizedEmail, purpose, smsLocale]);

  const sendPhoneCode = useCallback(async () => {
    if (!isValidPhoneNumber(normalizedPhone)) {
      setError(copy.phoneInvalidFormat);
      return;
    }
    setError(null);
    setPendingAction("send");
    try {
      const data = await sendPhoneVerificationCode(
        normalizedPhone,
        toPhoneVerificationPurpose(purpose),
        smsLocale,
        authToken,
        captchaToken,
      );
      setChallengeId(data.challengeId);
      setResendSecondsLeft(data.resendCooldownSeconds);
      setCode("");
    } catch (e: unknown) {
      const retryAfter = retryAfterSecondsFromUnknown(e);
      if (retryAfter) {
        setResendSecondsLeft(retryAfter);
      }
      const raw = e instanceof Error ? e.message : null;
      setError(
        errorWithLock(
          e,
          formatVerificationResendWait(
            captchaErrorCopy(e, authCopy.captchaRequired)
              ?? resolvePhoneVerificationError(raw, copy, copy.phoneVerificationSendFailed),
            retryAfter ?? 1,
          ),
          lockTemplate,
        ),
      );
    } finally {
      turnstileRef.current?.reset();
      setPendingAction(null);
    }
  }, [authCopy.captchaRequired, authToken, captchaToken, copy, lockTemplate, normalizedPhone, purpose, smsLocale]);

  useEffect(() => {
    if (initialSendDoneRef.current) return;
    if (siteKey && !captchaToken) return;
    initialSendDoneRef.current = true;
    void sendEmailCode();
  }, [captchaToken, sendEmailCode, siteKey]);

  const resend = () => {
    if (step === "email") {
      void sendEmailCode();
    } else {
      void sendPhoneCode();
    }
  };

  const skipPhoneStep = () => {
    if (step !== "phone") return;
    if (!emailToken) {
      setError(copy.emailVerificationChallengeExpired);
      return;
    }
    setError(null);
    void runSkippedPhoneVerification({
      pending,
      inFlightRef: verifyInFlightRef,
      emailToken,
      onComplete,
      begin: () => setPendingAction("verify"),
      end: () => setPendingAction(null),
    });
  };

  const verifyCode = useCallback(async () => {
    if (verifyInFlightRef.current || pending) return;
    if (!challengeId) {
      setError(
        step === "email" ? copy.emailVerificationChallengeExpired : copy.phoneVerificationChallengeExpired,
      );
      return;
    }
    const trimmedCode = code.trim().replace(/\D/g, "");
    if (trimmedCode.length !== 6) {
      setError(step === "email" ? copy.emailVerificationInvalidCode : copy.phoneVerificationInvalidCode);
      return;
    }
    verifyInFlightRef.current = true;
    setPendingAction("verify");
    setError(null);
    try {
      if (step === "email") {
        const data = await verifyEmailVerificationCode(challengeId, normalizedEmail, trimmedCode);
        setEmailToken(data.verificationToken);
        if (!phone.trim()) {
          await Promise.resolve(
            onComplete({
              emailVerificationToken: data.verificationToken,
              phoneVerificationToken: "",
              phone: "",
            }),
          );
          return;
        }
        setStep("phone");
        setChallengeId(null);
        setCode("");
        await sendPhoneCode();
        return;
      }
      const data = await verifyPhoneVerificationCode(challengeId, normalizedPhone, trimmedCode);
      if (!emailToken) {
        throw new Error(copy.phoneVerificationVerifyFailed);
      }
      await Promise.resolve(
        onComplete({
          emailVerificationToken: emailToken,
          phoneVerificationToken: data.verificationToken,
          phone: data.phone,
        }),
      );
    } catch (e: unknown) {
      const raw = e instanceof Error ? e.message : null;
      const retryAfter = retryAfterSecondsFromUnknown(e);
      if (retryAfter) {
        setResendSecondsLeft(retryAfter);
      }
      if (step === "email") {
        if (shouldPromptEmailVerificationResend(raw)) {
          setChallengeId(null);
          setCode("");
        }
        setError(
          errorWithLock(
            e,
            formatVerificationResendWait(
              resolveEmailVerificationError(raw, copy, copy.emailVerificationVerifyFailed),
              retryAfter ?? 1,
            ),
            lockTemplate,
          ),
        );
      } else {
        if (shouldPromptPhoneVerificationResend(raw)) {
          setChallengeId(null);
          setCode("");
        }
        setError(
          errorWithLock(
            e,
            formatVerificationResendWait(
              resolvePhoneVerificationError(raw, copy, copy.phoneVerificationVerifyFailed),
              retryAfter ?? 1,
            ),
            lockTemplate,
          ),
        );
      }
    } finally {
      verifyInFlightRef.current = false;
      setPendingAction(null);
    }
  }, [
    challengeId,
    code,
    copy,
    lockTemplate,
    emailToken,
    normalizedEmail,
    normalizedPhone,
    onComplete,
    pending,
    phone,
    sendPhoneCode,
    step,
  ]);

  const phoneStepRequired = phone.trim().length > 0;
  const stepTitle =
    step === "email"
      ? phoneStepRequired
        ? copy.profileVerificationStepEmail
        : copy.profileVerificationEmailOnly
      : copy.profileVerificationStepPhone;
  const codeSentHint =
    step === "email"
      ? copy.emailVerificationCodeSent.replace("{email}", normalizedEmail)
      : copy.phoneVerificationCodeSent.replace("{phone}", normalizedPhone);

  return (
    <div className="glass-panel space-y-4 rounded-2xl p-4">
      <div>
        <h2 className="text-base font-semibold">{stepTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{codeSentHint}</p>
      </div>

      <LoginTurnstile ref={turnstileRef} action={TURNSTILE_OTP_ACTION} onToken={setCaptchaToken} />

      <label className="block text-sm font-medium">
        {copy.mfaCodeLabel}
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="field-control focus-ring mt-2 tracking-[0.35em] text-center text-lg"
          placeholder={copy.mfaCodePlaceholder}
        />
      </label>

      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col flex-wrap items-center gap-3 sm:flex-row">
        <button
          type="button"
          disabled={pending || code.length !== 6}
          onClick={() => void verifyCode()}
          className="btn-primary focus-ring h-10 min-h-11 w-full px-4 sm:w-auto disabled:opacity-60"
        >
          {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
          {pendingAction === "send"
            ? copy.phoneVerificationSending
            : pendingAction === "verify"
              ? copy.phoneVerificationVerifying
              : copy.mfaVerify}
        </button>
        <button
          type="button"
          disabled={pending || resendSecondsLeft > 0 || Boolean(siteKey && !captchaToken)}
          onClick={resend}
          className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline disabled:opacity-40"
        >
          {resendSecondsLeft > 0
            ? formatVerificationResendWait(copy.phoneVerificationResendInlineWait, resendSecondsLeft)
            : copy.phoneVerificationResendInline}
        </button>
        {step === "phone" ? (
          <button
            type="button"
            disabled={pending}
            onClick={skipPhoneStep}
            className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline disabled:opacity-40"
          >
            {copy.phoneVerifySkip}
          </button>
        ) : null}
        {onBack ? (
          <button
            type="button"
            disabled={pending}
            onClick={onBack}
            className="text-sm font-medium text-muted-foreground underline-offset-4 hover:underline disabled:opacity-40"
          >
            {copy.back}
          </button>
        ) : null}
      </div>
      {step === "phone" ? (
        <p className="text-sm text-muted-foreground">{copy.phoneVerifySkipHint}</p>
      ) : null}
    </div>
  );
}
