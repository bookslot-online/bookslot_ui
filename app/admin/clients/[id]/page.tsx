"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { isAuthRedirectError } from "@/lib/api";
import { navigateDocument } from "@/lib/admin/adminDocumentNav";
import { ClientLanguageSelect } from "@/components/admin/ClientLanguageSelect";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { eventStatusLabel } from "@/lib/bookslot/eventStatus";
import { eventPillClass } from "@/lib/csp/styleClasses";
import { formatDurationForLocale } from "@/lib/bookslot/formatDuration";
import { formatMinorUnits } from "@/lib/bookslot/localized";
import { mapPatronAdminError } from "@/lib/bookslot/mapPatronAdminError";
import { clientLanguageLabel } from "@/lib/bookslot/clientLanguage";
import { formatPatronDisplayName } from "@/lib/bookslot/patronDisplay";
import { formatPatronVisitWhen, patronVisitServiceTitle } from "@/lib/bookslot/patronVisitDetails";
import { deletePatron, fetchPatron, fetchPatronReservations, patchPatron, type PatronAdminDto } from "@/lib/bookslot/patronsAdminApi";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { normalizeAppLocale } from "@/lib/i18n/locales";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export default function AdminClientDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const dateLocale = intlLocale(locale);
  const [patron, setPatron] = useState<PatronAdminDto | null>(null);
  const [visits, setVisits] = useState<ReservationPublicDto[]>([]);
  const [note, setNote] = useState("");
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [clientLocale, setClientLocale] = useState(locale);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchPatron(id), fetchPatronReservations(id)])
      .then(([p, r]) => {
        setPatron(p);
        setGivenName(p.givenName);
        setFamilyName(p.familyName ?? "");
        setPhone(p.phoneE164);
        setEmail(p.email ?? "");
        setClientLocale(normalizeAppLocale(p.locale || locale));
        setNote(p.note ?? "");
        setVisits(r);
      })
      .catch((e: Error) => {
        if (isAuthRedirectError(e)) return;
        setError(e.message);
      });
  }, [id]);

  async function saveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSaved(false);
    setPending(true);
    try {
      const p = await patchPatron(id, {
        givenName: givenName.trim(),
        familyName: familyName.trim(),
        phoneE164: phone.trim(),
        email: email.trim(),
        locale: clientLocale,
        note: note.trim(),
      });
      setPatron(p);
      setSaved(true);
    } catch (err) {
      if (isAuthRedirectError(err)) return;
      setError(err instanceof Error ? mapPatronAdminError(err.message, t.admin) : "save_failed");
    } finally {
      setPending(false);
    }
  }

  async function confirmDelete() {
    if (!id) return;
    setDeletePending(true);
    try {
      await deletePatron(id);
      navigateDocument("/admin/clients");
    } catch (err) {
      if (isAuthRedirectError(err)) return;
      setError(err instanceof Error ? err.message : "delete_failed");
      setDeleteOpen(false);
    } finally {
      setDeletePending(false);
    }
  }

  if (!patron && !error) {
    return <p className="text-sm text-muted-foreground">{t.account.loading}</p>;
  }

  const visitHistory = visits.filter((v) => v.status !== "BLOCKED");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <a href="/admin/clients" className="inline-flex min-h-11 items-center text-base text-[var(--accent)] hover:underline md:text-sm">
        ← {t.admin.backToClients}
      </a>
      {patron && (
        <>
          <h1 className="section-title">
            {formatPatronDisplayName(patron.givenName, patron.familyName)}
          </h1>
          <p className="text-base text-muted-foreground md:text-sm">{patron.phoneE164}</p>
          {patron.email ? <p className="text-sm text-muted-foreground">{patron.email}</p> : null}
          {clientLanguageLabel(patron.locale) ? (
            <p className="text-sm text-muted-foreground">{clientLanguageLabel(patron.locale)}</p>
          ) : null}
        </>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">{t.admin.noteSaved}</p>}
      <form onSubmit={(ev) => void saveNote(ev)} className="glass-panel grid gap-3 rounded-2xl p-5 sm:grid-cols-2">
        <label className="text-sm">
          {t.admin.givenName}
          <input
            className="field-control mt-1"
            value={givenName}
            onChange={(e) => setGivenName(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          {t.admin.familyName}
          <input
            className="field-control mt-1"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
          />
        </label>
        <label className="text-sm sm:col-span-2">
          {t.admin.phone}
          <input
            className="field-control mt-1"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            required
          />
        </label>
        <ClientLanguageSelect
          label={t.admin.clientLanguage}
          value={clientLocale}
          onChange={setClientLocale}
        />
        <label className="text-sm sm:col-span-2">
          {t.admin.email}
          <input
            className="field-control mt-1"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          {t.admin.clientNote}
          <textarea
            className="field-control mt-1"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button type="submit" disabled={pending} className="btn-primary min-h-11 w-full disabled:opacity-50 sm:w-auto">
            {pending ? "…" : t.admin.saveClient}
          </button>
          <button
            type="button"
            className="btn-ghost min-h-11 text-red-600"
            onClick={() => setDeleteOpen(true)}
          >
            {t.admin.delete}
          </button>
        </div>
      </form>
      <section>
        <h2 className="mb-3 font-medium">{t.admin.visitsHistory}</h2>
        <ul className="space-y-2 text-base md:text-sm">
          {visitHistory.map((v) => {
              const service = patronVisitServiceTitle(v.treatmentSnapshot, locale);
              const duration = v.treatmentSnapshot?.durationMinutes;
              const price =
                v.treatmentSnapshot?.priceMinorUnits != null
                  ? formatMinorUnits(
                      v.treatmentSnapshot.priceMinorUnits,
                      v.treatmentSnapshot.currency,
                      dateLocale,
                    )
                  : "";
              const meta = [
                duration ? formatDurationForLocale(duration, locale) : "",
                price,
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <li key={v.id} className="glass-panel space-y-1 rounded-xl px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-medium">{service || "—"}</p>
                    <span className={eventPillClass(v.status)}>{eventStatusLabel(v.status, t.admin)}</span>
                  </div>
                  <p className="text-muted-foreground">
                    {formatPatronVisitWhen(v.startsAt, duration, dateLocale)}
                  </p>
                  {meta ? <p className="text-sm text-muted-foreground">{meta}</p> : null}
                </li>
              );
            })}
          {visitHistory.length === 0 && (
            <li className="text-muted-foreground">{t.admin.noReservations}</li>
          )}
        </ul>
      </section>
      <ConfirmDialog
        open={deleteOpen}
        title={t.admin.deleteClientConfirm}
        confirmLabel={t.admin.delete}
        cancelLabel={t.common.cancel}
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deletePending) setDeleteOpen(false);
        }}
      />
    </div>
  );
}
