"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { fetchPatron, fetchPatronReservations, patchPatron, type PatronAdminDto } from "@/lib/bookslot/patronsAdminApi";
import type { ReservationPublicDto } from "@/lib/bookslot/types";

export default function AdminClientDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [patron, setPatron] = useState<PatronAdminDto | null>(null);
  const [visits, setVisits] = useState<ReservationPublicDto[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchPatron(id), fetchPatronReservations(id)])
      .then(([p, r]) => {
        setPatron(p);
        setNote(p.note ?? "");
        setVisits(r);
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  async function saveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSaved(false);
    try {
      const p = await patchPatron(id, { note: note.trim() });
      setPatron(p);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "save_failed");
    }
  }

  if (!patron && !error) {
    return <p className="text-sm text-foreground/60">Načítání…</p>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/admin/clients" className="text-sm text-[var(--accent,#c9a27a)] hover:underline">
        ← Klienti
      </Link>
      {patron && (
        <>
          <h1 className="text-2xl font-semibold">
            {patron.givenName} {patron.familyName}
          </h1>
          <p className="text-sm text-foreground/70">{patron.phoneE164}</p>
        </>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">Poznámka uložena.</p>}
      <form onSubmit={(ev) => void saveNote(ev)} className="glass-panel space-y-3 rounded-2xl p-5">
        <label className="block text-sm">
          Poznámka
          <textarea
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <button type="submit" className="rounded-full bg-[var(--accent,#c9a27a)] px-5 py-2 text-sm text-white">
          Uložit
        </button>
      </form>
      <section>
        <h2 className="mb-3 font-medium">Historie návštěv</h2>
        <ul className="space-y-2 text-sm">
          {visits.map((v) => (
            <li key={v.id} className="glass-panel rounded-xl px-4 py-3">
              {new Date(v.startsAt).toLocaleString("cs-CZ")} — {v.status}
            </li>
          ))}
          {visits.length === 0 && <li className="text-foreground/60">Žádné rezervace.</li>}
        </ul>
      </section>
    </div>
  );
}