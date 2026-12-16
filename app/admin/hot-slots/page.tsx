"use client";

import { MockNotifyButton } from "@/components/admin/MockNotifyButton";
import { NotificationLog } from "@/components/admin/NotificationLog";
import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export default function HotSlotsPage() {
  const { prefs, patch } = useWorkspacePrefs();
  const slots = prefs.hotSlots ?? [];

  function addSlot() {
    const startsAt = new Date(Date.now() + 86400000).toISOString();
    patch({
      hotSlots: [
        ...slots,
        { id: crypto.randomUUID(), startsAt, discountPercent: 15, published: true },
      ],
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Hot slots</h1>
      <button type="button" onClick={addSlot} className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm text-[var(--accent-foreground)]">
        Publikovat volné okénko (−15 %)
      </button>
      <ul className="space-y-2 text-sm">
        {slots.map((s) => (
          <li key={s.id} className="glass-panel rounded-xl px-4 py-3">
            {new Date(s.startsAt).toLocaleString("cs-CZ")} · sleva {s.discountPercent}%
            <div className="mt-2 flex flex-wrap gap-2">
              <MockNotifyButton channel="email" message={`Hot slot ${s.discountPercent}%`} />
              <MockNotifyButton channel="instagram" message="Story checklist odeslán" />
            </div>
          </li>
        ))}
      </ul>
      <section>
        <h2 className="mb-2 text-sm font-medium">Log odeslání</h2>
        <NotificationLog />
      </section>
    </div>
  );
}