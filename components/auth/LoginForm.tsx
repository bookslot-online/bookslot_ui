"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { applyAuthSessionForToken } from "@/lib/auth/authSession";
import { workspaceIdFromUser } from "@/lib/auth/currentWorkspace";
import { apiSessionInit } from "@/lib/api";
import { readLocaleFromAuth } from "@/lib/auth/jwtWorkspace";
import { loadCurrentUser } from "@/lib/users/meApi";
import { consumeLoggedOutGuard, shouldEnterSessionFromLoginPage } from "@/lib/auth/logoutGuard";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { persistAuthPickerLocale } from "@/lib/i18n/detectPreferredLocale";
import { readLocaleCookie } from "@/lib/i18n/localeCookie";
import {
  LOGIN_FORM_AUTOCOMPLETE,
  LOGIN_IDENTIFIER_FIELD,
  LOGIN_PASSWORD_FIELD,
  offerStorePasswordCredential,
} from "@/lib/auth/loginAutofill";
import { identifierInputMode, loginRequestBody } from "@/lib/auth/loginIdentifier";
import { postLoginPath } from "@/lib/auth/postLoginPath";
import { reloadIfRestoredFromBfCache } from "@/lib/auth/bfCache";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { getApiBase } from "@/lib/apiBase";
import { LoginTurnstile, type LoginTurnstileHandle } from "@/components/auth/LoginTurnstile";
import {
  attachCaptchaToken,
  interpretLoginAttemptFailure,
  TURNSTILE_LOGIN_ACTION,
} from "@/lib/auth/loginCaptcha";
import { AuthPasswordInput } from "@/components/auth/AuthPasswordInput";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import {
  authLockMessage,
  classifyAuthHttpError,
  formatLockCountdown,
  parseRetryAfterSeconds,
} from "@/lib/auth/authHttpError";
import {
  authSubmitHoldMs,
  isUnreachableLoginFailure,
  type AuthSubmitPhase,
} from "@/lib/auth/authSubmit";

const API_BASE = getApiBase();
const LOGIN_TIMEOUT_MS = 20_000;

type MfaChallenge = { challengeId: string; method: string };

type AuthJson = {
  locale?: string;
  user?: { locale?: string };
  challengeId?: string;
  method?: string;
  mfaRequired?: boolean;
  message?: string;
  errorCode?: string;
  error?: string;
  captchaRequired?: boolean;
  retryAfterSeconds?: number;
  activeSessions?: unknown;
};

