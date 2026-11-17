"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { createPatron, fetchPatrons, type PatronAdminDto } from "@/lib/bookslot/patronsAdminApi";

export default function AdminClientsPage() {
  const workspaceId = currentAdminWorkspaceId();
  const [items, setItems] = useState<PatronAdminDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");

  const reload = useCallback(() => {
    return fetchPatrons(workspaceId)
      .then(setItems)
      .catch((e: Error) => setError(e.message));
  }, [workspaceId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function addClient(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createPatron({
        workspaceId,
        givenName: givenName.trim(),
        familyName: familyName.trim(),
        phoneE164: phone.trim(),
      });
      setGivenName("");
      setFamilyName("");
      setPhone("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "create_failed");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Klienti</h1>
      <p className="text-sm text-foreground/70">CRM z Mongo `bookslot_patrons` (rezervace klienta automaticky upsert telefon).</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <form onSubmit={(ev) => void addClient(ev)} className="glass-panel grid gap-3 rounded-2xl p-5 sm:grid-cols-3">
        <input
          placeholder="Jméno"
          className="rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 text-sm"
          value={givenName}
          onChange={(e) => setGivenName(e.target.value)}
          required
        />
        <input
          placeholder="Příjmení"
          className="rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 text-sm"
          value={familyName}
          onChange={(e) => setFamilyName(e.target.value)}
          required
        />
        <input
          placeholder="Telefon"
          className="rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 text-sm"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <button
          type="submit"
          className="sm:col-span-3 rounded-full bg-[var(--accent,#c9a27a)] px-5 py-2 text-sm font-medium text-white"
        >
          Přidat klienta
        </button>
      </form>
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.id}>
            <Link
              href={`/admin/clients/${p.id}`}
              className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm hover:border-[var(--accent,#c9a27a)]"
            >
              <span className="font-medium">
                {p.givenName} {p.familyName}
              </span>
              <span className="text-foreground/70">{p.phoneE164}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}