"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2, Phone } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale, normalizeLocale, setLocale, type Locale } from "@/lib/i18n"
import { ApiRequestError, fetchJSON } from "@/lib/api"
import {
    getBearerToken,
    normalizeIncompleteAuthState,
    setFullAuthSession,
} from "@/lib/auth/authSession"
import { isPasswordCredentialsEnabledForUser } from "@/lib/auth/passwordCredentials"
import { isProfileSetupCompleteForUser } from "@/lib/auth/profileCompletion"
import {
    checkPhoneAvailability,
    isValidPhoneNumber,
    normalizePhoneInput,
} from "@/lib/phone/phoneVerificationApi"
import {
    SequentialAccountVerification,
    type AccountVerificationResult,
} from "@/components/SequentialAccountVerification"
import { LanguageSelect } from "@/components/sushiboss/LanguageSelect"
import { getLanguageOptions } from "@/lib/profile/setupOptions"
import { formatUnexpectedErrorMessage } from "@/lib/sushiboss/unexpectedErrorMessage"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

type MeUser = {
    login?: string
    email?: string
    phone?: string | null
    locale?: string
    passwordCredentialsEnabled?: boolean
    profileSetupComplete?: boolean
}

type RefreshSessionResponse = {
    accessToken: string
}

function resolveBrowserTimezone(): string {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Kyiv"
    } catch {
        return "Europe/Kyiv"
    }
}

