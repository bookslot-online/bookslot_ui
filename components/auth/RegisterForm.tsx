"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { UserPlus } from "lucide-react";
import { ApiRequestError, apiSessionInit } from "@/lib/api";
import { authLockMessage, lockMessageFromUnknown, parseRetryAfterSeconds } from "@/lib/auth/authHttpError";
import { useSubmitLock } from "@/lib/auth/useSubmitLock";
import { applyAuthSessionForToken } from "@/lib/auth/authSession";
import { buildRegisterPayload, registerPhoneFieldsFromVerification } from "@/lib/auth/buildRegisterPayload";
import {
  canLeaveRegisterFormForVerification,
  canSubmitRegisterWithoutVerification,
  registerEmailFieldError,
} from "@/lib/auth/registerFieldErrors";
import {
  passwordMeetsPolicy,
  unmetPasswordRequirementIds,
  type PasswordRequirementId,
} from "@/lib/auth/passwordPolicy";
import { AuthPasswordInput } from "@/components/auth/AuthPasswordInput";
import { LoginTurnstile, type LoginTurnstileHandle } from "@/components/auth/LoginTurnstile";
import { getTurnstileSiteKey, isCaptchaRequiredBody, TURNSTILE_REGISTER_ACTION } from "@/lib/auth/loginCaptcha";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { clearOnboardingDraft } from "@/lib/bookslot/onboardingDraft";
import { clearOnboardingUiStep } from "@/lib/bookslot/onboardingStep";
import { checkEmailAvailability, isValidEmailAddress } from "@/lib/email/emailVerificationApi";
import {
  SequentialAccountVerification,
  type AccountVerificationResult,
} from "@/components/auth/SequentialAccountVerification";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { readLocaleFromAuth } from "@/lib/auth/jwtWorkspace";
import { persistAuthPickerLocale } from "@/lib/i18n/detectPreferredLocale";
import { readLocaleCookie } from "@/lib/i18n/localeCookie";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";
import { getApiBase } from "@/lib/apiBase";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";

const API_BASE = getApiBase();
const PASSWORD_HINT_DEBOUNCE_MS = 500;

function responseNeedsEmailVerification(data: { error?: string; message?: string }): boolean {
  const code = String(data.error || data.message || "");
  return code.includes("EMAIL_VERIFICATION_REQUIRED");
}

function registerErrorMessage(
  err: unknown,
  copy: ReturnType<typeof onboardingStrings>,
  lockTemplate: string,
  captchaRequired: string,
): string {
  const lock = lockMessageFromUnknown(err, lockTemplate);
  if (lock) return lock;
  if (err instanceof ApiRequestError) {
    let code = "";
    try {
      const parsed = JSON.parse(err.message) as { error?: string; message?: string; errorCode?: string };
      code = String(parsed.errorCode || parsed.error || parsed.message || "");
    } catch {
      code = err.message;
    }
    if (isCaptchaRequiredBody({ errorCode: err.errorCode || code, error: code })) {
      return captchaRequired;
    }
    if (code.includes("EMAIL_TAKEN")) return copy.emailTaken;
    if (code.includes("PHONE_TAKEN") || code.includes("Phone number is already in use")) {
      return copy.phoneVerificationPhoneTaken;
    }
    if (code.includes("PHONE_REQUIRED")) return copy.registerFailed;
    if (code.includes("LOGIN_TAKEN")) return copy.loginTaken;
    if (code.includes("PASSWORD_")) return copy.passwordPolicyIncomplete;
    if (code.includes("TERMS_REQUIRED")) return copy.registerFailed;
    return copy.registerFailed;
  }
  return copy.networkError;
}

