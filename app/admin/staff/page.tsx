"use client";

import { useEffect, useMemo, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { fetchStaff, type StaffMemberDto } from "@/lib/bookslot/staffAdminApi";

export default function StaffPage() {
  const workspaceId = useMemo(() => currentAdminWorkspaceId(), []);
  const [staff, setStaff] = useState<StaffMemberDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStaff(workspaceId)
      .then(setStaff)
      .catch((e) => setError(e instanceof Error ? e.message : "load_failed"));
  }, [workspaceId]);

  return (
    <div className="space-y-4">
      <h1 className="section-title">Tým</h1>
      <p className="text-sm text-muted-foreground">
        Uživatelé s <code className="text-xs">parameters.workspaceId</code> = {workspaceId}
      </p>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <ul className="space-y-2">
        {staff.map((s) => (
          <li key={s.id} className="glass-panel rounded-xl px-4 py-3 text-sm">
            <p className="font-medium">{s.displayName ?? s.login ?? s.email}</p>
            <p className="text-muted-foreground">{(s.roles ?? []).join(", ") || "—"}</p>
          </li>
        ))}
        {!error && staff.length === 0 && <li className="text-sm text-muted-foreground">Žádní staff uživatelé.</li>}
      </ul>
    </div>
  );
}