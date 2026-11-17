"use client";

import { useCallback, useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import {
  createPortfolioAsset,
  deletePortfolioAsset,
  fetchAdminPortfolio,
  type PortfolioAssetAdminDto,
} from "@/lib/bookslot/portfolioAdminApi";
import { BookslotImage } from "@/components/public/BookslotImage";

export default function AdminGalleryPage() {
  const workspaceId = currentAdminWorkspaceId();
  const [items, setItems] = useState<PortfolioAssetAdminDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [path, setPath] = useState("");
  const [caption, setCaption] = useState("");
  const [pending, setPending] = useState(false);

  const reload = useCallback(() => {
    return fetchAdminPortfolio(workspaceId)
      .then(setItems)
      .catch((e: Error) => setError(e.message));
  }, [workspaceId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await createPortfolioAsset({
        workspaceId,
        assetPath: path.trim(),
        captionsByLocale: { cs: caption.trim(), en: caption.trim() },
        sortIndex: items.length + 1,
        published: true,
      });
      setPath("");
      setCaption("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "create_failed");
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Smazat položku galerie?")) return;
    try {
      await deletePortfolioAsset(id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "delete_failed");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Galerie</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <form onSubmit={(ev) => void handleAdd(ev)} className="glass-panel grid gap-3 rounded-2xl p-5 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">
          Cesta k obrázku (URL)
          <input
            required
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={path}
            onChange={(e) => setPath(e.target.value)}
          />
        </label>
        <label className="text-sm sm:col-span-2">
          Popisek
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="sm:col-span-2 rounded-full bg-[var(--accent,#c9a27a)] px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Přidat do galerie
        </button>
      </form>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="glass-panel overflow-hidden rounded-2xl">
            <div className="relative aspect-video">
              <BookslotImage src={item.assetPath} alt={item.captionsByLocale?.cs ?? "Galerie"} />
            </div>
            <div className="flex items-center justify-between gap-2 p-3 text-sm">
              <span className="truncate">{item.captionsByLocale?.cs ?? item.assetPath}</span>
              <button type="button" className="text-xs text-red-600" onClick={() => void handleDelete(item.id)}>
                Smazat
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}