"use client";

import { useCallback, useEffect, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { CalendarSyncButton } from "@/components/admin/CalendarSyncButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  calendarIntegrationConnected,
  disconnectCaldav,
  disconnectGoogleCalendar,
  fetchCalendarConnection,
  googleBannerFromQuery,
  googleCalendarAccountLabel,
  issueCaldavToken,
  startGoogleCalendar,
  type CalendarConnectionDto,
} from "@/lib/bookslot/calendarConnectionApi";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

type CardId = "google" | "caldav";
type StatusTone = "idle" | "on" | "error";
type CaldavPlatform = "apple" | "android";

export function AdminIntegrations() {
  const t = useBookslotTranslation();
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");

  const [connection, setConnection] = useState<CalendarConnectionDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [googleBanner, setGoogleBanner] = useState<"connected" | "error" | null>(null);
  const [openCard, setOpenCard] = useState<CardId | null>(null);
  const [caldavPlatform, setCaldavPlatform] = useState<CaldavPlatform | null>(null);
  const [confirmGoogleDisconnect, setConfirmGoogleDisconnect] = useState(false);
  const [confirmCaldavDisconnect, setConfirmCaldavDisconnect] = useState(false);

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
    setOpenCard("google");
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
      setConfirmGoogleDisconnect(false);
      await loadConnection();
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.admin.integrationsGoogleError);
    } finally {
      setBusy(false);
    }
  }

  async function onDisconnectCaldav() {
    if (!workspaceId) return;
    setBusy(true);
    setError(null);
    try {
      const dto = await disconnectCaldav(workspaceId);
      setConnection(dto);
      setConfirmCaldavDisconnect(false);
      setPassword(null);
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.common.loading);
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
      setOpenCard("caldav");
      await loadConnection();
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.common.loading);
    } finally {
      setBusy(false);
    }
  }

  const googleConnected = connection?.googleStatus === "connected";
  const googleError = googleBanner === "error" || connection?.googleStatus === "error";
  const googleAccountLabel = googleConnected
    ? googleCalendarAccountLabel(t.admin.integrationsGoogleConnected, connection?.googleEmail)
    : null;
  const caldavConfigured = connection?.caldavConfigured === true;
  const showPassword = password != null && password.length > 0;

  const googleStatus: { label: string; tone: StatusTone } = googleError
    ? { label: t.admin.integrationsStatusError, tone: "error" }
    : googleConnected
      ? { label: t.admin.integrationsStatusConnected, tone: "on" }
      : { label: t.admin.integrationsStatusDisconnected, tone: "idle" };

  const caldavStatus: { label: string; tone: StatusTone } = caldavConfigured
    ? { label: t.admin.integrationsStatusReady, tone: "on" }
    : { label: t.admin.integrationsStatusDisconnected, tone: "idle" };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">{t.admin.integrationsTitle}</h1>
        <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsSubtitle}</p>
      </header>

      {loading ? <p className="text-sm text-foreground/60">{t.common.loading}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="space-y-3">
        <IntegrationCard
          open={openCard === "google"}
          onToggle={() => setOpenCard((current) => (current === "google" ? null : "google"))}
          title={t.admin.integrationsGoogleTitle}
          blurb={googleAccountLabel ?? t.admin.integrationsGoogleBlurb}
          status={googleStatus.label}
          statusTone={googleStatus.tone}
          icon={<GoogleCalendarMark />}
        >
          {googleError ? <p className="text-sm text-red-600">{t.admin.integrationsGoogleError}</p> : null}
          {googleConnected ? (
            <button
              type="button"
              className="btn-outline-danger min-h-11 w-full sm:w-auto"
              disabled={busy}
              onClick={() => setConfirmGoogleDisconnect(true)}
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
          <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsGoogleWhichCalendar}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsTwoWayHint}</p>
        </IntegrationCard>

        <IntegrationCard
          open={openCard === "caldav"}
          onToggle={() => setOpenCard((current) => (current === "caldav" ? null : "caldav"))}
          title={t.admin.integrationsCaldavTitle}
          blurb={t.admin.integrationsCaldavBlurb}
          status={caldavStatus.label}
          statusTone={caldavStatus.tone}
          icon={<CaldavMark />}
        >
          <CopyRow
            label={t.admin.integrationsCaldavServer}
            value={connection?.caldavServerUrl ?? ""}
            copyLabel={t.admin.integrationsCopy}
            copiedLabel={t.admin.integrationsCopied}
          />
          <CopyRow
            label={t.admin.integrationsCaldavUsername}
            value={connection?.caldavUsername ?? ""}
            copyLabel={t.admin.integrationsCopy}
            copiedLabel={t.admin.integrationsCopied}
          />
          {showPassword ? (
            <div className="space-y-2">
              <CopyRow
                label={t.admin.integrationsCaldavPassword}
                value={password}
                copyLabel={t.admin.integrationsCopy}
                copiedLabel={t.admin.integrationsCopied}
              />
              <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.integrationsCaldavPasswordOnce}</p>
            </div>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              className="btn-primary min-h-11 w-full sm:w-auto"
              disabled={busy || !workspaceId}
              onClick={() => void onIssueCaldav()}
            >
              {caldavConfigured ? t.admin.integrationsCaldavRotate : t.admin.integrationsCaldavGenerate}
            </button>
            {caldavConfigured ? (
              <button
                type="button"
                className="btn-outline-danger min-h-11 w-full sm:w-auto"
                disabled={busy}
                onClick={() => setConfirmCaldavDisconnect(true)}
              >
                {t.admin.integrationsCaldavDisconnect}
              </button>
            ) : null}
          </div>
          <CaldavSetupGuide
            prompt={t.admin.integrationsCaldavSetupPrompt}
            appleLabel={t.admin.integrationsCaldavApple}
            androidLabel={t.admin.integrationsCaldavAndroid}
            appleSteps={[
              t.admin.integrationsCaldavAppleStep1,
              t.admin.integrationsCaldavAppleStep2,
              t.admin.integrationsCaldavAppleStep3,
            ]}
            androidHint={t.admin.integrationsCaldavAndroidHint}
            androidAlt={t.admin.integrationsCaldavAndroidAlt}
            platform={caldavPlatform}
            onPlatformChange={setCaldavPlatform}
            syncHint={t.admin.integrationsTwoWayHint}
          />
        </IntegrationCard>
      </div>

      {calendarIntegrationConnected(connection) ? (
        <CalendarSyncButton workspaceId={workspaceId} visible onSynced={() => loadConnection()} />
      ) : null}

      <ConfirmDialog
        open={confirmGoogleDisconnect}
        title={t.admin.integrationsGoogleDisconnectTitle}
        body={t.admin.integrationsGoogleDisconnectBody}
        confirmLabel={t.admin.integrationsGoogleDisconnect}
        cancelLabel={t.common.cancel}
        pending={busy}
        onConfirm={() => void onDisconnectGoogle()}
        onCancel={() => {
          if (!busy) setConfirmGoogleDisconnect(false);
        }}
      />
      <ConfirmDialog
        open={confirmCaldavDisconnect}
        title={t.admin.integrationsCaldavDisconnectTitle}
        body={t.admin.integrationsCaldavDisconnectBody}
        confirmLabel={t.admin.integrationsCaldavDisconnect}
        cancelLabel={t.common.cancel}
        pending={busy}
        onConfirm={() => void onDisconnectCaldav()}
        onCancel={() => {
          if (!busy) setConfirmCaldavDisconnect(false);
        }}
      />
    </div>
  );
}

