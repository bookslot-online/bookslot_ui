"use client";

import { useCallback, useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { pickLocalized } from "@/lib/bookslot/localized";
import {
  createTreatment,
  deleteTreatment,
  fetchAdminTreatments,
  type TreatmentAdminDto,
} from "@/lib/bookslot/treatmentsAdminApi";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { currencySuffixForLocale } from "@/lib/i18n/currencySuffix";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export default function AdminServicesPage() {
  const workspaceId = currentAdminWorkspaceId();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const heading = adminNav(locale).find((item) => item.href === "/admin/services")?.label ?? t.admin.services;
  const [items, setItems] = useState<TreatmentAdminDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("45");

  const reload = useCallback(() => {
    return fetchAdminTreatments(workspaceId)
      .then(setItems)
      .catch((e: Error) => setError(e.message));
  }, [workspaceId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const priceMinor = Math.round(parseFloat(price.replace(",", ".")) * 100);
      if (!Number.isFinite(priceMinor) || priceMinor <= 0) throw new Error("invalid_price");
      const sortIndex = items.length + 1;
      const name = title.trim();
      await createTreatment({
        workspaceId,
        titlesByLocale: { cs: name, en: name, uk: name, de: name, fr: name },
        descriptionsByLocale: { cs: "", en: "", uk: "" },
        priceMinorUnits: priceMinor,
        durationMinutes: parseInt(duration, 10) || 45,
        sortIndex,
        published: true,
      });
      setTitle("");
      setPrice("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "create_failed");
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(t.admin.deleteServiceConfirm)) return;
    setError(null);
    try {
      await deleteTreatment(id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "delete_failed");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="text-sm text-foreground/70">
          {t.admin.servicesHint} <code className="text-xs">/api/v1/bookslot/admin/treatments</code> · workspace{" "}
          <code className="text-xs">{workspaceId}</code>
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <form onSubmit={(ev) => void handleCreate(ev)} className="glass-panel grid gap-3 rounded-2xl p-5 sm:grid-cols-3">
        <label className="text-sm sm:col-span-2">
          {t.admin.serviceName}
          <input
            required
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="text-sm">
          {t.admin.price}
          <input
            required
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="decimal"
          />
        </label>
        <label className="text-sm">
          {t.admin.minutes}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            inputMode="numeric"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="sm:col-span-3 rounded-full bg-[var(--accent,#c9a27a)] px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "…" : t.admin.addService}
        </button>
      </form>

      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm"
          >
            <div>
              <span className="font-medium">{pickLocalized(item.titlesByLocale, locale)}</span>
              <span className="ml-2 text-foreground/60">
                {item.priceMinorUnits / 100} {currencySuffixForLocale(locale)} · {item.durationMinutes}{" "}
                {t.admin.minutes.toLowerCase()}
                {!item.published && ` · ${t.admin.hidden}`}
              </span>
            </div>
            <button
              type="button"
              className="text-xs text-red-600 hover:underline"
              onClick={() => void handleDelete(item.id)}
            >
              {t.admin.delete}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
