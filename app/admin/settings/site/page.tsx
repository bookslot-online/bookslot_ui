"use client";

import { useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { fetchAdminWorkspace, patchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import { SALON_ACCENT_PRESETS, normalizeHex, salonThemeStyle } from "@/lib/theme/salonAccent";
import { mergeLocaleMap, pickLocalized } from "@/lib/bookslot/localized";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export default function AdminSiteSettingsPage() {
  const workspaceId = currentAdminWorkspaceId();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const heading = adminNav(locale).find((item) => item.href === "/admin/settings/site")?.label ?? t.admin.salonProfile;
  const [title, setTitle] = useState("");
  const [about, setAbout] = useState("");
  const [titlesByLocale, setTitlesByLocale] = useState<Record<string, string>>({});
  const [aboutByLocale, setAboutByLocale] = useState<Record<string, string>>({});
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
        setTitlesByLocale(w.titlesByLocale ?? {});
        setAboutByLocale(w.aboutByLocale ?? {});
        setTitle(pickLocalized(w.titlesByLocale, locale));
        setAbout(pickLocalized(w.aboutByLocale, locale));
        setPhone(w.phoneE164 ?? "");
        setInstagram(w.instagramHandle ?? "");
        setAccent(w.accentColorHex ?? "#c9a27a");
        setHeroPath(w.heroAssetPath ?? "");
      })
      .catch((e: Error) => setError(e.message));
  }, [workspaceId, locale]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setPending(true);
    try {
      const name = title.trim();
      const aboutText = about.trim();
      const nextTitles = mergeLocaleMap(titlesByLocale, locale, name);
      const nextAbout = mergeLocaleMap(aboutByLocale, locale, aboutText);
      await patchAdminWorkspace(workspaceId, {
        titlesByLocale: nextTitles,
        aboutByLocale: nextAbout,
        phoneE164: phone.trim(),
        instagramHandle: instagram.replace(/^@/, "").trim(),
        accentColorHex: accent.trim(),
        heroAssetPath: heroPath.trim(),
      });
      setTitlesByLocale(nextTitles);
      setAboutByLocale(nextAbout);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "save_failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">{heading}</h1>
      <p className="text-sm text-foreground/70">
        {t.admin.subdomain} <strong>{hostLabel || "…"}</strong> · ID {workspaceId}
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">{t.admin.saved}</p>}
      <form onSubmit={(ev) => void save(ev)} className="glass-panel space-y-4 rounded-2xl p-6">
        <label className="block text-sm">
          {t.admin.salonName}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          {t.admin.about}
          <textarea
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            rows={4}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          {t.admin.phone}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          {t.admin.instagram}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder={t.admin.instagramPlaceholder}
          />
        </label>
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">{t.admin.accentColor}</legend>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="color"
              aria-label={t.admin.customHex}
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
            <p className="section-label">{t.admin.buttonPreview}</p>
            <button type="button" className="btn-primary mt-2" tabIndex={-1}>
              {t.admin.book}
            </button>
          </div>
        </fieldset>
        <label className="block text-sm">
          {t.admin.heroImage}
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
          {pending ? "…" : t.admin.saveProfile}
        </button>
      </form>
    </div>
  );
}
