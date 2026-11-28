"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { normalizeCurrency } from "@/lib/bookslot/currency";
import { putOnboardingTreatments } from "@/lib/bookslot/onboardingApi";
import {
  draftsFromAdminTreatments,
  isCompleteOnboardingTreatment,
  toOnboardingTreatments,
  type OnboardingTreatmentDraft,
  type OnboardingTreatmentPayload,
} from "@/lib/bookslot/onboardingTreatments";
import { issuePlatformClaimToken, publishPlatformWorkspace } from "@/lib/bookslot/platformWorkspaceApi";
import { fetchAdminTreatments } from "@/lib/bookslot/treatmentsAdminApi";
import { defaultWeeklyHours } from "@/lib/bookslot/weeklyHours";
import { fetchAdminWorkspace, patchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";

function emptyRow(durationMinutes: string): OnboardingTreatmentDraft {
  return { title: "", priceMajor: "", durationMinutes };
}

function padVisibleRows(drafts: OnboardingTreatmentDraft[]): OnboardingTreatmentDraft[] {
  const rows = drafts.slice(0, 3);
  const fallbackDurations = ["45", "45", "60"];
  while (rows.length < 3) {
    rows.push(emptyRow(fallbackDurations[rows.length] ?? "45"));
  }
  return rows;
}

export default function EditPlatformSitePage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const router = useRouter();
  const { locale } = useAppLocale();
  const copy = platformClaimStrings(locale);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [published, setPublished] = useState(false);
  const [currency, setCurrency] = useState("");
  const [services, setServices] = useState<OnboardingTreatmentDraft[]>([
    emptyRow("45"),
    emptyRow("45"),
    emptyRow("60"),
  ]);
  const [extraServices, setExtraServices] = useState<OnboardingTreatmentDraft[]>([]);
  const [hoursMissing, setHoursMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [loadOk, setLoadOk] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoadOk(false);
    setError(null);
    void Promise.all([fetchAdminWorkspace(workspaceId), fetchAdminTreatments(workspaceId)])
      .then(([w, items]) => {
        if (cancelled) return;
        setName(Object.values(w.titlesByLocale ?? {}).find((v) => v?.trim()) || "");
        setCity(w.city ?? "");
        setPublished(Boolean(w.published));
        setCurrency(normalizeCurrency(w.defaultCurrency));
        setHoursMissing(!(w.weeklyHours && w.weeklyHours.length > 0));
        const drafts = draftsFromAdminTreatments(items).map((draft, index) => ({
          ...draft,
          id: items[index]?.id,
        }));
        setServices(padVisibleRows(drafts));
        setExtraServices(drafts.slice(3));
        setLoadOk(true);
      })
      .catch(() => {
        if (cancelled) return;
        setError(copy.loadError);
        setLoadOk(false);
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId, copy.loadError]);

  function setService(index: number, patch: Partial<OnboardingTreatmentDraft>) {
    setServices((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function treatmentsPayload(drafts: OnboardingTreatmentDraft[]): OnboardingTreatmentPayload[] {
    const base = toOnboardingTreatments(drafts, currency, "uk");
    return base.map((row, index) => {
      const id = drafts[index]?.id;
      return id ? { ...row, id } : row;
    });
  }

  async function persist() {
    const shouldSeedHours = hoursMissing && !published;
    await patchAdminWorkspace(workspaceId, {
      titlesByLocale: { uk: name, en: name },
      city,
      sourceLocale: "uk",
      ...(shouldSeedHours ? { weeklyHours: defaultWeeklyHours() } : {}),
    });
    if (shouldSeedHours) setHoursMissing(false);
    if (published) return;
    const complete = [
      ...services.filter(isCompleteOnboardingTreatment),
      ...extraServices.filter(isCompleteOnboardingTreatment),
    ];
    if (complete.length >= 1) {
      await putOnboardingTreatments(workspaceId, treatmentsPayload(complete), "uk");
    }
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await persist();
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.loadError);
    } finally {
      setPending(false);
    }
  }

  async function onPublish() {
    if (services.filter(isCompleteOnboardingTreatment).length < 3) {
      setError(copy.servicesTitle);
      return;
    }
    setError(null);
    setPending(true);
    try {
      await persist();
      await publishPlatformWorkspace(workspaceId);
      await issuePlatformClaimToken(workspaceId);
      setPublished(true);
      router.push("/admin/platform/sites");
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.loadError);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="glass-panel mx-auto max-w-lg space-y-4 rounded-2xl p-6" onSubmit={onSave}>
      <Link href="/admin/platform/sites" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        {copy.backToList}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.editSite}</h1>
      {!published ? <p className="text-sm text-muted-foreground">{copy.unpublishedBanner}</p> : null}
      <label className="block text-sm font-medium">
        {copy.displayName}
        <input className="field-control focus-ring mt-1.5" value={name} onChange={(ev) => setName(ev.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        {copy.city}
        <input className="field-control focus-ring mt-1.5" value={city} onChange={(ev) => setCity(ev.target.value)} />
      </label>
      <p className="text-sm font-medium">{copy.servicesTitle}</p>
      {services.map((row, index) => (
        <div key={row.id ?? index} className="grid grid-cols-2 gap-2">
          <input
            className="field-control focus-ring"
            placeholder={copy.serviceName}
            value={row.title}
            disabled={published}
            onChange={(ev) => setService(index, { title: ev.target.value })}
          />
          <input
            className="field-control focus-ring"
            placeholder={copy.servicePrice}
            value={row.priceMajor}
            disabled={published}
            onChange={(ev) => setService(index, { priceMajor: ev.target.value })}
          />
        </div>
      ))}
      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-secondary" disabled={pending || !loadOk}>
          {copy.save}
        </button>
        {!published ? (
          <button type="button" className="btn-primary" disabled={pending || !loadOk} onClick={() => void onPublish()}>
            {copy.publishCta}
          </button>
        ) : null}
      </div>
    </form>
  );
}
