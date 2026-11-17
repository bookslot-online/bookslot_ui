"use client";

import { useState } from "react";
import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export function MockNotifyButton({ channel, message }: { channel: string; message: string }) {
  const { appendNotification } = useWorkspacePrefs();
  const [sent, setSent] = useState(false);

  return (
    <button
      type="button"
      className="rounded-full border border-[var(--surface-border)] px-4 py-2 text-sm hover:border-[var(--accent,#c9a27a)]"
      onClick={() => {
        void appendNotification(channel, message);
        setSent(true);
        setTimeout(() => setSent(false), 2000);
      }}
    >
      {sent ? "Odesláno (mock)" : `Odeslat ${channel} (mock)`}
    </button>
  );
}