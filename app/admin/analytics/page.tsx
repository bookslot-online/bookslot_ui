"use client";

import { useEffect, useMemo, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { fetchReservations } from "@/lib/bookslot/adminApi";
import { fetchAdminTreatments } from "@/lib/bookslot/treatmentsAdminApi";
import { statusChartData, summarizeReservations } from "@/lib/bookslot/analytics";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function monthBounds(): { from: string; to: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return { from: start.toISOString(), to: end.toISOString() };
}

export default function AdminAnalyticsPage() {
  const workspaceId = useMemo(() => currentAdminWorkspaceId(), []);
  const [reservations, setReservations] = useState<ReservationPublicDto[]>([]);
  const [serviceCount, setServiceCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const { from, to } = monthBounds();
    Promise.all([
      fetchReservations(workspaceId, from, to),
      fetchAdminTreatments(workspaceId).then((t) => t.length),
    ])
      .then(([r, c]) => {
        setReservations(r);
        setServiceCount(c);
      })
      .catch((e: Error) => setError(e.message));
  }, [workspaceId]);

  const stats = useMemo(() => summarizeReservations(reservations), [reservations]);
  const chartData = useMemo(() => statusChartData(stats), [stats]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Analytika</h1>
      <p className="text-sm text-foreground/70">Aktuální měsíc · workspace {workspaceId}</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Rezervace", stats.total],
          ["Potvrzeno", stats.confirmed],
          ["Tržby (potvrzeno)", `${(stats.revenueMinorConfirmed / 100).toLocaleString("cs-CZ")} Kč`],
          ["No-show %", stats.noShowPercent],
          ["Služby v katalogu", serviceCount],
        ].map(([label, value]) => (
          <div key={String(label)} className="glass-panel rounded-2xl p-5">
            <p className="text-xs uppercase tracking-wide text-foreground/50">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="glass-panel h-72 rounded-2xl p-4">
        <p className="mb-2 text-sm font-medium">Stavy rezervací</p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value" fill="var(--accent, #c9a27a)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}