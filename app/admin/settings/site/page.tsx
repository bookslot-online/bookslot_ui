"use client";

import { useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { fetchAdminWorkspace, patchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import { SALON_ACCENT_PRESETS, normalizeHex, salonThemeStyle } from "@/lib/theme/salonAccent";

export default function AdminSiteSettingsPage() {
  const workspaceId = currentAdminWorkspaceId();
  const [titleCs, setTitleCs] = useState("");
  const [aboutCs, setAboutCs] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [accent, setAccent] = useState("#c9a27a");
  const [heroPath, setHeroPath] = useState("");
  const [hostLabel, setHostLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchAdminWorkspace(workspaceId)
      .then((w) => {
        setHostLabel(w.hostLabel);
        setTitleCs(w.titlesByLocale?.cs ?? w.titlesByLocale?.en ?? "");
        setAboutCs(w.aboutByLocale?.cs ?? "");
        setPhone(w.phoneE164 ?? "");
        setInstagram(w.instagramHandle ?? "");
        setAccent(w.accentColorHex ?? "#c9a27a");
        setHeroPath(w.heroAssetPath ?? "");
      })
      .catch((e: Error) => setError(e.message));
  }, [workspaceId]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setPending(true);
    try {
      await patchAdminWorkspace(workspaceId, {
        titlesByLocale: { cs: titleCs.trim(), en: titleCs.trim(), uk: titleCs.trim() },
        aboutByLocale: { cs: aboutCs.trim(), en: aboutCs.trim(), uk: aboutCs.trim() },
        phoneE164: phone.trim(),
        instagramHandle: instagram.replace(/^@/, "").trim(),
        accentColorHex: accent.trim(),
        heroAssetPath: heroPath.trim(),
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "save_failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Profil salonu</h1>
      <p className="text-sm text-foreground/70">
        Subdoména <strong>{hostLabel || "…"}</strong> · ID {workspaceId}
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">Uloženo.</p>}
      <form onSubmit={(ev) => void save(ev)} className="glass-panel space-y-4 rounded-2xl p-6">
        <label className="block text-sm">
          Název (CS)
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={titleCs}
            onChange={(e) => setTitleCs(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          O mně (CS)
          <textarea
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            rows={4}
            value={aboutCs}
            onChange={(e) => setAboutCs(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Telefon (E.164)
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Instagram
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="handle bez @"
          />
        </label>
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Accent barva (brand na storefrontu)</legend>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="color"
              aria-label="Vlastní hex"
              className="h-11 w-14 cursor-pointer rounded-xl border border-[var(--surface-border)]"
              value={normalizeHex(accent)}
              onChange={(e) => setAccent(e.target.value)}
            />
            <ul className="flex flex-wrap gap-2">
              {SALON_ACCENT_PRESETS.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    title={p.name}
                    className="h-9 w-9 rounded-lg border-2 border-transparent ring-offset-2 transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                    style={{
                      background: p.hex,
                      borderColor: normalizeHex(accent) === normalizeHex(p.hex) ? "var(--accent)" : "transparent",
                    }}
                    onClick={() => setAccent(p.hex)}
                  />
                </li>
              ))}
            </ul>
          </div>
          <div
            className="glass-panel rounded-2xl p-4 text-sm"
            style={salonThemeStyle(normalizeHex(accent))}
          >
            <p className="section-label">Náhled tlačítka</p>
            <button type="button" className="btn-primary mt-2" tabIndex={-1}>
              Rezervovat
            </button>
          </div>
        </fieldset>
        <label className="block text-sm">
          Hero obrázek (URL/path)
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={heroPath}
            onChange={(e) => setHeroPath(e.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-[var(--accent,#c9a27a)] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "…" : "Uložit profil"}
        </button>
      </form>
    </div>
  );
}