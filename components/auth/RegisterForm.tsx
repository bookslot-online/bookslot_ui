"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { applyAuthSessionForToken } from "@/lib/auth/authSession";
import { buildRegisterPayload, registerPhoneFieldsFromVerification } from "@/lib/auth/buildRegisterPayload";
import {
  canLeaveRegisterFormForVerification,
  canSubmitRegisterWithoutVerification,
  registerEmailFieldError,
  registerPhoneFieldError,
} from "@/lib/auth/registerFieldErrors";
import {
  passwordMeetsPolicy,
  unmetPasswordRequirementIds,
  type PasswordRequirementId,
} from "@/lib/auth/passwordPolicy";
import { AuthPasswordInput } from "@/components/auth/AuthPasswordInput";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { clearOnboardingDraft } from "@/lib/bookslot/onboardingDraft";
import { clearOnboardingUiStep } from "@/lib/bookslot/onboardingStep";
import { checkEmailAvailability, isValidEmailAddress } from "@/lib/email/emailVerificationApi";
import { checkPhoneAvailability, isValidPhoneNumber } from "@/lib/phone/phoneVerificationApi";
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

const API_BASE = getApiBase();
const PASSWORD_HINT_DEBOUNCE_MS = 500;

function responseNeedsEmailVerification(data: { error?: string; message?: string }): boolean {
  const code = String(data.error || data.message || "");
  return code.includes("EMAIL_VERIFICATION_REQUIRED");
}

