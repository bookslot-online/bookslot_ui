"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { UserPlus } from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { applyAuthSessionForToken } from "@/lib/auth/authSession";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { clearOnboardingUiStep } from "@/lib/bookslot/onboardingStep";
import { isPlausiblePhone } from "@/lib/auth/isPlausiblePhone";
import { loginFromEmail } from "@/lib/auth/loginFromEmail";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { clampOnboardingLocale, onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { setLocaleCookie } from "@/lib/i18n/localeCookie";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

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
    if (code.includes("LOGIN_TAKEN")) return copy.loginTaken;
    return copy.registerFailed;
  }
  return copy.networkError;
}

function LocaleSwitch({ locale }: { locale: "uk" | "en" }) {
  const router = useRouter();
  return (
    <div className="control-pill" role="group" aria-label={locale === "uk" ? "Мова" : "Language"}>
      {(
        [
          { id: "uk" as const, label: "UA" },
          { id: "en" as const, label: "EN" },
        ] as const
      ).map((option) => (
        <button
          key={option.id}
          type="button"
          className="focus-ring cursor-pointer"
          data-active={locale === option.id}
          aria-pressed={locale === option.id}
          onClick={() => {
            if (option.id === locale) return;
            setLocaleCookie(option.id);
            router.refresh();
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function RegisterForm() {
  const { locale } = useAppLocale();
  const lang = clampOnboardingLocale(locale);
  const copy = onboardingStrings(lang);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!firstName.trim() || !lastName.trim()) {
      setError(copy.nameRequired);
      return;
    }
    if (password.length < 8) {
      setError(copy.passwordTooShort);
      return;
    }
    if (!isPlausiblePhone(phone)) {
      setError(copy.phoneInvalid);
      return;
    }
    setPending(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login: loginFromEmail(email.trim()),
          email: email.trim(),
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        accessToken?: string;
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        throw new ApiRequestError(JSON.stringify(data), res.status);
      }
      if (!data.accessToken) throw new Error("missing_token");
      clearOnboardingUiStep();
      applyAuthSessionForToken(data.accessToken);
      router.replace(safeNextPath(searchParams.get("next")));
    } catch (err) {
      setError(registerErrorMessage(err, copy));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      <div className="flex items-start justify-between gap-4">
        <p className="section-label">bookslot.online</p>
        <LocaleSwitch locale={lang} />
      </div>
      <h1 className="section-title mt-2">{copy.registerTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{copy.registerSubtitle}</p>

      <form className="mt-8 space-y-4" onSubmit={(ev) => void onSubmit(ev)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            {copy.firstName}
            <input
              className="field-control focus-ring mt-2"
              value={firstName}
              onChange={(ev) => setFirstName(ev.target.value)}
              autoComplete="given-name"
              required
            />
          </label>
          <label className="block text-sm font-medium">
            {copy.lastName}
            <input
              className="field-control focus-ring mt-2"
              value={lastName}
              onChange={(ev) => setLastName(ev.target.value)}
              autoComplete="family-name"
              required
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          {copy.email}
          <input
            type="email"
            className="field-control focus-ring mt-2"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="block text-sm font-medium">
          {copy.phone}
          <input
            type="tel"
            className="field-control focus-ring mt-2"
            value={phone}
            onChange={(ev) => setPhone(ev.target.value)}
            autoComplete="tel"
            required
          />
        </label>
        <label className="block text-sm font-medium">
          {copy.password}
          <input
            type="password"
            className="field-control focus-ring mt-2"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        {error ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn-primary focus-ring w-full" disabled={pending} aria-busy={pending}>
          <UserPlus className="size-4" aria-hidden />
          {copy.registerSubmit}
        </button>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/auth/login" className="font-medium text-[var(--accent)] underline-offset-4 hover:underline">
            {copy.loginLink}
          </Link>
        </p>
      </form>
    </section>
  );
}
