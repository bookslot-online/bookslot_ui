"use client";

import { useEffect, useState } from "react";
import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import { fetchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import { BookslotImage } from "@/components/public/BookslotImage";
import { Checkbox } from "@/components/ui/Checkbox";

const ROOT = process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN ?? process.env.PLATFORM_ROOT_DOMAIN ?? "bookslot.online";

const INTEGRATION_LABELS: Record<string, string> = {
  googleReserve: "Google Reserve",
  metaBooking: "Meta booking",
};

export default function IntegrationsPage() {
  const workspaceId = currentAdminWorkspaceId();
  const { prefs, patch, isLoading } = useWorkspacePrefs();
  const integrations = prefs.integrations ?? { googleReserve: false, metaBooking: false };
  const [hostLabel, setHostLabel] = useState("salon");
  const bookingUrl = `https://${hostLabel}.${ROOT}`;

  useEffect(() => {
    fetchAdminWorkspace(workspaceId)
      .then((w) => setHostLabel(w.hostLabel))
      .catch(() => undefined);
  }, [workspaceId]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Integrace</h1>
      <div className="glass-panel space-y-4 rounded-2xl p-6 text-sm">
        {isLoading && <p className="text-muted-foreground">Načítám nastavení…</p>}
        <ul className="space-y-3">
          {Object.entries(INTEGRATION_LABELS).map(([key, name]) => {
            const active = integrations[key] ?? false;
            return (
              <li key={key} className="flex items-center justify-between gap-3">
                <span>
                  <strong>{name}</strong> — OAuth mimo MVP; přepínač ukládá záměr do workspace settings.
                </span>
                <label className="flex shrink-0 cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={active}
                    onChange={(e) =>
                      void patch({ integrations: { ...integrations, [key]: e.target.checked } })
                    }
                  />
                  <span className="text-sm">{active ? "zapnuto" : "vypnuto"}</span>
                </label>
              </li>
            );
          })}
        </ul>
        <p>
          Rezervační URL:{" "}
          <a className="text-[var(--accent,#c9a27a)] underline" href={bookingUrl}>
            {bookingUrl}
          </a>
        </p>
        <div className="relative h-[200px] w-[200px] overflow-hidden rounded-xl border border-[var(--surface-border)]">
          <BookslotImage
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(bookingUrl)}`}
            alt="QR k rezervaci"
            sizes="200px"
          />
        </div>
      </div>
    </div>
  );
}