export function RegisterForm() {
  const { locale, setLocale } = useAppLocale();
  const copy = onboardingStrings(locale);
  const authCopy = bookslotTranslations(locale).auth;
  const lockTemplate = authCopy.temporarilyLocked;
  const lock = useSubmitLock({ template: lockTemplate, waitButton: authCopy.waitButton });
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const claimCopy = platformClaimStrings(locale);
  const claimFlow = nextPath.startsWith("/claim/");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordHintUnmet, setPasswordHintUnmet] = useState<PasswordRequirementId[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<"form" | "verify">("form");
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const turnstileRef = useRef<LoginTurnstileHandle>(null);
  const captchaNeeded = Boolean(getTurnstileSiteKey());

  const availabilityCopy = {
    emailTaken: copy.emailTaken,
    invalidEmail: copy.invalidEmail,
  };
  const emailError = registerEmailFieldError(email, emailAvailable, availabilityCopy);
  const passwordValid = passwordMeetsPolicy(password);
  const canSubmit =
    passwordValid &&
    acceptedTerms &&
    canSubmitRegisterWithoutVerification({
      email,
      emailAvailable,
      checkingEmail,
      copy: availabilityCopy,
    });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (password.length === 0) {
        setPasswordHintUnmet(null);
        return;
      }
      if (passwordMeetsPolicy(password)) {
        setPasswordHintUnmet(null);
        return;
      }
      setPasswordHintUnmet(unmetPasswordRequirementIds(password));
    }, PASSWORD_HINT_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [password]);

  const visiblePasswordHints = passwordHintUnmet ?? [];
  const showPasswordFieldInvalid = visiblePasswordHints.length > 0;

  useEffect(() => {
    const ac = new AbortController();
    setEmailAvailable(null);
    if (lock.locked) {
      setCheckingEmail(false);
      return () => ac.abort();
    }
    if (!isValidEmailAddress(email)) {
      setCheckingEmail(false);
      return () => ac.abort();
    }
    const timer = window.setTimeout(() => {
      setCheckingEmail(true);
      void checkEmailAvailability(email)
        .then((available) => {
          if (!ac.signal.aborted) setEmailAvailable(available);
        })
        .catch((err: unknown) => {
          if (ac.signal.aborted) return;
          const lockMsg = lock.applyLockFromUnknown(err);
          if (lockMsg) {
            setError(lockMsg);
            return;
          }
          setEmailAvailable(null);
        })
        .finally(() => {
          if (!ac.signal.aborted) setCheckingEmail(false);
        });
    }, 400);
    return () => {
      ac.abort();
      window.clearTimeout(timer);
    };
  }, [email, lock.locked, lock.applyLockFromUnknown]);

  async function postRegister(tokens: AccountVerificationResult) {
    const res = await fetch(
      `${API_BASE}/api/auth/register`,
      apiSessionInit({
        method: "POST",
        body: JSON.stringify(
          buildRegisterPayload({
            email,
            password,
            firstName,
            lastName: "",
            ...registerPhoneFieldsFromVerification(tokens),
            emailVerificationToken: tokens.emailVerificationToken,
            ...(acceptedTerms ? { termsAcceptedAt: new Date().toISOString() } : {}),
            captchaToken,
          }),
        ),
      }),
    );
    const data = (await res.json().catch(() => ({}))) as {
      accessToken?: string;
      locale?: string;
      user?: { locale?: string };
      error?: string;
      errorCode?: string;
      message?: string;
      retryAfterSeconds?: number;
    };
    if (responseNeedsEmailVerification(data)) {
      setPhase("verify");
      return;
    }
    if (!res.ok) {
      throw new ApiRequestError(
        JSON.stringify(data),
        res.status,
        data.errorCode,
        data.retryAfterSeconds ?? parseRetryAfterSeconds(undefined, res.headers.get("Retry-After")),
      );
    }
    clearOnboardingUiStep();
    clearOnboardingDraft();
    applyAuthSessionForToken();
    persistAuthPickerLocale(readLocaleFromAuth(data, undefined), setLocale, readLocaleCookie());
    window.location.replace(safeNextPath(searchParams.get("next")));
  }

  async function leaveFormForVerification() {
    if (lock.locked) return;
    setError(null);
    if (!acceptedTerms) {
      setTermsError(true);
      return;
    }
    setTermsError(false);
    if (!firstName.trim()) {
      setError(copy.nameRequired);
      return;
    }
    if (!passwordMeetsPolicy(password)) {
      setPasswordHintUnmet(unmetPasswordRequirementIds(password));
      setError(copy.passwordPolicyIncomplete);
      return;
    }
    if (!isValidEmailAddress(email)) {
      setError(copy.invalidEmail);
      return;
    }
    setPending(true);
    try {
      const emailFree = await checkEmailAvailability(email);
      setEmailAvailable(emailFree);
      const gates = {
        email,
        emailAvailable: emailFree,
        checkingEmail: false,
        copy: availabilityCopy,
      };
      const fieldError = registerEmailFieldError(email, emailFree, availabilityCopy);
      if (!canSubmitRegisterWithoutVerification(gates) || !canLeaveRegisterFormForVerification(gates)) {
        setError(fieldError);
        return;
      }
      setPhase("verify");
    } catch (err) {
      setError(lock.applyLockFromUnknown(err) ?? registerErrorMessage(err, copy, lockTemplate, authCopy.captchaRequired));
    } finally {
      setPending(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await leaveFormForVerification();
  }

  async function completeRegistration(result: AccountVerificationResult) {
    if (lock.locked) return;
    setError(null);
    if (!acceptedTerms) {
      setTermsError(true);
      setPhase("form");
      return;
    }
    if (captchaNeeded && !captchaToken) {
      setError(authCopy.captchaRequired);
      return;
    }
    setPending(true);
    try {
      await postRegister(result);
    } catch (err) {
      setError(lock.applyLockFromUnknown(err) ?? registerErrorMessage(err, copy, lockTemplate, authCopy.captchaRequired));
    } finally {
      turnstileRef.current?.reset();
      setPending(false);
    }
  }

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      <header>
        <p className="section-label">bookslot.online</p>
        <h1 className="mt-3 text-[1.5rem] font-semibold leading-none tracking-tight md:text-[1.7rem]">
          {claimFlow ? claimCopy.registerTitle : copy.registerTitle}
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-snug text-foreground/80">
          {claimFlow ? claimCopy.registerSubtitle : copy.registerSubtitle}
        </p>
        <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{copy.registerReassure}</p>
      </header>

      {phase === "verify" ? (
        <div className="mt-8 space-y-4">
          <LoginTurnstile
            ref={turnstileRef}
            action={TURNSTILE_REGISTER_ACTION}
            onToken={setCaptchaToken}
          />
          <SequentialAccountVerification
            email={email.trim()}
            phone=""
            purpose="REGISTER"
            onComplete={completeRegistration}
            onBack={() => {
              setPhase("form");
              setError(null);
            }}
          />
          {error ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {lock.locked ? authLockMessage(lockTemplate, lock.remainingSeconds) : error}
            </p>
          ) : null}
          {pending ? <p className="text-sm text-muted-foreground">{copy.phoneVerificationVerifying}</p> : null}
        </div>
      ) : (
      <form className="mt-8 space-y-4" onSubmit={onSubmit} suppressHydrationWarning>
        <label className="block text-sm font-medium">
          {copy.firstName}
          <input
            className="field-control focus-ring mt-2"
            value={firstName}
            onChange={(ev) => setFirstName(ev.target.value)}
            autoComplete="name"
            required
            suppressHydrationWarning
          />
        </label>
        <label className="block text-sm font-medium">
          {copy.email}
          <input
            type="email"
            className="field-control focus-ring mt-2"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            autoComplete="email"
            required
            aria-invalid={emailError ? true : undefined}
            suppressHydrationWarning
          />
        </label>
        {emailError ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {emailError}
          </p>
        ) : null}
        <AuthPasswordInput
          label={copy.password}
          value={password}
          onChange={setPassword}
          showPasswordLabel={copy.passwordShow}
          hidePasswordLabel={copy.passwordHide}
          minLength={8}
          required
          invalid={showPasswordFieldInvalid}
        />
        <PasswordRequirements
          unmetIds={visiblePasswordHints}
          copy={{
            passwordRequirementsTitle: copy.passwordRequirementsTitle,
            passwordReqMinLength: copy.passwordReqMinLength,
            passwordReqUppercase: copy.passwordReqUppercase,
            passwordReqDigit: copy.passwordReqDigit,
            passwordReqSpecial: copy.passwordReqSpecial,
          }}
        />
        {error ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {lock.locked ? authLockMessage(lockTemplate, lock.remainingSeconds) : error}
          </p>
        ) : null}
        <LoginTurnstile
          ref={turnstileRef}
          action={TURNSTILE_REGISTER_ACTION}
          onToken={setCaptchaToken}
        />
        <ConsentCheckbox
          id="register-consent"
          checked={acceptedTerms}
          onChange={(next) => {
            setAcceptedTerms(next);
            if (next) setTermsError(false);
          }}
          error={termsError}
        >
          {copy.registerConsent.split("{terms}")[0]}
          <a
            href="/terms"
            className="focus-ring rounded-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {copy.registerConsentTerms}
          </a>
          {copy.registerConsent.split("{terms}")[1]?.split("{privacy}")[0]}
          <a
            href="/privacy"
            className="focus-ring rounded-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {copy.registerConsentPrivacy}
          </a>
          {copy.registerConsent.split("{privacy}")[1]}
        </ConsentCheckbox>
        <button
          type="submit"
          className="btn-primary focus-ring w-full"
          disabled={pending || lock.submitDisabled || !canSubmit}
          aria-busy={pending}
        >
          <UserPlus className="size-4" aria-hidden />
          {lock.locked ? lock.waitLabel : copy.registerSubmit}
        </button>
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href={`/auth/login?next=${encodeURIComponent(safeNextPath(searchParams.get("next")))}`}
            className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {copy.loginLink}
          </Link>
        </p>
      </form>
      )}
    </section>
  );
}
