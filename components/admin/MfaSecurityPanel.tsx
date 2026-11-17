"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJSON } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

type MfaStatus = { enabled: boolean; method?: string | null; recoveryCodesRemaining?: number | null };

export function MfaSecurityPanel() {
  const queryClient = useQueryClient();
  const {
    data: status,
    isLoading: loading,
    error: statusError,
  } = useQuery({
    queryKey: ["mfa", "status"],
    queryFn: () => fetchJSON<MfaStatus>(`${API_BASE}/api/v1/mfa/status`),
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
      const data = await fetchJSON<{ secret: string; otpauthUrl: string }>(`${API_BASE}/api/v1/mfa/totp/setup`, {
        method: "POST",
      });
      setTotpUrl(data.otpauthUrl);
      setSetupCode("");
      setRecoveryCodes(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "setup_failed");
    } finally {
      setPending(false);
    }
  }

  async function verifyTotp() {
    setError(null);
    setPending(true);
    try {
      const data = await fetchJSON<{ recoveryCodes?: string[] }>(`${API_BASE}/api/v1/mfa/totp/verify`, {
        method: "POST",
        body: JSON.stringify({ code: setupCode.trim() }),
      });
      setRecoveryCodes(data.recoveryCodes ?? null);
      setTotpUrl(null);
      await queryClient.invalidateQueries({ queryKey: ["mfa", "status"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "verify_failed");
    } finally {
      setPending(false);
    }
  }

  async function disableMfa() {
    setError(null);
    setPending(true);
    try {
      await fetchJSON(`${API_BASE}/api/v1/mfa/disable`, {
        method: "POST",
        body: JSON.stringify({ code: disableCode.trim() }),
      });
      setDisableCode("");
      await queryClient.invalidateQueries({ queryKey: ["mfa", "status"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "disable_failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Zabezpečení (MFA)</h1>
        <p className="mt-1 text-sm text-foreground/70">TOTP přes bookslot API (`/api/v1/mfa/*` na beauty_server).</p>
      </div>

      {loading && <p className="text-sm text-foreground/60">Načítání…</p>}
      {(error || statusError) && (
        <p className="text-sm text-red-600">
          {error ?? (statusError instanceof Error ? statusError.message : "status_failed")}
        </p>
      )}

      {status && (
        <div className="glass-panel rounded-2xl p-5 text-sm">
          <p>
            Stav:{" "}
            <strong>{status.enabled ? "zapnuto" : "vypnuto"}</strong>
            {status.method ? ` (${status.method})` : ""}
          </p>
          {status.recoveryCodesRemaining != null && (
            <p className="mt-1 text-foreground/70">Zbývající recovery kódy: {status.recoveryCodesRemaining}</p>
          )}
        </div>
      )}

      {!status?.enabled && (
        <section className="glass-panel space-y-4 rounded-2xl p-5">
          <h2 className="font-medium">Zapnout TOTP</h2>
          {!totpUrl ? (
            <button
              type="button"
              disabled={pending}
              className="rounded-full bg-[var(--accent,#c9a27a)] px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
              onClick={() => void startTotp()}
            >
              Spustit nastavení
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-xs break-all text-foreground/70">Přidejte účet do Authenticatoru:</p>
              <a className="text-sm text-[var(--accent,#c9a27a)] underline" href={totpUrl}>
                otpauth odkaz
              </a>
              <label className="block text-sm">
                Kód z aplikace
                <input
                  className="mt-1 w-full max-w-xs rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                  value={setupCode}
                  onChange={(e) => setSetupCode(e.target.value)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                />
              </label>
              <button
                type="button"
                disabled={pending || setupCode.length < 6}
                className="rounded-full bg-[var(--accent,#c9a27a)] px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                onClick={() => void verifyTotp()}
              >
                Ověřit a zapnout
              </button>
            </div>
          )}
        </section>
      )}

      {recoveryCodes && recoveryCodes.length > 0 && (
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-medium">Recovery kódy (uložte si je)</h2>
          <ul className="mt-3 font-mono text-xs space-y-1">
            {recoveryCodes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      {status?.enabled && (
        <section className="glass-panel space-y-3 rounded-2xl p-5">
          <h2 className="font-medium">Vypnout MFA</h2>
          <label className="block text-sm">
            Aktuální TOTP kód
            <input
              className="mt-1 w-full max-w-xs rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value)}
              inputMode="numeric"
            />
          </label>
          <button
            type="button"
            disabled={pending || disableCode.length < 6}
            className="rounded-full border border-red-500/50 px-5 py-2 text-sm text-red-600 disabled:opacity-50"
            onClick={() => void disableMfa()}
          >
            Vypnout MFA
          </button>
        </section>
      )}
    </div>
  );
}