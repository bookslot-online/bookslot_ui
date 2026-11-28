"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { isValidHostLabel, sanitizeHostLabel } from "@/lib/bookslot/hostLabel";
import { createPlatformWorkspace } from "@/lib/bookslot/platformWorkspaceApi";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";

export default function NewPlatformSitePage() {
  const router = useRouter();
  const { locale } = useAppLocale();
  const copy = platformClaimStrings(locale);
  const [host, setHost] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [currency, setCurrency] = useState("UAH");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const label = sanitizeHostLabel(host);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidHostLabel(label)) {
      setError(copy.hostHint);
      return;
    }
    setPending(true);
    try {
      const created = await createPlatformWorkspace({
        hostLabel: label,
        defaultCurrency: currency,
        displayName: name.trim() || undefined,
        city: city.trim() || undefined,
      });
      router.replace(`/admin/platform/sites/${created.workspace.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.loadError);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="glass-panel mx-auto max-w-lg space-y-4 rounded-2xl p-6" onSubmit={onSubmit}>
      <Link href="/admin/platform/sites" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        {copy.backToList}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.newCta}</h1>
      <label className="block text-sm font-medium">
        {copy.hostLabel}
        <input className="field-control focus-ring mt-1.5" value={host} onChange={(ev) => setHost(ev.target.value)} />
        <p className="mt-1 text-xs text-muted-foreground">
          {label || "marianails"}.bookslot.online — {copy.hostHint}
        </p>
      </label>
      <label className="block text-sm font-medium">
        {copy.displayName}
        <input className="field-control focus-ring mt-1.5" value={name} onChange={(ev) => setName(ev.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        {copy.city}
        <input className="field-control focus-ring mt-1.5" value={city} onChange={(ev) => setCity(ev.target.value)} />
      </label>
      <CurrencySelect value={currency} onChange={setCurrency} />
      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
      <button type="submit" className="btn-primary" disabled={pending}>
        {copy.createSubmit}
      </button>
    </form>
  );
}
