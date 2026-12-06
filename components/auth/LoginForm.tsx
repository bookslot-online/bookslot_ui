"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { applyAuthSessionForToken } from "@/lib/auth/authSession";
import { readLocaleFromAuth } from "@/lib/auth/jwtWorkspace";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { persistAuthPickerLocale } from "@/lib/i18n/detectPreferredLocale";
import { readLocaleCookie } from "@/lib/i18n/localeCookie";
import { identifierInputMode, loginRequestBody } from "@/lib/auth/loginIdentifier";
import { hasPlatformAdminAccess } from "@/lib/auth/jwtRoles";
import { readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { getApiBase } from "@/lib/apiBase";
import { AuthPasswordInput } from "@/components/auth/AuthPasswordInput";

const API_BASE = getApiBase();

type MfaChallenge = { challengeId: string; method: string };

export function LoginForm() {
  const t = useBookslotTranslation();
  const { setLocale } = useAppLocale();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [mfa, setMfa] = useState<MfaChallenge | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  async function finishLogin(accessToken: string, data?: unknown) {
    applyAuthSessionForToken(accessToken);
    persistAuthPickerLocale(readLocaleFromAuth(data, accessToken), setLocale, readLocaleCookie());
    const fallback =
      hasPlatformAdminAccess(accessToken) && !readWorkspaceIdFromToken(accessToken)
        ? "/admin/platform/sites"
        : "/admin/calendar";
    window.location.replace(safeNextPath(searchParams.get("next"), fallback));
  }

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const body = loginRequestBody(identifier, password);
    if (!body) {
      setError(t.auth.identifierInvalid);
      return;
    }
    setPending(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as {
        accessToken?: string;
        locale?: string;
        user?: { locale?: string };
        challengeId?: string;
        method?: string;
        mfaRequired?: boolean;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(t.auth.loginFailed);
      }
      if ((data.mfaRequired || data.challengeId) && data.challengeId && data.method) {
        setMfa({ challengeId: data.challengeId, method: data.method });
        return;
      }
      if (!data.accessToken) throw new Error(t.auth.loginFailed);
      await finishLogin(data.accessToken, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.loginFailed);
    } finally {
      setPending(false);
    }
  }

  async function onMfa(e: FormEvent) {
    e.preventDefault();
    if (!mfa) return;
    setError(null);
    setPending(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/mfa/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: mfa.challengeId, code: mfaCode.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        accessToken?: string;
        locale?: string;
        user?: { locale?: string };
        message?: string;
      };
      if (!res.ok) throw new Error(t.auth.mfaFailed);
      if (!data.accessToken) throw new Error(t.auth.loginFailed);
      await finishLogin(data.accessToken, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.mfaFailed);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      <p className="section-label">bookslot.online</p>
      <h1 className="section-title mt-2">{t.auth.loginTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t.auth.loginSubtitle}</p>

      {!mfa ? (
        <form className="mt-8 space-y-5" onSubmit={onLogin} suppressHydrationWarning>
          <div>
            <label className="block text-sm font-medium">
              {t.auth.identifier}
              <input
                className="field-control focus-ring mt-1.5"
                value={identifier}
                onChange={(ev) => setIdentifier(ev.target.value)}
                autoComplete="username"
                inputMode={identifierInputMode(identifier)}
                placeholder={t.auth.identifierPlaceholder}
                suppressHydrationWarning
              />
            </label>
            <p className="mt-1.5 text-sm text-muted-foreground">{t.auth.identifierHint}</p>
          </div>
          <AuthPasswordInput
            label={t.auth.password}
            value={password}
            onChange={setPassword}
            showPasswordLabel={t.auth.passwordShow}
            hidePasswordLabel={t.auth.passwordHide}
            autoComplete="current-password"
          />
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          <button type="submit" disabled={pending} className="btn-primary focus-ring w-full">
            {pending ? "…" : t.auth.submit}
          </button>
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
        </form>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={onMfa}>
          <p className="text-sm text-muted-foreground">{t.auth.mfaTitle}</p>
          <input
            className="field-control focus-ring tracking-[0.35em]"
            value={mfaCode}
            onChange={(ev) => setMfaCode(ev.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            suppressHydrationWarning
          />
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          <button type="submit" disabled={pending} className="btn-primary focus-ring w-full">
            {pending ? "…" : t.auth.mfaSubmit}
          </button>
        </form>
      )}
    </section>
  );
}