export default function ProfileSetupPage() {
    const router = useRouter()
    const params = useSearchParams()
    const t = useTranslation()
    const [loading, setLoading] = useState(true)
    const [pending, setPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [userLogin, setUserLogin] = useState("")
    const [email, setEmail] = useState("")
    const [phone, setPhone] = useState("")
    const [phoneAvailable, setPhoneAvailable] = useState<boolean | null>(null)
    const [checkingPhone, setCheckingPhone] = useState(false)
    const [language, setLanguage] = useState<Locale>("uk")
    const [phase, setPhase] = useState<"details" | "verify">("details")
    const languageOptions = useMemo(() => getLanguageOptions(), [])

    const nextPath = useMemo(() => {
        const next = params.get("next")
        if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/auth/")) {
            return "/"
        }
        return next
    }, [params])

    useEffect(() => {
        normalizeIncompleteAuthState()
        const token = getBearerToken()
        if (!token) {
            router.replace(`/auth/login?next=${encodeURIComponent("/auth/profile-setup")}`)
            return
        }
        void (async () => {
            try {
                const me = await fetchJSON<MeUser>(`${API_BASE}/api/v1/users/me`, undefined, true)
                if (!isPasswordCredentialsEnabledForUser(me)) {
                    router.replace(`/auth/set-password?next=${encodeURIComponent(nextPath)}`)
                    return
                }
                if (isProfileSetupCompleteForUser(me)) {
                    const refresh = await fetchJSON<RefreshSessionResponse>(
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
                setUserLogin(me.login || "")
                setEmail(me.email || "")
                const profileLocale = normalizeLocale(me.locale)
                if (profileLocale) {
                    setLanguage(profileLocale)
                }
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

    useEffect(() => {
        const ac = new AbortController()
        const handler = window.setTimeout(async () => {
            if (!phone.trim() || !isValidPhoneNumber(phone)) {
                setPhoneAvailable(null)
                setCheckingPhone(false)
                return
            }
            setCheckingPhone(true)
            try {
                const available = await checkPhoneAvailability(phone, userLogin || undefined)
                if (!ac.signal.aborted) {
                    setPhoneAvailable(available)
                }
            } catch {
                if (!ac.signal.aborted) {
                    setPhoneAvailable(null)
                }
            } finally {
                if (!ac.signal.aborted) {
                    setCheckingPhone(false)
                }
            }
        }, 450)
        return () => {
            ac.abort()
            window.clearTimeout(handler)
        }
    }, [phone, userLogin])

    const phoneError = useMemo(() => {
        if (!phone.trim()) return t.auth.phoneRequired
        if (!isValidPhoneNumber(phone)) return t.auth.phoneInvalidFormat
        if (phoneAvailable === false) return t.auth.phoneVerificationPhoneTaken
        return ""
    }, [phone, phoneAvailable, t])

    const startVerification = () => {
        setError(null)
        if (phoneError) {
            setError(phoneError)
            return
        }
        setPhase("verify")
    }

    const finishSetup = useCallback(
        async ({ emailVerificationToken, phoneVerificationToken, phone: verifiedPhone }: AccountVerificationResult) => {
            setPending(true)
            setError(null)
            try {
                const token = getBearerToken()
                const normalized = normalizeLocale(language) || "uk"
                const res = await fetch(`${API_BASE}/api/v1/users/me`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({
                        phone: verifiedPhone,
                        phoneVerificationToken,
                        emailVerificationToken,
                        locale: normalized === "uk" ? "uk-UA" : normalized,
                        zoneId: resolveBrowserTimezone(),
                        parameters: { language: normalized },
                    }),
                })
                if (!res.ok) {
                    const data = await res.json().catch(() => null)
                    throw new Error(data?.message || t.auth.phoneVerificationVerifyFailed)
                }
                const refresh = await fetchJSON<RefreshSessionResponse>(
                    `${API_BASE}/api/v1/users/me/refresh-session`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            ...(token ? { Authorization: `Bearer ${token}` } : {}),
                        },
                    },
                    true
                )
                if (!refresh.accessToken) {
                    throw new Error(t.auth.phoneVerificationVerifyFailed)
                }
                setFullAuthSession(refresh.accessToken)
                setLocale(language)
                router.replace(nextPath)
                router.refresh()
            } catch (e: unknown) {
                if (e instanceof Error && e.message === "Unauthorized") {
                    setError(formatUnexpectedErrorMessage(t.shop))
                } else {
                    setError(
                        e instanceof Error ? e.message : formatUnexpectedErrorMessage(t.shop)
                    )
                }
                setPhase("verify")
            } finally {
                setPending(false)
            }
        },
        [language, nextPath, router, t.auth.phoneVerificationVerifyFailed, t.shop]
    )

    if (loading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <Loader2 className="animate-spin" />
            </div>
        )
    }

    const authToken = typeof window !== "undefined" ? getBearerToken() : null

    return (
        <main className="min-h-screen flex items-center justify-center py-8 px-4">
            <div className="w-full max-w-lg">
                <div className="glass p-6 rounded-2xl space-y-4">
                    <div className="text-center">
                        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                            {t.auth.profileSetup}
                        </h1>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                            {t.auth.profileSetupDescription}
                        </p>
                    </div>

                    {phase === "details" ? (
                        <>
                            <div>
                                <label className="block mb-1 text-sm font-medium">{t.auth.phone}</label>
                                <div className="h-11 w-full rounded-2xl border px-3 flex items-center gap-2 bg-white/90 dark:bg-white/5 border-black/10 dark:border-white/10">
                                    <Phone size={16} className="opacity-70" />
                                    <input
                                        value={phone}
                                        onChange={e => setPhone(normalizePhoneInput(e.target.value))}
                                        className="flex-1 bg-transparent outline-none"
                                        placeholder={t.auth.phonePlaceholder}
                                    />
                                </div>
                                {checkingPhone && phone.trim() && isValidPhoneNumber(phone) ? (
                                    <div className="mt-1 text-xs text-zinc-500">{t.auth.checkingAvailability}</div>
                                ) : null}
                                {phoneError && phone && (
                                    <div className="mt-1 text-xs text-rose-500">{phoneError}</div>
                                )}
                            </div>
                            <div className="relative z-20">
                                <label className="block text-sm mb-1">{t.auth.language}</label>
                                <LanguageSelect
                                    options={languageOptions}
                                    value={language}
                                    onChange={setLanguage}
                                    menuPlacement="above"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={startVerification}
                                disabled={
                                    !!phoneError ||
                                    !phone.trim() ||
                                    checkingPhone ||
                                    phoneAvailable === false
                                }
                                className={clsx(
                                    "relative z-0 btn-primary w-full h-11 rounded-2xl",
                                    phoneError && "opacity-60"
                                )}
                            >
                                {t.common.next}
                            </button>
                        </>
                    ) : (
                        <SequentialAccountVerification
                            email={email}
                            phone={phone}
                            purpose="OAUTH_ONBOARDING"
                            authToken={authToken}
                            onComplete={finishSetup}
                        />
                    )}

                    {error && (
                        <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                            {error}
                        </div>
                    )}
                    {pending && (
                        <div className="flex justify-center">
                            <Loader2 className="animate-spin" />
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}
