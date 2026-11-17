"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { applyAuthSessionForToken } from "@/lib/auth/authSession";
import { readLocaleFromAuth } from "@/lib/auth/jwtWorkspace";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { persistAuthPickerLocale } from "@/lib/i18n/detectPreferredLocale";
import { readLocaleCookie } from "@/lib/i18n/localeCookie";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

type MfaChallenge = { challengeId: string; method: string };

export function LoginForm() {
  const t = useBookslotTranslation();
  const { setLocale } = useAppLocale();
  const router = useRouter();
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
    const next = searchParams.get("next") || "/admin/calendar";
    router.replace(next.startsWith("/") ? next : "/admin/calendar");
  }

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const body = identifier.includes("@")
        ? { email: identifier.trim(), password }
        : { login: identifier.trim(), password };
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
        throw new Error(data.message || "Neplatné přihlašovací údaje");
      }
      if ((data.mfaRequired || data.challengeId) && data.challengeId && data.method) {
        setMfa({ challengeId: data.challengeId, method: data.method });
        return;
      }
      if (!data.accessToken) throw new Error("Chybí access token");
      await finishLogin(data.accessToken, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chyba přihlášení");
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
      if (!res.ok) throw new Error(data.message || "Neplatný MFA kód");
      if (!data.accessToken) throw new Error("Chybí access token");
      await finishLogin(data.accessToken, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "MFA selhalo");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      <div className="flex items-start justify-between gap-4">
        <p className="section-label">bookslot.online</p>
        <AccountMenu />
      </div>
      <h1 className="section-title mt-2">{t.auth.loginTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t.auth.loginSubtitle}</p>

      {!mfa ? (
        <form className="mt-8 space-y-5" onSubmit={onLogin}>
          <label className="block text-sm font-medium">
            {t.auth.identifier}
            <input
              className="field-control focus-ring mt-1.5"
              value={identifier}
              onChange={(ev) => setIdentifier(ev.target.value)}
              autoComplete="username"
            />
          </label>
          <label className="block text-sm font-medium">
            {t.auth.password}
            <input
              type="password"
              className="field-control focus-ring mt-1.5"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              autoComplete="current-password"
            />
          </label>
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          <button type="submit" disabled={pending} className="btn-primary focus-ring w-full">
            {pending ? "…" : t.auth.submit}
          </button>
          <p className="text-center text-sm text-muted-foreground">
            <Link href="/auth/register" className="font-medium text-[var(--accent)] underline-offset-4 hover:underline">
              {t.auth.registerLink}
            </Link>
          </p>
        </form>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={onMfa}>
          <p className="text-sm text-muted-foreground">
            MFA ({mfa.method}) — zadejte kód
          </p>
          <input
            className="field-control focus-ring tracking-[0.35em]"
            value={mfaCode}
            onChange={(ev) => setMfaCode(ev.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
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