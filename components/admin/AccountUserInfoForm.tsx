"use client";

import { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { requiresEmailChangeStepUp } from "@/lib/auth/jwtRoles";
import { buildUserProfileUpdate, phoneChangePurpose } from "@/lib/users/buildUserProfileUpdate";
import { fetchCurrentUser, isAccountSaveEnabled, updateCurrentUser } from "@/lib/users/meApi";
import { AccountContactVerify, type AccountContactChannel } from "./AccountContactVerify";

export function AccountUserInfoForm() {
  const t = useBookslotTranslation();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [savedPhone, setSavedPhone] = useState("");
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [contactSaving, setContactSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [verifyChannel, setVerifyChannel] = useState<AccountContactChannel | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchCurrentUser()
      .then((u) => {
        if (cancelled) return;
        setFirstName(u.firstName || "");
        setLastName(u.lastName || "");
        setSavedEmail(u.email || "");
        setSavedPhone(u.phone || "");
        setRoles(u.roles ?? []);
        setProfileLoaded(true);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : t.account.loadFailed);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t.account.loadFailed]);

  const saveNames = async () => {
    if (!profileLoaded) return;
    setSaving(true);
    setError(null);
    setOk(null);
    try {
      await updateCurrentUser(
        buildUserProfileUpdate({
          firstName,
          lastName,
          savedEmail,
          email: savedEmail,
          savedPhone,
          phone: savedPhone,
          roles,
        }),
      );
      setOk(t.account.saved);
      window.setTimeout(() => setOk(null), 1600);
      window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "profile-updated" } }));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t.account.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const saveVerifiedContact = async (
    channel: AccountContactChannel,
    value: string,
    verificationToken: string,
    stepUp?: { currentPassword?: string; mfaCode?: string },
  ) => {
    setContactSaving(true);
    setError(null);
    try {
      const payload = buildUserProfileUpdate({
        firstName,
        lastName,
        savedEmail,
        email: channel === "email" ? value : savedEmail,
        emailVerificationToken: channel === "email" ? verificationToken : undefined,
        savedPhone,
        phone: channel === "phone" ? value : savedPhone,
        phoneVerificationToken: channel === "phone" ? verificationToken : undefined,
        roles,
        currentPassword: stepUp?.currentPassword,
        mfaCode: stepUp?.mfaCode,
      });
      await updateCurrentUser(payload);
      if (channel === "email") setSavedEmail(value);
      else setSavedPhone(value);
      setVerifyChannel(null);
      setOk(t.account.saved);
      window.setTimeout(() => setOk(null), 1600);
      window.dispatchEvent(
        new CustomEvent("auth:changed", {
          detail: { reason: channel === "email" ? "email-updated" : "phone-updated" },
        }),
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t.account.saveFailed);
    } finally {
      setContactSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-foreground/70">{t.account.loading}</p>;
  }

  const actionsEnabled = isAccountSaveEnabled({ profileLoaded, saving, contactSaving });

  return (
    <div className="glass-panel space-y-5 rounded-2xl p-6">
      <h2 className="text-xl font-semibold">{t.account.userInformation}</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          {t.account.firstName}
          <input
            className="field-control focus-ring mt-1 w-full"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            autoComplete="given-name"
          />
        </label>
        <label className="block text-sm">
          {t.account.lastName}
          <input
            className="field-control focus-ring mt-1 w-full"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            autoComplete="family-name"
          />
        </label>
      </div>

      <ContactRow
        icon={Mail}
        label={t.account.emailAddress}
        value={savedEmail}
        addLabel={t.account.addEmail}
        changeLabel={t.account.changeEmail}
        disabled={!actionsEnabled}
        onChange={() => setVerifyChannel("email")}
      />
      <ContactRow
        icon={Phone}
        label={t.account.phoneNumber}
        value={savedPhone}
        addLabel={t.account.addPhone}
        changeLabel={t.account.changePhone}
        disabled={!actionsEnabled}
        onChange={() => setVerifyChannel("phone")}
      />

      {verifyChannel ? (
        <AccountContactVerify
          channel={verifyChannel}
          phonePurpose={phoneChangePurpose(savedPhone)}
          currentEmail={savedEmail}
          currentPhone={savedPhone}
          requireEmailStepUp={requiresEmailChangeStepUp(roles)}
          onCancel={() => setVerifyChannel(null)}
          onVerified={({ value, verificationToken, currentPassword, mfaCode }) =>
            saveVerifiedContact(verifyChannel, value, verificationToken, { currentPassword, mfaCode })
          }
        />
      ) : null}

      <div className="flex flex-col items-start gap-2 pt-1">
        <button
          type="button"
          className="btn-primary focus-ring min-w-[7rem] px-5 disabled:opacity-60"
          disabled={!actionsEnabled}
          onClick={() => void saveNames()}
        >
          {saving ? t.account.saving : t.common.save}
        </button>
        {ok ? <p className="text-sm text-emerald-600">{ok}</p> : null}
        {error ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function ContactRow({
  icon: Icon,
  label,
  value,
  addLabel,
  changeLabel,
  disabled,
  onChange,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
  addLabel: string;
  changeLabel: string;
  disabled: boolean;
  onChange: () => void;
}) {
  const hasValue = value.trim().length > 0;
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="flex items-center gap-2 text-sm">
          <Icon className="size-4 opacity-70" strokeWidth={1.75} aria-hidden />
          {label}
        </p>
        <p className="mt-1 text-sm text-foreground/80">{hasValue ? value : "—"}</p>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onChange}
        className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline disabled:opacity-40"
      >
        {hasValue ? changeLabel : addLabel}
      </button>
    </div>
  );
}
