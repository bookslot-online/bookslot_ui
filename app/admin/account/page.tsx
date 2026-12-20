"use client";

import { useState } from "react";
import { AccountUserInfoForm } from "@/components/admin/AccountUserInfoForm";
import { MfaSecurityPanel } from "@/components/admin/MfaSecurityPanel";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { phoneSetupStrings } from "@/lib/i18n/phone-setup-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { phoneSetupGuideHref } from "@/lib/bookslot/phoneSetup";
import { clearAllAuthSessions } from "@/lib/auth/authSession";
import { rememberCurrentUser } from "@/lib/auth/currentWorkspace";
import { afterDeleteAccountFailure } from "@/lib/users/deleteAccountDialogState";
import { deleteMe } from "@/lib/users/deleteMeApi";

export default function AdminAccountPage() {
  const t = useBookslotTranslation();
  const { locale } = useAppLocale();
  const menu = platformStrings(locale);
  const guide = phoneSetupStrings(locale);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const onConfirmDelete = async () => {
    setPending(true);
    setDeleteError(null);
    try {
      await deleteMe();
      rememberCurrentUser(null);
      clearAllAuthSessions();
      window.location.replace("/");
    } catch (e: unknown) {
      const next = afterDeleteAccountFailure(
        e instanceof Error ? e.message : t.account.deleteAccountFailed,
      );
      setPending(next.pending);
      setConfirmOpen(next.confirmOpen);
      setDeleteError(next.deleteError);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">{menu.menuAccount}</h1>
      <p className="sr-only">{t.account.userInformation}</p>
      <AccountUserInfoForm />
      <MfaSecurityPanel />
      <section className="glass-panel space-y-3 rounded-2xl p-6">
        <h2 className="text-xl font-semibold">{guide.accountCardTitle}</h2>
        <p className="text-sm text-muted-foreground">{guide.accountCardBody}</p>
        <a href={phoneSetupGuideHref()} className="btn-primary focus-ring inline-flex min-h-11 items-center">
          {guide.accountCardCta}
        </a>
      </section>
      <section className="glass-panel space-y-3 rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-[var(--danger)]">{t.account.deleteAccount}</h2>
        <p className="text-sm text-muted-foreground">{t.account.deleteAccountBody}</p>
        {deleteError ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {deleteError}
          </p>
        ) : null}
        <button type="button" className="btn-danger focus-ring" onClick={() => setConfirmOpen(true)}>
          {t.account.deleteAccount}
        </button>
      </section>
      <ConfirmDialog
        open={confirmOpen}
        title={t.account.deleteAccount}
        body={t.account.deleteAccountBody}
        confirmLabel={t.account.deleteAccount}
        cancelLabel={t.common.cancel}
        pending={pending}
        onConfirm={() => void onConfirmDelete()}
        onCancel={() => {
          if (!pending) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
