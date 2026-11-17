"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2, Loader2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { normalizeLocale, setLocale } from "@/lib/i18n"
import { setFullAuthSession, setOnboardingSession } from "@/lib/auth/authSession"
import { isPasswordCredentialsEnabledForUser } from "@/lib/auth/passwordCredentials"
import { isProfileSetupCompleteForUser } from "@/lib/auth/profileCompletion"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

type MeUser = {
    phone?: string | null
    locale?: string
    passwordCredentialsEnabled?: boolean
    profileSetupComplete?: boolean
}

export default function OAuthCallbackPage() {
    const router = useRouter()
    const params = useSearchParams()
    const t = useTranslation()
    const [error, setError] = useState<string | null>(null)
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading")

    const handleSuccess = useCallback(async (
        token: string,
        newUser: boolean,
        user: { locale?: string } | null,
        next: string
    ) => {
        let needsPasswordSetup = newUser
        let needsProfileSetup = false
        try {
            const res = await fetch(`${API_BASE}/api/v1/users/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            })
            if (res.ok) {
                const me = (await res.json()) as MeUser
                needsPasswordSetup = !isPasswordCredentialsEnabledForUser(me)
                needsProfileSetup = !needsPasswordSetup && !isProfileSetupCompleteForUser(me)
            } else if (newUser) {
                needsPasswordSetup = true
            }
        } catch {
            if (newUser) {
                needsPasswordSetup = true
            }
        }

        const nextParam = encodeURIComponent(next)
        if (needsPasswordSetup) {
            setOnboardingSession(token)
            router.replace(`/auth/set-password?next=${nextParam}`)
            return
        }

        if (needsProfileSetup) {
            setOnboardingSession(token)
            router.replace(`/auth/profile-setup?next=${nextParam}`)
            return
        }

        setFullAuthSession(token)

        const profileLocale = normalizeLocale(user?.locale)
        if (profileLocale) {
            setLocale(profileLocale)
        }
        setStatus("success")
        setTimeout(() => router.replace(next), 600)
    }, [router])

    useEffect(() => {
        const nextParam = params.get("next")
        const next = sanitizeNext(nextParam)
        const tokenParam = params.get("token")
        const newUserParam = params.get("newUser")

        const completeLogin = async () => {
            try {
                setStatus("loading")
                const tokenFromQuery = tokenParam && tokenParam.trim().length > 0 ? tokenParam : null
                if (tokenFromQuery) {
                    const newUser = newUserParam === "true"
                    handleSuccess(tokenFromQuery, newUser, null, next)
                    return
                }

                const res = await fetch(`${API_BASE}/api/auth/oauth/session`, {
                    method: "GET",
                    credentials: "include",
                })
                if (!res.ok) {
                    throw new Error(t.auth.loginError)
                }
                const data: { accessToken: string; newUser?: boolean; user?: { locale?: string } } = await res.json()
                if (!data.accessToken) {
                    throw new Error(t.auth.loginError)
                }
                handleSuccess(data.accessToken, Boolean(data.newUser), data.user || null, next)
            } catch (e: unknown) {
                const message = e instanceof Error ? e.message : t.auth.loginError
                setError(message)
                setStatus("error")
                setTimeout(() => router.replace("/auth/login?error=oauth"), 800)
            }
        }

        void completeLogin()
    }, [params, router, t, handleSuccess])

    const statusTitle =
        status === "error"
            ? t.common.error
            : status === "success"
                ? t.auth.loginSuccess
                : t.common.loading
    const statusSubtitle =
        status === "success"
            ? t.auth.oauthSuccessMessage
            : error ?? t.auth.authorizeToContinue

    return (
        <div className="min-h-[calc(100vh-var(--app-header-height))] flex items-center justify-center px-4">
            <div
                className={
                    status === "success"
                        ? "glass p-8 sm:p-10 rounded-3xl text-center max-w-xl w-full border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-white/80 to-rose-500/10 dark:from-emerald-500/15 dark:via-zinc-900/80 dark:to-rose-500/15 shadow-2xl"
                        : "glass p-6 rounded-2xl text-center max-w-md w-full"
                }
            >
                <div
                    className={
                        status === "success"
                            ? "mx-auto mb-4 w-16 h-16 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 flex items-center justify-center shadow-sm ring-1 ring-emerald-500/25"
                            : "mx-auto mb-3 w-12 h-12 rounded-full bg-white/80 dark:bg-white/10 flex items-center justify-center shadow-sm"
                    }
                >
                    {status === "success" ? (
                        <CheckCircle2 size={30} className="text-emerald-600" />
                    ) : (
                        <Loader2 size={22} className="animate-spin text-zinc-700 dark:text-zinc-300" />
                    )}
                </div>
                <div
                    className={
                        status === "success"
                            ? "text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100"
                            : "text-lg font-semibold text-zinc-900 dark:text-zinc-100"
                    }
                    suppressHydrationWarning
                >
                    {statusTitle}
                </div>
                <div
                    className={
                        status === "success"
                            ? "text-base sm:text-lg text-zinc-700 dark:text-zinc-300 mt-3 leading-relaxed"
                            : "text-sm text-zinc-600 dark:text-zinc-400 mt-2"
                    }
                    suppressHydrationWarning
                >
                    {statusSubtitle}
                </div>
            </div>
        </div>
    )
}

function sanitizeNext(next: string | null) {
    if (!next || !next.startsWith("/") || next.startsWith("//")) {
        return "/"
    }
    if (next.startsWith("/auth/")) {
        return "/"
    }
    return next
}

