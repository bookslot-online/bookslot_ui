"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { confirmPasswordReset } from "@/lib/auth/passwordResetApi";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function ResetPasswordForm() {
  const t = useBookslotTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError(t.auth.invalidResetToken);
      return;
    }
    if (password.length < 8) {
      setError(t.auth.passwordTooShort);
      return;
    }
    if (password !== confirm) {
      setError(t.auth.passwordsDontMatch);
      return;
    }
    setPending(true);
    try {
      await confirmPasswordReset(token, password);
      setDone(true);
      window.setTimeout(() => router.replace("/auth/login"), 1200);
    } catch {
      setError(t.auth.resetFailed);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      <p className="section-label">bookslot.online</p>
      <h1 className="section-title mt-2">{t.auth.resetTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t.auth.resetSubtitle}</p>

      {!token ? (
        <p className="mt-8 text-sm text-[var(--danger)]">{t.auth.invalidResetToken}</p>
      ) : done ? (
        <div className="mt-8 space-y-4">
          <p className="text-sm font-medium">{t.auth.passwordChanged}</p>
          <p className="text-sm text-muted-foreground">{t.auth.passwordChangedHint}</p>
          <Link href="/auth/login" className="btn-primary focus-ring inline-flex w-full justify-center">
            {t.auth.backToLogin}
          </Link>
        </div>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={(e) => void onSubmit(e)}>
          <label className="block text-sm font-medium">
            {t.auth.newPassword}
            <input
              type="password"
              className="field-control focus-ring mt-1.5"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <label className="block text-sm font-medium">
            {t.auth.confirmPassword}
            <input
              type="password"
              className="field-control focus-ring mt-1.5"
              value={confirm}
              onChange={(ev) => setConfirm(ev.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
          <button type="submit" disabled={pending} className="btn-primary focus-ring w-full">
            {pending ? t.auth.sending : t.auth.changePassword}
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
