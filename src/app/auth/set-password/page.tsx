"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import clsx from "clsx"
import { Eye, EyeOff, Loader2, Lock } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { ApiRequestError, fetchJSON } from "@/lib/api"
import {
    getBearerToken,
    normalizeIncompleteAuthState,
    setFullAuthSession,
    setOnboardingSession,
} from "@/lib/auth/authSession"
import { isPasswordCredentialsEnabledForUser } from "@/lib/auth/passwordCredentials"
import { isProfileSetupCompleteForUser } from "@/lib/auth/profileCompletion"
import { formatUnexpectedErrorMessage } from "@/lib/sushiboss/unexpectedErrorMessage"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

type MeUser = {
    email?: string
    phone?: string | null
    passwordCredentialsEnabled?: boolean
    profileSetupComplete?: boolean
}

type SetPasswordResponse = {
    accessToken: string
    user?: MeUser | null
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

export default function SetPasswordPage() {
    const router = useRouter()
    const params = useSearchParams()
    const t = useTranslation()
    const [loading, setLoading] = useState(true)
    const [pending, setPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [showPass, setShowPass] = useState(false)
    const [showPass2, setShowPass2] = useState(false)
    const [touched, setTouched] = useState<Record<string, boolean>>({})

    const nextPath = useMemo(() => sanitizeNext(params.get("next")), [params])

    useEffect(() => {
        normalizeIncompleteAuthState()
        const token = getBearerToken()
        if (!token) {
            router.replace(`/auth/login?next=${encodeURIComponent("/auth/set-password")}`)
            return
        }
        void (async () => {
            try {
                const me = await fetchJSON<MeUser>(`${API_BASE}/api/v1/users/me`, undefined, true)
                if (isPasswordCredentialsEnabledForUser(me)) {
                    if (!isProfileSetupCompleteForUser(me)) {
                        setOnboardingSession(token)
                        router.replace(`/auth/profile-setup?next=${encodeURIComponent(nextPath)}`)
                        return
                    }
                    const refresh = await fetchJSON<SetPasswordResponse>(
                        `${API_BASE}/api/v1/users/me/refresh-session`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                            },
                        },
                        true
                    )
                    if (refresh.accessToken) {
                        setFullAuthSession(refresh.accessToken)
                    }
                    router.replace(nextPath)
                    return
                }
                setEmail(me.email || "")
            } catch (e: unknown) {
                if (e instanceof ApiRequestError && e.status === 401) {
                    router.replace("/auth/login?error=session-expired")
                    return
                }
                setError(formatUnexpectedErrorMessage(t.shop))
            } finally {
                setLoading(false)
            }
        })()
    }, [nextPath, router, t.shop])

    const passError = useMemo(() => {
        if (!touched.password) return ""
        if (!password) return t.auth.enterPassword
        if (password.length < 8) return t.auth.min8Chars
        if (!/[A-Z]/.test(password)) return t.auth.addUppercase
        if (!/[0-9]/.test(password)) return t.auth.addNumber
        if (!/[^A-Za-z0-9]/.test(password)) return t.auth.addSpecialChar
        return ""
    }, [password, touched.password, t])

    const confirmError = useMemo(() => {
        if (!touched.confirm) return ""
        if (confirm !== password) return t.auth.passwordsDontMatch
        return ""
    }, [confirm, password, touched.confirm, t])

    const isValid = !passError && !confirmError && password && confirm

    const submit = async () => {
        setTouched({ password: true, confirm: true })
        if (!isValid) return

        setPending(true)
        setError(null)
        try {
            const token = getBearerToken()
            const data = await fetchJSON<SetPasswordResponse>(`${API_BASE}/api/v1/users/me/password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ password }),
            }, true)

            if (!data.accessToken) {
                throw new Error(t.auth.passwordSetupRequired)
            }

            setOnboardingSession(data.accessToken)

            const me = data.user
            if (!isProfileSetupCompleteForUser(me)) {
                router.replace(`/auth/profile-setup?next=${encodeURIComponent(nextPath)}`)
                return
            }

            const refresh = await fetchJSON<SetPasswordResponse>(
                `${API_BASE}/api/v1/users/me/refresh-session`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${data.accessToken}`,
                    },
                },
                true
            )
            if (!refresh.accessToken) {
                throw new Error(t.auth.passwordSetupRequired)
            }
            setFullAuthSession(refresh.accessToken)
            router.replace(nextPath)
        } catch (e: unknown) {
            if (e instanceof ApiRequestError && e.status === 401) {
                router.replace("/auth/login?error=session-expired")
                return
            }
            const message = e instanceof Error ? e.message : formatUnexpectedErrorMessage(t.shop)
            setError(message)
        } finally {
            setPending(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-[calc(100vh-var(--app-header-height))] flex items-center justify-center px-4">
                <Loader2 className="animate-spin text-zinc-600" size={28} />
            </div>
        )
    }

    return (
        <div className="min-h-[calc(100vh-var(--app-header-height))] flex items-center justify-center px-4 py-10">
            <div className="glass p-6 sm:p-8 rounded-3xl w-full max-w-md">
                <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{t.auth.setPasswordTitle}</h1>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">{t.auth.setPasswordDescription}</p>
                {email && (
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-3">
                        {t.common.emailAddress}: <span className="font-medium">{email}</span>
                    </p>
                )}

                <div className="mt-6 space-y-4">
                    <div>
                        <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {t.auth.password}
                        </label>
                        <div
                            className={clsx(
                                "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                "bg-white/90 dark:bg-white/5 backdrop-blur",
                                passError
                                    ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                    : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                            )}
                        >
                            <Lock size={16} className="opacity-70" />
                            <input
                                type={showPass ? "text" : "password"}
                                autoComplete="new-password"
                                className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100"
                                placeholder={t.auth.createPassword}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                onBlur={() => setTouched(x => ({ ...x, password: true }))}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPass(v => !v)}
                                className="w-8 h-8 rounded-lg grid place-items-center hover:bg-black/5 dark:hover:bg-white/10"
                            >
                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t.auth.passwordRequirements}</div>
                        {passError && <div className="mt-1 text-xs text-rose-500">{passError}</div>}
                    </div>

                    <div>
                        <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {t.auth.confirmPassword}
                        </label>
                        <div
                            className={clsx(
                                "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                "bg-white/90 dark:bg-white/5 backdrop-blur",
                                confirmError
                                    ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                    : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                            )}
                        >
                            <Lock size={16} className="opacity-70" />
                            <input
                                type={showPass2 ? "text" : "password"}
                                autoComplete="new-password"
                                className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100"
                                placeholder={t.auth.repeatPassword}
                                value={confirm}
                                onChange={e => setConfirm(e.target.value)}
                                onBlur={() => setTouched(x => ({ ...x, confirm: true }))}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPass2(v => !v)}
                                className="w-8 h-8 rounded-lg grid place-items-center hover:bg-black/5 dark:hover:bg-white/10"
                            >
                                {showPass2 ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {confirmError && <div className="mt-1 text-xs text-rose-500">{confirmError}</div>}
                    </div>

                    {error && (
                        <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                            {error}
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => void submit()}
                        disabled={!isValid || pending}
                        className="btn-primary w-full h-11 rounded-2xl disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                        {pending ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                {t.auth.settingPassword}
                            </>
                        ) : (
                            t.common.next
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
