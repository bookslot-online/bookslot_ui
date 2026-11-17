"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Apple, Globe } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"

type OAuthProviderId = "google" | "apple"

type OAuthProviderStatus = {
    id: string
    enabled: boolean
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

const PROVIDER_CONFIG: Record<OAuthProviderId, { labelKey: "continueWithGoogle" | "continueWithApple"; icon: React.ReactElement }> = {
    google: { labelKey: "continueWithGoogle", icon: <Globe size={16} /> },
    apple: { labelKey: "continueWithApple", icon: <Apple size={16} /> },
}

type OAuthQuickLoginProps = {
    /** Blocks OAuth buttons (e.g. password/OAuth rate limit from the same client). */
    disabled?: boolean
}

export function OAuthQuickLogin({ disabled = false }: OAuthQuickLoginProps) {
    const t = useTranslation()
    const [providers, setProviders] = useState<OAuthProviderStatus[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const loadProviders = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch(`${API_BASE}/api/auth/oauth/providers`, {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            })
            if (!res.ok) {
                throw new Error(t.auth.loginError)
            }
            const data: { providers?: OAuthProviderStatus[] } = await res.json()
            setProviders(Array.isArray(data.providers) ? data.providers : [])
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : t.auth.loginError
            setError(message)
        } finally {
            setLoading(false)
        }
    }, [t])

    useEffect(() => {
        void loadProviders()
    }, [loadProviders])

    const availableProviders = useMemo(() => {
        return providers
            .filter((provider) => provider.id in PROVIDER_CONFIG)
            .filter((provider) => provider.enabled)
            .map((provider) => ({
                id: provider.id as OAuthProviderId,
            }))
    }, [providers])

    const startOAuth = useCallback((provider: OAuthProviderId) => {
        if (disabled) return
        const params = new URLSearchParams(window.location.search)
        let next = params.get("next") || "/"
        if (!next.startsWith("/")) next = "/"
        if (next.startsWith("/auth/")) next = "/"
        window.location.href = `${API_BASE}/api/auth/oauth/${provider}/start?next=${encodeURIComponent(next)}`
    }, [disabled])

    if (loading) {
        return (
            <div className="space-y-3">
                {[0, 1].map((idx) => (
                    <div
                        key={idx}
                        className="w-full h-11 rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/5 animate-pulse"
                    />
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <div className="text-sm text-zinc-600 dark:text-zinc-400 text-center" suppressHydrationWarning>
                {error}
            </div>
        )
    }
    if (availableProviders.length === 0) {
        return null
    }

    return (
        <div className="space-y-3">
            {availableProviders.map((provider) => {
                const config = PROVIDER_CONFIG[provider.id]
                return (
                    <button
                        key={provider.id}
                        type="button"
                        onClick={() => startOAuth(provider.id)}
                        disabled={disabled}
                        className="w-full h-11 rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-white/90 dark:disabled:hover:bg-white/5"
                    >
                        {config.icon}
                        <span className="text-sm" suppressHydrationWarning>
                            {t.auth[config.labelKey]}
                        </span>
                    </button>
                )
            })}
        </div>
    )
}
