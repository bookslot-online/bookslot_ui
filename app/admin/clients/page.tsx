"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { ClientLanguageSelect } from "@/components/admin/ClientLanguageSelect";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { useAdminPatrons } from "@/lib/bookslot/hooks/useAdminPatrons";
import {
  createPatron,
  deletePatron,
  fetchPatrons,
  patchPatron,
  type PatronAdminDto,
} from "@/lib/bookslot/patronsAdminApi";
import { mapPatronAdminError } from "@/lib/bookslot/mapPatronAdminError";
import { clientLanguageLabel } from "@/lib/bookslot/clientLanguage";
import { formatPatronDisplayName } from "@/lib/bookslot/patronDisplay";
import { formatPatronVisitSummary } from "@/lib/bookslot/patronVisitSummary";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { normalizeAppLocale } from "@/lib/i18n/locales";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const EMPTY_FIELDS = { givenName: "", familyName: "", phone: "", email: "", note: "" };

export default function AdminClientsPage() {
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const t = useBookslotTranslation();
  const { locale } = useAppLocale();
  const dateLocale = intlLocale(locale);
  const patronsQuery = useAdminPatrons(workspaceId);
  const [items, setItems] = useState<PatronAdminDto[]>(() => patronsQuery.data ?? []);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<PatronAdminDto | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FIELDS, locale });
  const [staffConsent, setStaffConsent] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const reload = useCallback(() => {
    return fetchPatrons(workspaceId)
      .then(setItems)
      .catch((e: Error) => {
        if (isAuthRedirectError(e)) return;
        setError(e.message);
      });
  }, [workspaceId]);

  useLayoutEffect(() => {
    if (patronsQuery.data) setItems(patronsQuery.data);
  }, [patronsQuery.data]);

  function startEdit(patron: PatronAdminDto) {
    setEditing(patron);
    setForm({
      givenName: patron.givenName,
      familyName: patron.familyName ?? "",
      phone: patron.phoneE164,
      email: patron.email ?? "",
      note: patron.note ?? "",
      locale: normalizeAppLocale(patron.locale || locale),
    });
    setStaffConsent(false);
    setError(null);
  }

  function resetEditor() {
    setEditing(null);
    setForm({ ...EMPTY_FIELDS, locale });
    setStaffConsent(false);
  }

  async function saveClient(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const body = {
        givenName: form.givenName.trim(),
        familyName: form.familyName.trim(),
        phoneE164: form.phone.trim(),
        email: form.email.trim(),
        note: form.note.trim(),
        locale: form.locale,
      };
      if (editing) {
        await patchPatron(editing.id, body);
      } else {
        if (!staffConsent) return;
        await createPatron({
          workspaceId,
          ...body,
          staffAttestedConsentAt: new Date().toISOString(),
        });
      }
      resetEditor();
      await reload();
    } catch (err) {
      if (isAuthRedirectError(err)) return;
      setError(err instanceof Error ? mapPatronAdminError(err.message, t.admin) : "save_failed");
    } finally {
      setPending(false);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setError(null);
    setDeletePending(true);
    try {
      await deletePatron(deleteId);
      if (editing?.id === deleteId) resetEditor();
      setDeleteId(null);
      await reload();
    } catch (err) {
      if (isAuthRedirectError(err)) return;
      setError(err instanceof Error ? err.message : "delete_failed");
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="section-title hidden md:block">{t.admin.clients}</h1>
        <p className="mt-1 text-sm text-muted-foreground md:mt-1">{t.admin.clientsLead}</p>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <form onSubmit={(ev) => void saveClient(ev)} className="glass-panel grid gap-3 rounded-2xl p-5 sm:grid-cols-3">
        <label className="text-sm">
          {t.admin.givenName}
          <input
            className="field-control mt-1"
            value={form.givenName}
            onChange={(e) => setForm((f) => ({ ...f, givenName: e.target.value }))}
            autoComplete="given-name"
            required
          />
        </label>
        <label className="text-sm">
          {t.admin.familyName}
          <input
            className="field-control mt-1"
            value={form.familyName}
            onChange={(e) => setForm((f) => ({ ...f, familyName: e.target.value }))}
            autoComplete="family-name"
          />
        </label>
        <label className="text-sm">
          {t.admin.phone}
          <input
            className="field-control mt-1"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            autoComplete="tel"
            inputMode="tel"
            required
          />
        </label>
        <ClientLanguageSelect
          label={t.admin.clientLanguage}
          value={form.locale}
          onChange={(next) => setForm((f) => ({ ...f, locale: next }))}
        />
        <label className="text-sm sm:col-span-3">
          {t.admin.email}
          <input
            className="field-control mt-1"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            autoComplete="email"
            type="email"
          />
        </label>
        <label className="text-sm sm:col-span-3">
          {t.admin.clientNote}
          <textarea
            rows={2}
            className="field-control mt-1"
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          />
        </label>
        {!editing ? (
          <div className="sm:col-span-3">
            <ConsentCheckbox id="admin-client-consent" checked={staffConsent} onChange={setStaffConsent}>
              {t.admin.clientConsent}
            </ConsentCheckbox>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2 sm:col-span-3">
          <button
            type="submit"
            disabled={pending || (!editing && !staffConsent)}
            className="btn-primary min-h-11 w-full disabled:opacity-50 sm:w-auto"
          >
            {pending ? "…" : editing ? t.admin.saveClient : t.admin.addClient}
          </button>
          {editing ? (
            <button type="button" className="btn-ghost" onClick={resetEditor}>
              {t.common.cancel}
            </button>
          ) : null}
        </div>
      </form>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.admin.noClients}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((p) => (
            <li key={p.id} className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3.5 text-base">
              <a href={`/admin/clients/${p.id}`} className="min-w-0 flex-1 hover:text-[var(--accent)]">
                <span className="font-semibold tracking-tight">
                  {formatPatronDisplayName(p.givenName, p.familyName)}
                </span>
                <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                  {formatPatronVisitSummary({
                    visitCount: p.visitCount ?? 0,
                    lastVisitAt: p.lastVisitAt,
                    nextVisitAt: p.nextVisitAt,
                    locale: dateLocale,
                    copy: {
                      noVisits: t.admin.noVisits,
                      visits: t.admin.visits,
                      lastVisit: t.admin.lastVisit,
                      nextVisit: t.admin.nextVisit,
                    },
                  })}
                </span>
                {clientLanguageLabel(p.locale) ? (
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                    {clientLanguageLabel(p.locale)}
                  </span>
                ) : null}
                {p.note ? <span className="mt-0.5 block truncate text-sm text-muted-foreground">{p.note}</span> : null}
                <span className="mt-0.5 block text-muted-foreground sm:hidden">{p.phoneE164}</span>
              </a>
              <span className="hidden text-muted-foreground sm:inline">{p.phoneE164}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="btn-ghost grid size-11 place-items-center"
                  aria-label={t.admin.editClient}
                  onClick={() => startEdit(p)}
                >
                  <Pencil className="size-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  className="btn-ghost grid size-11 place-items-center text-red-600"
                  aria-label={t.admin.delete}
                  onClick={() => setDeleteId(p.id)}
                >
                  <Trash2 className="size-4" strokeWidth={1.75} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={deleteId != null}
        title={t.admin.deleteClientConfirm}
        confirmLabel={t.admin.delete}
        cancelLabel={t.common.cancel}
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deletePending) setDeleteId(null);
        }}
      />
    </div>
  );
}
