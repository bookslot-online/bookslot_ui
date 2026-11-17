"use client"

import { useState, useCallback, useEffect } from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"
import { 
    Monitor, 
    Smartphone, 
    Tablet, 
    Laptop, 
    X, 
    Trash2, 
    AlertTriangle,
    Loader2
} from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale } from "@/lib/i18n"
import { fetchJSON } from "@/lib/api"
import { LuxuryCheckbox } from "@/components/ui/LuxuryCheckbox"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

type ActiveSession = {
    id: string
    deviceId: string
    deviceInfo: string
    userAgent?: string
    ipAddress?: string
    location?: string
    createdAt: string
    lastActivity: string
    isCurrentSession: boolean
}

type SessionLimitModalProps = {
    activeSessions: ActiveSession[]
    maxSessions: number
    onSessionRemoved: () => void
    onDismiss?: () => void
}

function getDeviceIcon(deviceInfo: string) {
    const info = deviceInfo.toLowerCase()
    if (info.includes("android") || info.includes("iphone") || info.includes("ipad")) {
        return Smartphone
    } else if (info.includes("ipad") || info.includes("tablet")) {
        return Tablet
    } else if (info.includes("mac") || info.includes("windows") || info.includes("linux")) {
        return Laptop
    }
    return Monitor
}

function formatDate(dateString: string, t: ReturnType<typeof useTranslation>): string {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return t.common.timeJustNow
    if (diffMins < 60) return t.common.timeMinutesAgo.replace("{minutes}", String(diffMins))
    if (diffHours < 24) return t.common.timeHoursAgo.replace("{hours}", String(diffHours))
    if (diffDays < 7) return t.common.timeDaysAgo.replace("{days}", String(diffDays))
    
    // Map our locale codes to browser locale strings
    const localeMap: Record<string, string> = {
        "uk": "uk-UA",
        "ru": "ru-RU",
        "en": "en-US",
        "de": "de-DE",
        "fr": "fr-FR",
        "es": "es-ES",
        "pt-BR": "pt-BR",
        "pl": "pl-PL",
    }
    const appLocale = getLocale()
    const browserLocale = localeMap[appLocale] || "en-US"
    
    return date.toLocaleDateString(browserLocale, { 
        day: "numeric", 
        month: "short",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined
    })
}

const LOOPBACK_IPS = new Set(["127.0.0.1", "::1", "0:0:0:0:0:0:0:1"])

function formatIpAddress(ip?: string, t?: ReturnType<typeof useTranslation>): string | null {
    if (!ip) return null
    const normalized = ip.trim()
    if (!normalized) return null
    if (LOOPBACK_IPS.has(normalized)) {
        return t?.auth.localDevice ?? "This device"
    }
    return normalized
}

