"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import {
  disableMfa as disableMfaRequest,
  fetchMfaStatus,
  shouldShowEnableTotp,
  startTotpSetup,
  verifyTotpSetup,
} from "@/lib/users/mfaApi";

export function MfaSecurityPanel() {
  const t = useBookslotTranslation();
  const queryClient = useQueryClient();
  const {
    data: status,
    isLoading: loading,
    error: statusError,
  } = useQuery({
    queryKey: ["mfa", "status"],
    queryFn: fetchMfaStatus,
  });
  const [error, setError] = useState<string | null>(null);
  const [totpUrl, setTotpUrl] = useState<string | null>(null);
  const [setupCode, setSetupCode] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [pending, setPending] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  async function startTotp() {
    setError(null);
    setPending(true);
    try {
      const data = await startTotpSetup();
      setTotpUrl(data.otpauthUrl);
      setSetupCode("");
      setRecoveryCodes(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.security.setupFailed);
    } finally {
      setPending(false);
    }
  }

  async function verifyTotp() {
    setError(null);
    setPending(true);
    try {
      const data = await verifyTotpSetup(setupCode.trim());
      setRecoveryCodes(data.recoveryCodes ?? null);
      setTotpUrl(null);
      await queryClient.invalidateQueries({ queryKey: ["mfa", "status"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : t.security.verifyFailed);
    } finally {
      setPending(false);
    }
  }

  async function disableMfa() {
    setError(null);
    setPending(true);
    try {
      await disableMfaRequest(disableCode.trim());
      setDisableCode("");
      await queryClient.invalidateQueries({ queryKey: ["mfa", "status"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : t.security.disableFailed);
    } finally {
      setPending(false);
    }
  }

  const statusMessage = statusError instanceof Error ? statusError.message : t.security.statusFailed;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t.security.title}</h1>
        <p className="mt-1 text-sm text-foreground/70">{t.security.subtitle}</p>
      </div>

      {loading && <p className="text-sm text-foreground/60">{t.security.loading}</p>}
      {(error || statusError) && (
        <p className="text-sm text-[var(--danger)]">{error ?? statusMessage}</p>
      )}

      {status && (
        <div className="glass-panel rounded-2xl p-5 text-sm">
          <p>
            {t.security.statusLabel}:{" "}
            <strong>{status.enabled ? t.security.enabled : t.security.disabled}</strong>
            {status.method ? ` (${status.method})` : ""}
          </p>
          {status.recoveryCodesRemaining != null && (
            <p className="mt-1 text-foreground/70">
              {t.security.recoveryRemaining.replace("{count}", String(status.recoveryCodesRemaining))}
            </p>
          )}
        </div>
      )}

      {shouldShowEnableTotp(status) && (
        <section className="glass-panel space-y-4 rounded-2xl p-5">
          <h2 className="font-medium">{t.security.enableTotp}</h2>
          {!totpUrl ? (
            <button
              type="button"
              disabled={pending}
              className="btn-primary focus-ring px-5 disabled:opacity-50"
              onClick={() => void startTotp()}
            >
              {t.security.startSetup}
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-xs break-all text-foreground/70">{t.security.addToAuthenticator}</p>
              <a className="text-sm text-[var(--accent)] underline underline-offset-4" href={totpUrl}>
                {t.security.otpauthLink}
              </a>
              <label className="block text-sm">
                {t.security.appCode}
                <input
                  className="field-control focus-ring mt-1 w-full max-w-xs"
                  value={setupCode}
                  onChange={(e) => setSetupCode(e.target.value)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                />
              </label>
              <button
                type="button"
                disabled={pending || setupCode.length < 6}
                className="btn-primary focus-ring px-5 disabled:opacity-50"
                onClick={() => void verifyTotp()}
              >
                {t.security.verifyEnable}
              </button>
            </div>
          )}
        </section>
      )}

      {recoveryCodes && recoveryCodes.length > 0 && (
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-medium">{t.security.recoveryCodes}</h2>
          <ul className="mt-3 space-y-1 font-mono text-xs">
            {recoveryCodes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      {status?.enabled && (
        <section className="glass-panel space-y-3 rounded-2xl p-5">
          <h2 className="font-medium">{t.security.disableTitle}</h2>
          <label className="block text-sm">
            {t.security.currentCode}
            <input
              className="field-control focus-ring mt-1 w-full max-w-xs"
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value)}
              inputMode="numeric"
            />
          </label>
          <button
            type="button"
            disabled={pending || disableCode.length < 6}
            className="rounded-full border border-[var(--danger)]/50 px-5 py-2 text-sm text-[var(--danger)] disabled:opacity-50"
            onClick={() => void disableMfa()}
          >
            {t.security.disable}
          </button>
        </section>
      )}
    </div>
  );
}