function registerErrorMessage(err: unknown, copy: ReturnType<typeof onboardingStrings>): string {
  if (err instanceof ApiRequestError) {
    let code = "";
    try {
      const parsed = JSON.parse(err.message) as { error?: string; message?: string };
      code = String(parsed.error || parsed.message || "");
    } catch {
      code = err.message;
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
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const claimCopy = platformClaimStrings(locale);
  const claimFlow = nextPath.startsWith("/claim/");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [passwordHintUnmet, setPasswordHintUnmet] = useState<PasswordRequirementId[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<"form" | "verify">("form");
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [phoneAvailable, setPhoneAvailable] = useState<boolean | null>(null);
  const [checkingPhone, setCheckingPhone] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);

  const availabilityCopy = {
    phoneInvalidFormat: copy.phoneInvalidFormat,
    phoneVerificationPhoneTaken: copy.phoneVerificationPhoneTaken,
    emailTaken: copy.emailTaken,
    invalidEmail: copy.invalidEmail,
  };
  const emailError = registerEmailFieldError(email, emailAvailable, availabilityCopy);
  const phoneError = registerPhoneFieldError(phone, phoneAvailable, availabilityCopy);
  const passwordValid = passwordMeetsPolicy(password);
  const canSubmit =
    passwordValid &&
    acceptedTerms &&
    canSubmitRegisterWithoutVerification({
      phone,
      email,
      phoneAvailable,
      emailAvailable,
      checkingPhone,
      checkingEmail,
      copy: availabilityCopy,
    });
  const phoneHelperId = "register-phone-helper";
  const phoneErrorId = "register-phone-error";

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
        .catch(() => {
          if (!ac.signal.aborted) setEmailAvailable(null);
        })
        .finally(() => {
          if (!ac.signal.aborted) setCheckingEmail(false);
        });
    }, 400);
    return () => {
      ac.abort();
      window.clearTimeout(timer);
    };
  }, [email]);

  useEffect(() => {
    const ac = new AbortController();
    setPhoneAvailable(null);
    if (!phone.trim()) {
      setCheckingPhone(false);
      return () => ac.abort();
    }
    if (!isValidPhoneNumber(phone)) {
      setCheckingPhone(false);
      return () => ac.abort();
    }
    const timer = window.setTimeout(() => {
      setCheckingPhone(true);
      void checkPhoneAvailability(phone)
        .then((available) => {
          if (!ac.signal.aborted) setPhoneAvailable(available);
        })
        .catch(() => {
          if (!ac.signal.aborted) setPhoneAvailable(null);
        })
        .finally(() => {
          if (!ac.signal.aborted) setCheckingPhone(false);
        });
    }, 400);
    return () => {
      ac.abort();
      window.clearTimeout(timer);
    };
  }, [phone]);

  async function postRegister(tokens: AccountVerificationResult) {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        buildRegisterPayload({
          email,
          password,
          firstName,
          lastName: "",
          ...registerPhoneFieldsFromVerification(tokens),
          emailVerificationToken: tokens.emailVerificationToken,
          ...(acceptedTerms ? { termsAcceptedAt: new Date().toISOString() } : {}),
        }),
      ),
    });
    const data = (await res.json().catch(() => ({}))) as {
      accessToken?: string;
      locale?: string;
      user?: { locale?: string };
      error?: string;
      message?: string;
    };
    if (responseNeedsEmailVerification(data)) {
      setPhase("verify");
      return;
    }
    if (!res.ok) {
      throw new ApiRequestError(JSON.stringify(data), res.status);
    }
    if (!data.accessToken) throw new Error("missing_token");
    clearOnboardingUiStep();
    clearOnboardingDraft();
    applyAuthSessionForToken(data.accessToken);
    persistAuthPickerLocale(readLocaleFromAuth(data, data.accessToken), setLocale, readLocaleCookie());
    window.location.replace(safeNextPath(searchParams.get("next")));
  }

  async function leaveFormForVerification(phoneValue: string) {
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
      let phoneFree: boolean | null = null;
      if (phoneValue.trim()) {
        phoneFree = await checkPhoneAvailability(phoneValue);
        setPhoneAvailable(phoneFree);
      } else {
        setPhoneAvailable(null);
      }
      const gates = {
        phone: phoneValue,
        email,
        phoneAvailable: phoneFree,
        emailAvailable: emailFree,
        checkingPhone: false,
        checkingEmail: false,
        copy: availabilityCopy,
      };
      const fieldError =
        registerPhoneFieldError(phoneValue, phoneFree, availabilityCopy) ??
        registerEmailFieldError(email, emailFree, availabilityCopy);
      if (!canSubmitRegisterWithoutVerification(gates) || !canLeaveRegisterFormForVerification(gates)) {
        setError(fieldError);
        return;
      }
      if (!phoneValue.trim()) {
        setPhone("");
      }
      setPhase("verify");
    } catch (err) {
      setError(registerErrorMessage(err, copy));
    } finally {
      setPending(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await leaveFormForVerification(phone);
  }

  async function completeRegistration(result: AccountVerificationResult) {
    setError(null);
    if (!acceptedTerms) {
      setTermsError(true);
      setPhase("form");
      return;
    }
    setPending(true);
    try {
      await postRegister(result);
    } catch (err) {
      setError(registerErrorMessage(err, copy));
    } finally {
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
          <SequentialAccountVerification
            email={email.trim()}
            phone={phone}
            purpose="REGISTER"
            onComplete={completeRegistration}
            onBack={() => {
              setPhase("form");
              setError(null);
            }}
          />
          {error ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {error}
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
        <label className="block text-sm font-medium">
          {copy.registerPhoneOptional}
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="field-control focus-ring mt-2"
            value={phone}
            onChange={(ev) => setPhone(ev.target.value)}
            placeholder={copy.phonePlaceholder}
            aria-invalid={phoneError ? true : undefined}
            aria-describedby={phoneError ? `${phoneHelperId} ${phoneErrorId}` : phoneHelperId}
            suppressHydrationWarning
          />
        </label>
        <p id={phoneHelperId} className="text-sm text-muted-foreground">
          {copy.registerPhoneHelper}
        </p>
        {phoneError ? (
          <p id={phoneErrorId} className="text-sm text-[var(--danger)]" role="alert">
            {phoneError}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}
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
          <Link
            href="/terms"
            className="focus-ring rounded-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {copy.registerConsentTerms}
          </Link>
          {copy.registerConsent.split("{terms}")[1]?.split("{privacy}")[0]}
          <Link
            href="/privacy"
            className="focus-ring rounded-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {copy.registerConsentPrivacy}
          </Link>
          {copy.registerConsent.split("{privacy}")[1]}
        </ConsentCheckbox>
        <button
          type="submit"
          className="btn-primary focus-ring w-full"
          disabled={pending || !canSubmit}
          aria-busy={pending}
        >
          <UserPlus className="size-4" aria-hidden />
          {copy.registerSubmit}
        </button>
        <button
          type="button"
          className="min-h-11 w-full text-center text-sm font-medium text-muted-foreground underline-offset-4 hover:underline disabled:opacity-40"
          disabled={pending || !acceptedTerms}
          onClick={() => void leaveFormForVerification("")}
        >
          {copy.registerPhoneSkip}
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