export function SessionLimitModal({ 
    activeSessions, 
    maxSessions, 
    onSessionRemoved,
    onDismiss 
}: SessionLimitModalProps) {
    const t = useTranslation()
    const [removingSessionId, setRemovingSessionId] = useState<string | null>(null)
    const [dontShowAgain, setDontShowAgain] = useState(false)
    const [showConfirm, setShowConfirm] = useState<string | null>(null)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const handleRemoveSession = useCallback(async (sessionId: string, deviceId: string) => {
        if (showConfirm !== sessionId) {
            setShowConfirm(sessionId)
            return
        }

        try {
            setRemovingSessionId(sessionId)
            
            await fetchJSON<void>(`${API_BASE}/api/v1/users/sessions/${deviceId}`, {
                method: "DELETE"
            })

            // Save preference if checked
            if (dontShowAgain) {
                localStorage.setItem("session_limit_dont_show_confirm", "true")
            }

            onSessionRemoved()
        } catch (error) {
            console.error("Failed to remove session:", error)
            const errorMessage = error instanceof Error ? error.message : "Failed to remove session"
            alert(errorMessage)
        } finally {
            setRemovingSessionId(null)
            setShowConfirm(null)
        }
    }, [showConfirm, dontShowAgain, onSessionRemoved])

    if (!mounted) return null

    const dontShowConfirm = localStorage.getItem("session_limit_dont_show_confirm") === "true"

    return createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-black/10 bg-zinc-100 p-6 shadow-2xl sm:p-8 dark:border-sushiboss-ash/20 dark:bg-[#0f1612]">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-start gap-4 flex-1">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-500/20">
                            <AlertTriangle size={24} className="text-amber-500" />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
                                {t.auth.sessionLimitExceeded}
                            </h2>
                            <p className="text-zinc-600 dark:text-zinc-400">
                                {t.auth.sessionLimitMessage?.replace("{maxSessions}", String(maxSessions))}
                            </p>
                        </div>
                    </div>
                    {onDismiss && (
                        <button
                            onClick={onDismiss}
                            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                {/* Sessions List - Full Width */}
                <div className="space-y-3 mb-6 -mx-2 px-2">
                    {activeSessions.map((session) => {
                        const DeviceIcon = getDeviceIcon(session.deviceInfo)
                        const isRemoving = removingSessionId === session.id
                        const isConfirming = showConfirm === session.id
                        const displayIp = formatIpAddress(session.ipAddress, t)

                        return (
                            <div
                                key={session.id}
                                className={clsx(
                                    "glass p-4 rounded-2xl border transition",
                                    session.isCurrentSession
                                        ? "border-fuchsia-500/40 bg-fuchsia-500/5"
                                        : "border-black/10 dark:border-white/10"
                                )}
                            >
                                <div className="flex items-start gap-3 mb-3">
                                    <div className={clsx(
                                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                                        session.isCurrentSession
                                            ? "bg-fuchsia-500/20"
                                            : "bg-zinc-200/50 dark:bg-white/10"
                                    )}>
                                        <DeviceIcon 
                                            size={20} 
                                            className={session.isCurrentSession ? "text-fuchsia-500" : "text-zinc-600 dark:text-zinc-400"}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">
                                                {session.deviceInfo}
                                            </p>
                                            {session.isCurrentSession && (
                                                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-400 shrink-0">
                                                    {t.auth.currentSession}
                                                </span>
                                            )}
                                        </div>
                                        {displayIp && (
                                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                                {displayIp}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 flex-1">
                                        <div className="flex items-center justify-between">
                                            <span>{t.auth.loggedInAt}:</span>
                                            <span className="font-medium">{formatDate(session.createdAt, t)}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>{t.auth.lastActivity}:</span>
                                            <span className="font-medium">{formatDate(session.lastActivity, t)}</span>
                                        </div>
                                    </div>
                                    {!session.isCurrentSession && (
                                        <button
                                            onClick={() => handleRemoveSession(session.id, session.deviceId)}
                                            disabled={isRemoving}
                                            className={clsx(
                                                "w-9 h-9 rounded-lg flex items-center justify-center transition shrink-0",
                                                isConfirming
                                                    ? "bg-rose-500/20 text-rose-600 dark:text-rose-400"
                                                    : "hover:bg-rose-500/10 text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400",
                                                isRemoving && "opacity-50 cursor-not-allowed"
                                            )}
                                            title={t.auth.removeSession}
                                        >
                                            {isRemoving ? (
                                                <Loader2 size={16} className="animate-spin" />
                                            ) : (
                                                <Trash2 size={16} />
                                            )}
                                        </button>
                                    )}
                                </div>

                                {isConfirming && !dontShowConfirm && (
                                    <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                        <p className="text-xs text-amber-700 dark:text-amber-300 mb-2">
                                            {t.auth.removeSessionWarning}
                                        </p>
                                        <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                                            <LuxuryCheckbox
                                                checked={dontShowAgain}
                                                onChange={setDontShowAgain}
                                                aria-label={t.auth.dontShowAgain}
                                            />
                                            <span onClick={() => setDontShowAgain(v => !v)} className="select-none">
                                                {t.auth.dontShowAgain}
                                            </span>
                                        </label>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-black/10 dark:border-white/10">
                    {onDismiss && (
                        <button
                            onClick={onDismiss}
                            className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition"
                        >
                            {t.common.cancel}
                        </button>
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}

