"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import {
  disconnectGoogleCalendar,
  fetchCalendarConnection,
  googleBannerFromQuery,
  issueCaldavToken,
  startGoogleCalendar,
  type CalendarConnectionDto,
} from "@/lib/bookslot/calendarConnectionApi";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function AdminIntegrations() {
  const t = useBookslotTranslation();
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");

  const [connection, setConnection] = useState<CalendarConnectionDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [googleBanner, setGoogleBanner] = useState<"connected" | "error" | null>(null);

  const loadConnection = useCallback(async () => {
    if (!workspaceId) {
      setConnection(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const dto = await fetchCalendarConnection(workspaceId);
      setConnection(dto);
      setError(null);
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.common.loading);
    } finally {
      setLoading(false);
    }
  }, [t.common.loading, workspaceId]);

  useEffect(() => {
    void loadConnection();
  }, [loadConnection]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const banner = googleBannerFromQuery(window.location.search);
    if (!banner) return;
    setGoogleBanner(banner);
    window.history.replaceState({}, "", "/admin/integrations");
  }, []);

  async function onConnectGoogle() {
    if (!workspaceId) return;
    setBusy(true);
    setError(null);
    try {
      await startGoogleCalendar(workspaceId);
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.admin.integrationsGoogleError);
      setBusy(false);
    }
  }

  async function onDisconnectGoogle() {
    if (!workspaceId) return;
    setBusy(true);
    setError(null);
    try {
      await disconnectGoogleCalendar(workspaceId);
      await loadConnection();
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.admin.integrationsGoogleError);
    } finally {
      setBusy(false);
    }
  }

  async function onIssueCaldav() {
    if (!workspaceId) return;
    setBusy(true);
    setError(null);
    try {
      const token = await issueCaldavToken(workspaceId);
      setPassword(token.password);
      await loadConnection();
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.common.loading);
    } finally {
      setBusy(false);
    }
  }

  const googleConnected = connection?.googleStatus === "connected";
  const caldavConfigured = connection?.caldavConfigured === true;
  const showPassword = password != null && password.length > 0;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{t.admin.integrationsTitle}</h1>

      {googleBanner === "connected" ? (
        <p className="text-sm text-emerald-600">
          {t.admin.integrationsGoogleConnected.replace("{email}", connection?.googleEmail ?? "")}
        </p>
      ) : null}
      {googleBanner === "error" || connection?.googleStatus === "error" ? (
        <p className="text-sm text-red-600">{t.admin.integrationsGoogleError}</p>
      ) : null}
      {loading ? <p className="text-sm text-foreground/60">{t.common.loading}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="glass-panel space-y-3 rounded-2xl p-4 sm:p-5">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">{t.admin.integrationsGoogleTitle}</h2>
          {googleConnected && connection?.googleEmail ? (
            <p className="text-sm text-muted-foreground">
              {t.admin.integrationsGoogleConnected.replace("{email}", connection.googleEmail)}
            </p>
          ) : null}
        </div>
        {googleConnected ? (
          <button
            type="button"
            className="btn-ghost min-h-11 w-full sm:w-auto"
            disabled={busy}
            onClick={() => void onDisconnectGoogle()}
          >
            {t.admin.integrationsGoogleDisconnect}
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary min-h-11 w-full sm:w-auto"
            disabled={busy || !workspaceId}
            onClick={() => void onConnectGoogle()}
          >
            {t.admin.integrationsGoogleConnect}
          </button>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsTwoWayHint}</p>
      </section>

      <section className="glass-panel space-y-3 rounded-2xl p-4 sm:p-5">
        <h2 className="text-base font-semibold">{t.admin.integrationsCaldavTitle}</h2>
        <CopyRow
          label={t.admin.integrationsCaldavServer}
          value={connection?.caldavServerUrl ?? ""}
          copyLabel={t.admin.integrationsCopy}
        />
        <CopyRow
          label={t.admin.integrationsCaldavUsername}
          value={connection?.caldavUsername ?? ""}
          copyLabel={t.admin.integrationsCopy}
        />
        {showPassword ? (
          <div className="space-y-2">
            <CopyRow value={password} copyLabel={t.admin.integrationsCopy} />
            <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsCaldavPasswordOnce}</p>
          </div>
        ) : null}
        <button
          type="button"
          className="btn-primary min-h-11 w-full sm:w-auto"
          disabled={busy || !workspaceId}
          onClick={() => void onIssueCaldav()}
        >
          {caldavConfigured ? t.admin.integrationsCaldavRotate : t.admin.integrationsCaldavGenerate}
        </button>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsCaldavIosHint}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsTwoWayHint}</p>
      </section>
    </div>
  );
}

function CopyRow({
  label,
  value,
  copyLabel,
}: {
  label?: string;
  value: string;
  copyLabel: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label ? <span className="text-sm font-medium">{label}</span> : null}
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
        <input
          readOnly
          type="text"
          value={value}
          className="min-h-11 min-w-0 w-full flex-1 truncate rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 font-mono text-xs sm:text-sm"
        />
        <button
          type="button"
          className="btn-ghost min-h-11 w-full shrink-0 sm:w-auto"
          disabled={!value}
          onClick={() => {
            void navigator.clipboard.writeText(value);
          }}
        >
          {copyLabel}
        </button>
      </div>
    </div>
  );
}