function CaldavSetupGuide({
  prompt,
  appleLabel,
  androidLabel,
  appleSteps,
  androidHint,
  androidAlt,
  platform,
  onPlatformChange,
  syncHint,
}: {
  prompt: string;
  appleLabel: string;
  androidLabel: string;
  appleSteps: string[];
  androidHint: string;
  androidAlt: string;
  platform: CaldavPlatform | null;
  onPlatformChange: (platform: CaldavPlatform) => void;
  syncHint: string;
}) {
  return (
    <div className="caldav-setup">
      <p className="caldav-setup-prompt">{prompt}</p>
      <div className="caldav-platform-picker" role="group" aria-label={prompt}>
        <button
          type="button"
          className="caldav-platform-btn"
          aria-pressed={platform === "apple"}
          onClick={() => onPlatformChange("apple")}
        >
          {appleLabel}
        </button>
        <button
          type="button"
          className="caldav-platform-btn"
          aria-pressed={platform === "android"}
          onClick={() => onPlatformChange("android")}
        >
          {androidLabel}
        </button>
      </div>
      {platform === "apple" ? (
        <div className="caldav-setup-guide">
          <ol className="caldav-setup-steps">
            {appleSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="caldav-setup-hint">{syncHint}</p>
        </div>
      ) : null}
      {platform === "android" ? (
        <div className="caldav-setup-guide">
          <p className="caldav-setup-lead">{androidHint}</p>
          <p className="caldav-setup-hint">{androidAlt}</p>
          <p className="caldav-setup-hint">{syncHint}</p>
        </div>
      ) : null}
    </div>
  );
}

function IntegrationCard({
  open,
  onToggle,
  title,
  blurb,
  status,
  statusTone,
  icon,
  children,
}: {
  open: boolean;
  onToggle: () => void;
  title: string;
  blurb: string;
  status: string;
  statusTone: StatusTone;
  icon: ReactNode;
  children: ReactNode;
}) {
  const panelId = useId();

  return (
    <section className={`integration-card glass-panel${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="integration-card-header"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="integration-card-icon" aria-hidden>
          {icon}
        </span>
        <span className="integration-card-copy">
          <span className="integration-card-title">{title}</span>
          <span className="integration-card-blurb">{blurb}</span>
        </span>
        <span className={`integration-card-status is-${statusTone}`}>{status}</span>
        <ChevronDown className="integration-card-chevron" size={18} strokeWidth={1.75} aria-hidden />
      </button>
      <div
        id={panelId}
        role="region"
        aria-label={title}
        className="integration-card-body"
        inert={!open ? true : undefined}
      >
        <div className="integration-card-body-inner">{children}</div>
      </div>
    </section>
  );
}

function GoogleCalendarMark() {
  return (
    <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden>
      <rect width="32" height="32" rx="8" fill="#fff" />
      <rect x="5.5" y="7" width="21" height="19" rx="3" fill="#fff" stroke="#E8EAED" />
      <path d="M5.5 10.5h21V11c0-2.2-1.8-4-4-4h-13c-2.2 0-4 1.8-4 4v.5Z" fill="#1A73E8" />
      <rect x="9.2" y="5" width="2.2" height="5" rx="1.1" fill="#5F6368" />
      <rect x="20.6" y="5" width="2.2" height="5" rx="1.1" fill="#5F6368" />
      <text x="16" y="23.2" textAnchor="middle" fill="#1A73E8" fontSize="12" fontWeight="700" fontFamily="system-ui">
        31
      </text>
    </svg>
  );
}

function CaldavMark() {
  return (
    <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden>
      <rect width="32" height="32" rx="8" fill="#fff" />
      <rect x="6.5" y="7.5" width="19" height="18" rx="3.5" fill="#F7F3EF" stroke="#C9B8A8" />
      <path d="M6.5 12h19" stroke="#B8875A" strokeWidth="3.2" />
      <rect x="10.2" y="5" width="2.2" height="5" rx="1.1" fill="#8A7464" />
      <rect x="19.6" y="5" width="2.2" height="5" rx="1.1" fill="#8A7464" />
      <rect x="11" y="16.2" width="4" height="4" rx="1" fill="#B8875A" />
      <rect x="17" y="16.2" width="4" height="4" rx="1" fill="#D9CBBE" />
    </svg>
  );
}

function CopyRow({
  label,
  value,
  copyLabel,
  copiedLabel,
}: {
  label?: string;
  value: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function copyValue() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label ? <span className="text-sm font-medium">{label}</span> : null}
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
        <input
          readOnly
          type="text"
          value={value}
          data-copied={copied ? "true" : undefined}
          className="copy-lux-field min-h-11 min-w-0 w-full flex-1 truncate rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 font-mono text-xs sm:text-sm"
        />
        <button
          type="button"
          className="btn-ghost copy-lux-btn min-h-11 w-full shrink-0 sm:w-auto"
          data-copied={copied ? "true" : undefined}
          disabled={!value}
          aria-label={copied ? copiedLabel : copyLabel}
          onClick={() => void copyValue()}
        >
          <span className="copy-lux-icon" aria-hidden>
            {copied ? <Check className="size-4" strokeWidth={2.4} /> : <Copy className="size-3.5" strokeWidth={1.9} />}
          </span>
          <span className="copy-lux-label" aria-hidden>
            <span data-copy-idle>{copyLabel}</span>
            <span data-copy-done>{copiedLabel}</span>
          </span>
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? copiedLabel : ""}
        </span>
      </div>
    </div>
  );
}