export function LoginForm() {
  const t = useBookslotTranslation();
  const { setLocale } = useAppLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<AuthSubmitPhase>("idle");
  const [mfa, setMfa] = useState<MfaChallenge | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [lockedUntilMs, setLockedUntilMs] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [captchaNeeded, setCaptchaNeeded] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const [consecutiveLoginFailures, setConsecutiveLoginFailures] = useState(0);
  const turnstileRef = useRef<LoginTurnstileHandle>(null);

  const lockRemainingSeconds = Math.max(0, Math.ceil((lockedUntilMs - nowMs) / 1000));
  const locked = lockRemainingSeconds > 0;
  const waitLabel = t.auth.waitButton.replaceAll("{time}", formatLockCountdown(lockRemainingSeconds));
  const loginLabels = {
    idle: locked ? waitLabel : t.auth.submit,
    pending: t.auth.signingIn,
    success: t.auth.signedIn,
    error: t.auth.signInError,
  };
  const mfaLabels = {
    idle: locked ? waitLabel : t.auth.mfaSubmit,
    pending: t.auth.signingIn,
    success: t.auth.signedIn,
    error: t.auth.signInError,
  };

  function wipeCredentials() {
    setIdentifier("");
    setPassword("");
    setMfaCode("");
  }

  useEffect(() => {
    router.prefetch("/onboarding");
    router.prefetch("/admin/calendar");
    router.prefetch("/admin/platform/sites");
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    const justLoggedOut = consumeLoggedOutGuard(window.sessionStorage);
    if (justLoggedOut) return;
    void loadCurrentUser().then((user) => {
      if (cancelled) return;
      if (!shouldEnterSessionFromLoginPage({ justLoggedOut: false, hasUser: Boolean(user) })) return;
      window.location.replace(
        postLoginPath(
          { roles: user?.roles, workspaceId: workspaceIdFromUser(user) },
          searchParams.get("next"),
        ),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  useEffect(() => {
    const onAuthChanged = (event: Event) => {
      const reason = (event as CustomEvent<{ reason?: string }>).detail?.reason;
      if (reason === "logout") {
        wipeCredentials();
        setMfa(null);
        setPhase("idle");
        setError(null);
      }
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      wipeCredentials();
      setPhase("idle");
      reloadIfRestoredFromBfCache(true);
    };
    window.addEventListener("auth:changed", onAuthChanged);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("auth:changed", onAuthChanged);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    if (!locked) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [locked]);

  useEffect(() => {
    const err = searchParams.get("error");
    if (err !== "login_locked" && err !== "mfa_cooldown") return;
    const secs = parseRetryAfterSeconds(searchParams.get("retryAfterSeconds"));
    if (!secs) return;
    applyLock(secs);
  }, [searchParams]);

  function applyLock(seconds: number) {
    const secs = Math.max(1, seconds);
    setLockedUntilMs(Date.now() + secs * 1000);
    setNowMs(Date.now());
    setError(authLockMessage(t.auth.temporarilyLocked, secs));
  }

  function messageForFailedResponse(res: Response, data: AuthJson, fallback: string): string {
    if (isUnreachableLoginFailure(undefined, res.status)) {
      return t.auth.serverUnreachable;
    }
    const classified = classifyAuthHttpError(res.status, data, res.headers.get("Retry-After"));
    if (classified.kind === "lock") {
      applyLock(classified.retryAfterSeconds);
      return authLockMessage(t.auth.temporarilyLocked, classified.retryAfterSeconds);
    }
    return fallback;
  }

  async function finishLogin(data?: unknown) {
    void offerStorePasswordCredential(identifier, password);
    applyAuthSessionForToken();
    const user = await loadCurrentUser();
    persistAuthPickerLocale(readLocaleFromAuth(data, undefined), setLocale, readLocaleCookie());
    const next = postLoginPath(
      { roles: user?.roles, workspaceId: workspaceIdFromUser(user) },
      searchParams.get("next"),
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = authSubmitHoldMs(reduced);
    if (hold > 0) {
      await new Promise((resolve) => window.setTimeout(resolve, hold));
    }
    window.location.replace(next);
  }

  async function postAuth(path: string, body: unknown): Promise<{ res: Response; data: AuthJson }> {
    const res = await fetch(
      `${API_BASE}${path}`,
      apiSessionInit({
        method: "POST",
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(LOGIN_TIMEOUT_MS),
      }),
    );
    const data = (await res.json().catch(() => ({}))) as AuthJson;
    return { res, data };
  }

  function presentLoginFailure(input: {
    fetchFailed: boolean;
    status?: number;
    body?: AuthJson;
    res?: Response;
  }): void {
    const outcome = interpretLoginAttemptFailure({
      fetchFailed: input.fetchFailed,
      status: input.status,
      body: input.body,
      priorFailures: consecutiveLoginFailures,
    });
    setConsecutiveLoginFailures(consecutiveLoginFailures + 1);
    if (outcome.showCaptcha) setCaptchaNeeded(true);
    setPhase("error");
    if (input.res && input.body) {
      const classified = classifyAuthHttpError(
        input.res.status,
        input.body,
        input.res.headers.get("Retry-After"),
      );
      if (classified.kind === "lock") {
        applyLock(classified.retryAfterSeconds);
        setError(authLockMessage(t.auth.temporarilyLocked, classified.retryAfterSeconds));
        return;
      }
    }
    if (outcome.showCaptcha) {
      setError(t.auth.captchaRequired);
      return;
    }
    if (outcome.unreachable) {
      setError(t.auth.serverUnreachable);
      return;
    }
    if (input.res && input.body) {
      setError(messageForFailedResponse(input.res, input.body, t.auth.loginFailed));
      return;
    }
    setError(t.auth.loginFailed);
  }

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (locked || phase === "pending" || phase === "success") return;
    const body = loginRequestBody(identifier, password);
    if (!body) {
      setPhase("error");
      setError(t.auth.identifierInvalid);
      return;
    }
    setPhase("pending");
    try {
      const { res, data } = await postAuth(
        "/api/auth/login",
        attachCaptchaToken(body, captchaToken),
      );
      if (!res.ok) {
        presentLoginFailure({
          fetchFailed: false,
          status: res.status,
          body: data,
          res,
        });
        return;
      }
      setConsecutiveLoginFailures(0);
      if ((data.mfaRequired || data.challengeId) && data.challengeId && data.method) {
        void offerStorePasswordCredential(identifier, password);
        setMfa({ challengeId: data.challengeId, method: data.method });
        setPhase("idle");
        return;
      }
      setPhase("success");
      await finishLogin(data);
    } catch (err) {
      presentLoginFailure({ fetchFailed: isUnreachableLoginFailure(err) });
    } finally {
      turnstileRef.current?.reset();
    }
  }

  async function onMfa(e: FormEvent) {
    e.preventDefault();
    if (!mfa || locked || phase === "pending" || phase === "success") return;
    setError(null);
    setPhase("pending");
    try {
      const { res, data } = await postAuth("/api/auth/mfa/verify", {
        challengeId: mfa.challengeId,
        code: mfaCode.trim(),
      });
      if (!res.ok) throw new Error(messageForFailedResponse(res, data, t.auth.mfaFailed));
      setPhase("success");
      await finishLogin(data);
    } catch (err) {
      const message = isUnreachableLoginFailure(err)
        ? t.auth.serverUnreachable
        : err instanceof Error
          ? err.message
          : t.auth.mfaFailed;
      setPhase("error");
      setError(message);
    }
  }

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      <p className="section-label">bookslot.online</p>
      <h1 className="section-title mt-2">{t.auth.loginTitle}</h1>

      <form
        className="mt-8 space-y-5"
        method="post"
        action="/auth/login"
        autoComplete={LOGIN_FORM_AUTOCOMPLETE}
        onSubmit={mfa ? onMfa : onLogin}
        suppressHydrationWarning
      >
        <div hidden={Boolean(mfa)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium" htmlFor="login-username">
              {t.auth.identifier}
            </label>
            <input
              id="login-username"
              className="field-control focus-ring mt-1.5"
              value={identifier}
              onChange={(ev) => {
                setIdentifier(ev.target.value);
                if (phase === "error") setPhase("idle");
              }}
              {...LOGIN_IDENTIFIER_FIELD}
              inputMode={identifierInputMode(identifier)}
              placeholder={t.auth.identifierPlaceholder}
              suppressHydrationWarning
            />
          </div>
          <AuthPasswordInput
            id="login-password"
            label={t.auth.password}
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (phase === "error") setPhase("idle");
            }}
            showPasswordLabel={t.auth.passwordShow}
            hidePasswordLabel={t.auth.passwordHide}
            name={LOGIN_PASSWORD_FIELD.name}
            autoComplete={LOGIN_PASSWORD_FIELD.autoComplete}
          />
          {!mfa && captchaNeeded ? (
            <LoginTurnstile ref={turnstileRef} action={TURNSTILE_LOGIN_ACTION} onToken={setCaptchaToken} />
          ) : null}
          {!mfa && error ? (
            <p className="text-sm text-[var(--danger)]" role="alert">
              {error}
            </p>
          ) : null}
          {!mfa ? (
            <>
              <AuthSubmitButton
                phase={locked ? "idle" : phase}
                labels={loginLabels}
                disabled={locked || (captchaNeeded && !captchaToken)}
              />
              <p className="text-center text-sm">
                <Link href="/auth/forgot" className="font-medium text-[var(--accent)] underline-offset-4 hover:underline">
                  {t.auth.forgotPassword}
                </Link>
              </p>
              <p className="text-center text-sm text-muted-foreground">
                <Link
                  href={`/auth/register?next=${encodeURIComponent(safeNextPath(searchParams.get("next"), "/admin/calendar"))}`}
                  className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
                >
                  {t.auth.registerLink}
                </Link>
              </p>
            </>
          ) : null}
        </div>
        {mfa ? (
          <>
            <p className="text-sm text-muted-foreground">{t.auth.mfaTitle}</p>
            <input
              name="one-time-code"
              className="field-control focus-ring tracking-[0.35em]"
              value={mfaCode}
              onChange={(ev) => {
                setMfaCode(ev.target.value);
                if (phase === "error") setPhase("idle");
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              suppressHydrationWarning
            />
            {error ? (
              <p className="text-sm text-[var(--danger)]" role="alert">
                {error}
              </p>
            ) : null}
            <AuthSubmitButton phase={locked ? "idle" : phase} labels={mfaLabels} disabled={locked} />
          </>
        ) : null}
      </form>
    </section>
  );
}
