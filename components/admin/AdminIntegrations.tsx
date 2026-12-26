"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { BookslotImage } from "@/components/public/BookslotImage";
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
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const ROOT = process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN ?? process.env.PLATFORM_ROOT_DOMAIN ?? "bookslot.online";

export function AdminIntegrations() {
  const t = useBookslotTranslation();
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const workspaceQuery = useAdminWorkspace(workspaceId);
  const hostLabel = workspaceQuery.data?.hostLabel ?? "salon";
  const bookingUrl = `https://${hostLabel}.${ROOT}`;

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
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t.admin.integrationsTitle}</h1>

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

      <section className="glass-panel space-y-4 rounded-2xl p-6 text-sm">
        <h2 className="text-base font-semibold">{t.admin.integrationsGoogleTitle}</h2>
        {googleConnected && connection?.googleEmail ? (
          <p>{t.admin.integrationsGoogleConnected.replace("{email}", connection.googleEmail)}</p>
        ) : null}
        {googleConnected ? (
          <button type="button" className="btn-ghost" disabled={busy} onClick={() => void onDisconnectGoogle()}>
            {t.admin.integrationsGoogleDisconnect}
          </button>
        ) : (
          <button type="button" className="btn-primary" disabled={busy || !workspaceId} onClick={() => void onConnectGoogle()}>
            {t.admin.integrationsGoogleConnect}
          </button>
        )}
      </section>

      <section className="glass-panel space-y-4 rounded-2xl p-6 text-sm">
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
            <p className="text-muted-foreground">{t.admin.integrationsCaldavPasswordOnce}</p>
          </div>
        ) : null}
        <button type="button" className="btn-primary" disabled={busy || !workspaceId} onClick={() => void onIssueCaldav()}>
          {caldavConfigured ? t.admin.integrationsCaldavRotate : t.admin.integrationsCaldavGenerate}
        </button>
        <p className="text-muted-foreground">{t.admin.integrationsCaldavIosHint}</p>
      </section>

      <section className="glass-panel space-y-4 rounded-2xl p-6 text-sm">
        <p>
          {t.admin.integrationsBookingUrl}:{" "}
          <a className="text-[var(--accent)] underline" href={bookingUrl}>
            {bookingUrl}
          </a>
        </p>
        <div className="relative h-[200px] w-[200px] overflow-hidden rounded-xl border border-[var(--surface-border)]">
          <BookslotImage
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(bookingUrl)}`}
            alt={t.admin.integrationsBookingUrl}
            sizes="200px"
          />
        </div>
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
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      {label ? <span className="w-40 shrink-0 font-medium">{label}</span> : null}
      <input
        readOnly
        type="text"
        value={value}
        className="min-h-11 flex-1 rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 font-mono text-sm"
      />
      <button
        type="button"
        className="btn-ghost shrink-0"
        disabled={!value}
        onClick={() => {
          void navigator.clipboard.writeText(value);
        }}
      >
        {copyLabel}
      </button>
    </div>
  );
}
