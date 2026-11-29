"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

const CHANNEL_LABELS: Record<string, string> = {
  web: "Web 24/7",
  google: "Google",
  instagram: "Instagram",
  qr: "QR",
};

export default function ChannelsPage() {
  const { prefs, patch, isLoading } = useWorkspacePrefs();
  const channels = prefs.channels ?? { web: true, google: false, instagram: true, qr: true };

  return (
    <div className="space-y-4">
      <h1 className="section-title">Kanály rezervací</h1>
      {isLoading && <p className="text-sm text-muted-foreground">Načítám…</p>}
      <ul className="space-y-2">
        {Object.entries(CHANNEL_LABELS).map(([key, name]) => {
          const active = channels[key] ?? false;
          return (
            <li key={key} className="glass-panel flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm">
              <span>{name}</span>
              <label className="flex cursor-pointer items-center gap-2">
                <Checkbox
                  checked={active}
                  onChange={(e) =>
                    void patch({ channels: { ...channels, [key]: e.target.checked } })
                  }
                />
                <span>{active ? "aktivní" : "vypnuto"}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}