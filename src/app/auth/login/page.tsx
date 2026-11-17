"use client"

import {useCallback, useEffect, useMemo, useRef, useState} from "react"
import {useRouter, useSearchParams} from "next/navigation"
import clsx from "clsx"
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, User2, XCircle } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { normalizeLocale, setLocale } from "@/lib/i18n"
import { SessionLimitModal } from "@/components/SessionLimitModal"
import { OAuthQuickLogin } from "@/components/OAuthQuickLogin"
import { LuxuryCheckbox } from "@/components/ui/LuxuryCheckbox"
import { applyAuthSessionForToken, resolveOnboardingRedirectPath } from "@/lib/auth/authSession"
import { resolveAuthLoginError } from "@/lib/auth/resolveAuthLoginError"

type FormState = {
    identifier: string
    password: string
    remember: boolean
}

type MfaChallenge = {
    challengeId: string
    method: "TOTP" | "EMAIL" | "SMS"
    emailHint?: string | null
    phoneHint?: string | null
}

type MfaVerifyFeedback = "idle" | "loading" | "success" | "error"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
const MFA_EMAIL_SENT_HIDE_MS = 4000
const MFA_EMAIL_RESEND_COOLDOWN_SECONDS = 60
const MFA_RESEND_STORAGE_KEY = "auth_mfa_resend_available_at_ms"
const MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY = "auth_mfa_credential_lock_until_ms"
const LOGIN_ROUTE_LOCK_UNTIL_MS_KEY = "auth_login_route_lock_until_ms"
type MfaResendCooldownStorage = { challengeId: string; availableAtMs: number }

function parseRetryAfterSeconds(raw: unknown): number {
    if (typeof raw === "number" && Number.isFinite(raw)) return Math.max(0, Math.ceil(raw))
    if (typeof raw === "string" && raw.trim() !== "") {
        const n = Number.parseInt(raw, 10)
        return Number.isFinite(n) ? Math.max(0, n) : 0
    }
    return 0
}

/** m:ss — stable across long lockouts and after returning to a backgrounded tab */
function formatLockCountdownMmSs(totalSeconds: number): string {
    const s = Math.max(0, Math.floor(totalSeconds))
    const m = Math.floor(s / 60)
    const r = s % 60
    return `${m}:${String(r).padStart(2, "0")}`
}

function mapMfaVerifyApiError(
    apiError: string,
    messageFromServer: string,
    t: ReturnType<typeof useTranslation>
): string {
    switch (apiError) {
        case "MFA_CODE_INVALID":
            return t.auth.mfaInvalidCode
        case "MFA_CHALLENGE_EXPIRED":
            return t.auth.mfaChallengeExpired
        case "MFA_CHALLENGE_NOT_FOUND":
            return t.auth.mfaChallengeNotFound
        case "MFA_CHALLENGE_ID_REQUIRED":
            return t.auth.mfaChallengeIdRequired
        case "MFA_USER_NOT_FOUND":
            return t.auth.mfaUserMissing
        case "MFA_NOT_CONFIGURED":
            return t.auth.mfaNotConfigured
        case "MFA_SUPPORT_UNLOCK_REQUIRED":
            return t.auth.mfaSupportUnlockRequired
        case "MFA_VERIFY_ERROR":
            return messageFromServer || t.auth.mfaVerifyError
        default:
            return messageFromServer || t.auth.mfaVerifyError
    }
}

export default function LoginPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const t = useTranslation()

    const [form, setForm] = useState<FormState>({identifier: "", password: "", remember: true})
    const [showPass, setShowPass] = useState(false)
    const [capsOn, setCapsOn] = useState(false)
    const [touched, setTouched] = useState<{ identifier?: boolean; password?: boolean }>({})
    const [pending, setPending] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [mfaChallenge, setMfaChallenge] = useState<MfaChallenge | null>(null)
    const [mfaCode, setMfaCode] = useState("")
    const [mfaPending, setMfaPending] = useState(false)
    const [mfaVerifyFeedback, setMfaVerifyFeedback] = useState<MfaVerifyFeedback>("idle")
    const [mfaCodeSentNotice, setMfaCodeSentNotice] = useState(false)
    const [mfaResendAvailableAtMs, setMfaResendAvailableAtMs] = useState<number>(0)
    const [mfaNowMs, setMfaNowMs] = useState<number>(() => Date.now())
    const [mfaCredentialLockedUntilMs, setMfaCredentialLockedUntilMs] = useState(0)
    const [mfaCredentialLockNowMs, setMfaCredentialLockNowMs] = useState(() => Date.now())
    const [loginRouteLockedUntilMs, setLoginRouteLockedUntilMs] = useState(0)
    const [loginRouteLockNowMs, setLoginRouteLockNowMs] = useState(() => Date.now())
    const [mfaNext, setMfaNext] = useState<string | null>(null)
    const [sessionLimitExceeded, setSessionLimitExceeded] = useState<{
        activeSessions: Array<{
            id: string
            deviceId: string
            deviceInfo: string
            userAgent?: string
            ipAddress?: string
            location?: string
            createdAt: string
            lastActivity: string
            isCurrentSession: boolean
        }>
        maxSessions: number
    } | null>(null)

    const idRef = useRef<HTMLInputElement | null>(null)
    const passRef = useRef<HTMLInputElement | null>(null)
    const pageScrollRef = useRef<HTMLDivElement | null>(null)
    const mfaFeedbackResetTimerRef = useRef<number | null>(null)
    const mfaAutoResendAttemptedForChallengeRef = useRef<string | null>(null)
    /** Key repeat / double-fires before React re-renders with mfaPending=true */
    const mfaVerifyBusyRef = useRef(false)
    const submitBusyRef = useRef(false)
    const pendingRef = useRef(false)
    const mfaPendingRef = useRef(false)
    const submitRef = useRef<() => Promise<void>>(async () => {})
    const verifyMfaRef = useRef<() => Promise<void>>(async () => {})

    const mfaResendRemainingSeconds = Math.max(0, Math.ceil((mfaResendAvailableAtMs - mfaNowMs) / 1000))
    const isMfaResendBlocked = mfaResendRemainingSeconds > 0
    const mfaCredentialLockRemainingSeconds = Math.max(
        0,
        Math.ceil((mfaCredentialLockedUntilMs - mfaCredentialLockNowMs) / 1000)
    )
    const isMfaCredentialLocked = mfaCredentialLockRemainingSeconds > 0
    const loginRouteLockRemainingSeconds = Math.max(
        0,
        Math.ceil((loginRouteLockedUntilMs - loginRouteLockNowMs) / 1000)
    )
    const isLoginRouteLocked = loginRouteLockRemainingSeconds > 0

    pendingRef.current = pending
    mfaPendingRef.current = mfaPending

    useEffect(() => {
        const isMobile = window.matchMedia("(max-width: 1023px)").matches
        const resetMobileScroll = () => {
            window.scrollTo(0, 0)
            pageScrollRef.current?.scrollTo(0, 0)
        }

        if (isMobile) {
            resetMobileScroll()
            requestAnimationFrame(resetMobileScroll)
        }

        const remembered = localStorage.getItem("auth_email")
        const focusOpts: FocusOptions = isMobile ? { preventScroll: true } : {}
        if (remembered) {
            setForm((f) => ({...f, identifier: remembered}))
            setTimeout(() => passRef.current?.focus(focusOpts), 0)
        } else {
            setTimeout(() => idRef.current?.focus(focusOpts), 0)
        }
    }, [])

    // TEST: Press Ctrl+Shift+L to test session limit modal
    // This simulates a paid plan with limit of 3 sessions
    useEffect(() => {
        const handleKeyDown = (e: globalThis.KeyboardEvent) => {
            if (e.ctrlKey && e.shiftKey && e.key === "L") {
                e.preventDefault()
                setSessionLimitExceeded({
                    activeSessions: [
                        {
                            id: "session-1",
                            deviceId: "device-1",
                            deviceInfo: "Chrome on Windows",
                            ipAddress: "192.168.1.100",
                            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
                            lastActivity: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 mins ago
                            isCurrentSession: false
                        },
                        {
                            id: "session-2",
                            deviceId: "device-2",
                            deviceInfo: "Safari on iPhone",
                            ipAddress: "192.168.1.101",
                            createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
                            lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
                            isCurrentSession: false
                        },
                        {
                            id: "session-3",
                            deviceId: "device-3",
                            deviceInfo: "Firefox on Linux",
                            ipAddress: "127.0.0.1",
                            createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 mins ago
                            lastActivity: new Date(Date.now() - 1 * 60 * 1000).toISOString(), // 1 min ago
                            isCurrentSession: true
                        }
                    ],
                    maxSessions: 3 // Paid plan example (FREE plan has unlimited sessions)
                })
            }
        }
        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [])

    useEffect(() => {
        const mfaFlag = searchParams.get("mfa")
        const challengeId = searchParams.get("mfaChallenge")
        const method = searchParams.get("mfaMethod")
        const emailHint = searchParams.get("mfaEmailHint")
        const phoneHint = searchParams.get("mfaPhoneHint")
        const nextParam = searchParams.get("next")
        if (mfaFlag && challengeId && method) {
            setMfaChallenge({
                challengeId,
                method: method as MfaChallenge["method"],
                emailHint: emailHint || null,
                phoneHint: phoneHint || null,
            })
            setMfaCodeSentNotice(false)
            setMfaNext(nextParam)
        }
    }, [searchParams])

    /** OAuth (or bookmark) may land with ?error=mfa_cooldown&retryAfterSeconds=… */
    useEffect(() => {
        const err = searchParams.get("error")
        if (err === "mfa_cooldown") {
            const raw = searchParams.get("retryAfterSeconds")
            const secs = raw ? Math.max(1, Number.parseInt(raw, 10) || 0) : 0
            if (secs > 0) {
                const until = Date.now() + secs * 1000
                setMfaCredentialLockedUntilMs(until)
                setMfaCredentialLockNowMs(Date.now())
                try {
                    localStorage.setItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY, String(until))
                } catch {
                    /* ignore */
                }
                setServerError(t.profile.mfaCredentialLockedMessage)
            }
        } else if (err === "login_locked") {
            const raw = searchParams.get("retryAfterSeconds")
            const secs = raw ? Math.max(1, Number.parseInt(raw, 10) || 0) : 0
            if (secs > 0) {
                const until = Date.now() + secs * 1000
                setLoginRouteLockedUntilMs(until)
                setLoginRouteLockNowMs(Date.now())
                try {
                    localStorage.setItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY, String(until))
                } catch {
                    /* ignore */
                }
                setServerError(null)
            }
        } else if (err === "mfa_support_required") {
            setServerError(t.auth.mfaSupportUnlockRequired)
        }
    }, [searchParams, t])

    useEffect(() => {
        if (!mfaChallenge || (mfaChallenge.method !== "EMAIL" && mfaChallenge.method !== "SMS")) return
        const challengeId = mfaChallenge.challengeId
        if (!challengeId) return
        const now = Date.now()
        setMfaNowMs(now)
        try {
            const raw = localStorage.getItem(MFA_RESEND_STORAGE_KEY)
            if (!raw) {
                setMfaResendAvailableAtMs(0)
                return
            }
            const parsed = JSON.parse(raw) as Partial<MfaResendCooldownStorage>
            const availableAtMs = Number(parsed?.availableAtMs)
            if (!parsed?.challengeId || !Number.isFinite(availableAtMs)) {
                try {
                    localStorage.removeItem(MFA_RESEND_STORAGE_KEY)
                } catch {}
                setMfaResendAvailableAtMs(0)
                return
            }
            if (parsed.challengeId !== challengeId || availableAtMs <= now) {
                try {
                    localStorage.removeItem(MFA_RESEND_STORAGE_KEY)
                } catch {}
                setMfaResendAvailableAtMs(0)
                return
            }
            setMfaResendAvailableAtMs(availableAtMs)
        } catch {
            try {
                localStorage.removeItem(MFA_RESEND_STORAGE_KEY)
            } catch {}
            setMfaResendAvailableAtMs(0)
        }
    }, [mfaChallenge])

    useEffect(() => {
        setMfaVerifyFeedback("idle")
    }, [mfaChallenge?.challengeId])

    useEffect(() => {
        if (!mfaChallenge || (mfaChallenge.method !== "EMAIL" && mfaChallenge.method !== "SMS")) return
        setMfaNowMs(Date.now())
        if (mfaResendAvailableAtMs <= Date.now()) return
        const interval = window.setInterval(() => setMfaNowMs(Date.now()), 1000)
        return () => window.clearInterval(interval)
    }, [mfaChallenge, mfaResendAvailableAtMs])

    useEffect(() => {
        if (!isMfaCredentialLocked) return
        const interval = window.setInterval(() => setMfaCredentialLockNowMs(Date.now()), 1000)
        return () => window.clearInterval(interval)
    }, [isMfaCredentialLocked])

    useEffect(() => {
        if (!isLoginRouteLocked) return
        const interval = window.setInterval(() => setLoginRouteLockNowMs(Date.now()), 1000)
        return () => window.clearInterval(interval)
    }, [isLoginRouteLocked])

    useEffect(() => {
        if (!mfaChallenge) return
        try {
            const raw = localStorage.getItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY)
            if (!raw) return
            const until = Number(raw)
            if (!Number.isFinite(until)) {
                localStorage.removeItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY)
                return
            }
            if (until <= Date.now()) {
                localStorage.removeItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY)
                return
            }
            setMfaCredentialLockedUntilMs(until)
            setMfaCredentialLockNowMs(Date.now())
        } catch {
            try {
                localStorage.removeItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY)
            } catch {
                /* ignore */
            }
        }
    }, [mfaChallenge?.challengeId])

    useEffect(() => {
        if (mfaChallenge) return
        try {
            const raw = localStorage.getItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY)
            if (!raw) return
            const until = Number(raw)
            if (!Number.isFinite(until)) {
                localStorage.removeItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY)
                return
            }
            if (until <= Date.now()) {
                localStorage.removeItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY)
                return
            }
            setLoginRouteLockedUntilMs(until)
            setLoginRouteLockNowMs(Date.now())
        } catch {
            try {
                localStorage.removeItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY)
            } catch {
                /* ignore */
            }
        }
    }, [mfaChallenge])

    useEffect(() => {
        if (mfaCredentialLockedUntilMs <= 0) return
        if (isMfaCredentialLocked) return
        try {
            localStorage.removeItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY)
        } catch {
            /* ignore */
        }
    }, [mfaCredentialLockedUntilMs, isMfaCredentialLocked])

    useEffect(() => {
        if (loginRouteLockedUntilMs <= 0) return
        if (isLoginRouteLocked) return
        try {
            localStorage.removeItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY)
        } catch {
            /* ignore */
        }
    }, [loginRouteLockedUntilMs, isLoginRouteLocked])

    useEffect(() => {
        const sync = () => {
            const now = Date.now()
            setMfaCredentialLockNowMs(now)
            setMfaNowMs(now)
            setLoginRouteLockNowMs(now)
        }
        window.addEventListener("focus", sync)
        const onVis = () => {
            if (document.visibilityState === "visible") sync()
        }
        document.addEventListener("visibilitychange", onVis)
        return () => {
            window.removeEventListener("focus", sync)
            document.removeEventListener("visibilitychange", onVis)
        }
    }, [])

    useEffect(() => {
        return () => {
            if (mfaFeedbackResetTimerRef.current) {
                window.clearTimeout(mfaFeedbackResetTimerRef.current)
            }
        }
    }, [])

    const identifierError = useMemo(() => {
        if (!touched.identifier) return ""
        if (!form.identifier) return t.auth.enterEmailOrLogin
        return ""
    }, [form.identifier, touched.identifier, t])

    const passwordError = useMemo(() => {
        if (!touched.password) return ""
        if (!form.password) return t.auth.enterPassword
        if (form.password.length < 8) return t.auth.min8Chars
        return ""
    }, [form.password, touched.password, t])

    const isValid = useMemo(
        () => identifierError === "" && passwordError === "" && form.identifier && form.password,
        [identifierError, passwordError, form]
    )
    const mfaVerifyButtonLabel = useMemo(() => {
        if (isMfaCredentialLocked) {
            return t.profile.mfaCredentialLockedButtonWaitTime.replace(
                "{time}",
                formatLockCountdownMmSs(mfaCredentialLockRemainingSeconds)
            )
        }
        if (mfaVerifyFeedback === "loading") return t.common.loading
        if (mfaVerifyFeedback === "success") return t.auth.mfaVerifySuccess
        // Keep label short; errors show above/next to the field (serverError / mfaInvalidCode).
        return t.auth.mfaVerify
    }, [isMfaCredentialLocked, mfaCredentialLockRemainingSeconds, mfaVerifyFeedback, t])

    const passwordSubmitButtonLabel = useMemo(() => {
        if (isLoginRouteLocked) {
            return t.profile.mfaCredentialLockedButtonWaitTime.replace(
                "{time}",
                formatLockCountdownMmSs(loginRouteLockRemainingSeconds)
            )
        }
        if (pending) return t.common.loading
        if (success) return t.auth.loginSuccess
        return t.auth.login
    }, [isLoginRouteLocked, loginRouteLockRemainingSeconds, pending, success, t])

    const persistMfaResendCooldown = useCallback((challengeId: string, availableAtMs: number) => {
        try {
            const payload: MfaResendCooldownStorage = { challengeId, availableAtMs }
            localStorage.setItem(MFA_RESEND_STORAGE_KEY, JSON.stringify(payload))
        } catch {}
    }, [])

    const clearMfaResendCooldown = useCallback(() => {
        try {
            localStorage.removeItem(MFA_RESEND_STORAGE_KEY)
        } catch {}
    }, [])

    const applyMfaCredentialLockFromPayload = useCallback((payload: unknown): boolean => {
        if (!payload || typeof payload !== "object") return false
        const o = payload as Record<string, unknown>
        if (o.errorCode !== "MFA_CREDENTIAL_LOCKED") return false
        const secs = parseRetryAfterSeconds(o.retryAfterSeconds)
        if (secs <= 0) return false
        const until = Date.now() + secs * 1000
        setMfaCredentialLockedUntilMs(until)
        setMfaCredentialLockNowMs(Date.now())
        try {
            localStorage.setItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY, String(until))
        } catch {
            /* ignore */
        }
        setServerError(null)
        return true
    }, [])

    const applyAuthLoginLockFromPayload = useCallback((payload: unknown): boolean => {
        if (!payload || typeof payload !== "object") return false
        const o = payload as Record<string, unknown>
        if (o.errorCode !== "AUTH_LOGIN_LOCKED") return false
        const secs = parseRetryAfterSeconds(o.retryAfterSeconds)
        if (secs <= 0) return false
        const until = Date.now() + secs * 1000
        setLoginRouteLockedUntilMs(until)
        setLoginRouteLockNowMs(Date.now())
        try {
            localStorage.setItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY, String(until))
        } catch {
            /* ignore */
        }
        setServerError(null)
        return true
    }, [])

    const resolveMfaErrorMessage = useCallback((error: unknown, fallbackMessage: string) => {
        const message = error instanceof Error ? error.message : fallbackMessage
        const normalized = message.trim().toLowerCase()
        const isInvalidCodeError =
            normalized.includes("invalid mfa code") ||
            normalized.includes("invalid code") ||
            normalized.includes("invalid verification code") ||
            normalized.includes("verification code is incorrect")
        const isChallengeExpiredError =
            normalized.includes("challenge not found") ||
            normalized.includes("mfa challenge not found") ||
            normalized.includes("challenge expired") ||
            normalized.includes("challenge is expired")

        if (isInvalidCodeError) {
            return t.auth.mfaInvalidCode
        }
        if (isChallengeExpiredError) {
            return t.auth.mfaChallengeExpired
        }

        return message || fallbackMessage
    }, [t])

    const submit = useCallback(async () => {
        setTouched({identifier: true, password: true})
        setServerError(null)
        if (!isValid || pending) return
        if (isLoginRouteLocked) return
        if (submitBusyRef.current) return
        submitBusyRef.current = true

        try {
            setPending(true)
            const isEmail = form.identifier.includes("@")
            const body = isEmail
                ? {email: form.identifier.trim(), password: form.password}
                : {login: form.identifier.trim(), password: form.password}

            const res = await fetch(`${API_BASE}/api/auth/login`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(body),
            })
            
            if (res.status === 429) {
                let limitData: unknown = null
                try {
                    limitData = await res.json()
                } catch {
                    /* ignore */
                }
                if (applyAuthLoginLockFromPayload(limitData)) {
                    return
                }
                if (applyMfaCredentialLockFromPayload(limitData)) {
                    return
                }
                const lim = limitData as {
                    activeSessions?: NonNullable<typeof sessionLimitExceeded>["activeSessions"]
                    maxSessions?: number
                } | null
                setSessionLimitExceeded({
                    activeSessions: lim?.activeSessions ?? [],
                    maxSessions: lim?.maxSessions ?? 3
                })
                return
            }
            
            if (!res.ok) {
                // Try to parse error response as JSON
                let errorMessage = t.auth.loginError
                try {
                    const errorData = await res.json()
                    if (errorData && typeof errorData === "object") {
                        const ed = errorData as Record<string, unknown>
                        const apiErr = typeof ed.error === "string" ? ed.error : ""
                        if (res.status === 403 && apiErr === "MFA_SUPPORT_UNLOCK_REQUIRED") {
                            setServerError(t.auth.mfaSupportUnlockRequired)
                            return
                        }
                        if ("message" in errorData) {
                            errorMessage = resolveAuthLoginError(
                                ed.message as string,
                                t.auth,
                                t.auth.invalidCredentials,
                            )
                        } else if ("error" in errorData) {
                            errorMessage = t.auth.invalidCredentials
                        }
                    }
                } catch {
                    // If not JSON, use default error message
                    errorMessage = t.auth.invalidCredentials
                }
                throw new Error(errorMessage)
            }
            const data: {
                accessToken?: string
                user?: { locale?: string }
                mfaRequired?: boolean
                challengeId?: string
                method?: string
                emailHint?: string
                phoneHint?: string
            } = await res.json()
            const hasMfaChallenge = Boolean(data.mfaRequired || data.challengeId || data.method)
            if (hasMfaChallenge) {
                if (!data.challengeId || !data.method) {
                    throw new Error(t.auth.loginError)
                }
                setLoginRouteLockedUntilMs(0)
                try {
                    localStorage.removeItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY)
                } catch {
                    /* ignore */
                }
                setMfaChallenge({
                    challengeId: data.challengeId,
                    method: data.method as MfaChallenge["method"],
                    emailHint: data.emailHint,
                    phoneHint: data.phoneHint,
                })
                const params = new URLSearchParams(window.location.search)
                const next = params.get("next")
                setMfaNext(next)
                setMfaCode("")
                setMfaCodeSentNotice(false)
                return
            }

            if (!data.accessToken) {
                throw new Error(t.auth.loginError)
            }
            setLoginRouteLockedUntilMs(0)
            try {
                localStorage.removeItem(LOGIN_ROUTE_LOCK_UNTIL_MS_KEY)
            } catch {
                /* ignore */
            }
            const profileLocale = normalizeLocale(data.user?.locale)
            if (profileLocale) {
                setLocale(profileLocale)
            }

            if (form.remember && isEmail) localStorage.setItem("auth_email", form.identifier)
            else localStorage.removeItem("auth_email")

            const params = new URLSearchParams(window.location.search)
            let next = params.get("next") || "/"
            const isAuthPath = (p: string) => p.startsWith("/auth/")
            if (!next.startsWith("/")) next = "/"
            if (isAuthPath(next)) next = "/"

            const onboardingPath = resolveOnboardingRedirectPath(data.accessToken)
            applyAuthSessionForToken(data.accessToken)
            if (onboardingPath) {
                router.replace(`${onboardingPath}?next=${encodeURIComponent(next)}`)
                return
            }

            setSuccess(true)
            setTimeout(() => router.replace(next), 600)
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.auth.loginError
            setServerError(errorMessage)
        } finally {
            submitBusyRef.current = false
            setPending(false)
        }
    }, [
        form,
        isValid,
        pending,
        t,
        router,
        isLoginRouteLocked,
        applyAuthLoginLockFromPayload,
        applyMfaCredentialLockFromPayload,
    ])

    submitRef.current = submit

    const verifyMfa = useCallback(async () => {
        if (!mfaChallenge || mfaPending || isMfaCredentialLocked) return
        if (mfaVerifyBusyRef.current) return
        mfaVerifyBusyRef.current = true
        setServerError(null)
        if (mfaFeedbackResetTimerRef.current) {
            window.clearTimeout(mfaFeedbackResetTimerRef.current)
            mfaFeedbackResetTimerRef.current = null
        }
        try {
            setMfaPending(true)
            setMfaVerifyFeedback("loading")
            const codePayload = mfaCode.trim().replace(/\s+/g, " ")
            const res = await fetch(`${API_BASE}/api/auth/mfa/verify`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({ challengeId: mfaChallenge.challengeId, code: codePayload }),
            })
            if (!res.ok) {
                let errorData: unknown = null
                try {
                    errorData = await res.json()
                } catch {
                    /* ignore */
                }
                if (res.status === 429 && applyMfaCredentialLockFromPayload(errorData)) {
                    setMfaVerifyFeedback("idle")
                    return
                }
                let errorMessage = t.auth.mfaVerifyError
                if (errorData && typeof errorData === "object") {
                    const ed = errorData as Record<string, unknown>
                    const apiErr = typeof ed.error === "string" ? ed.error : ""
                    const serverMsg = typeof ed.message === "string" ? ed.message : ""
                    if (apiErr === "MFA_SUPPORT_UNLOCK_REQUIRED") {
                        setMfaChallenge(null)
                        setMfaCode("")
                        clearMfaResendCooldown()
                        try {
                            localStorage.removeItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY)
                        } catch {
                            /* ignore */
                        }
                        setMfaCredentialLockedUntilMs(0)
                    }
                    errorMessage = mapMfaVerifyApiError(apiErr, serverMsg, t)
                }
                throw new Error(errorMessage)
            }
            const data: { accessToken: string; user?: { locale?: string }; newUser?: boolean } = await res.json()
            setMfaCredentialLockedUntilMs(0)
            try {
                localStorage.removeItem(MFA_CREDENTIAL_LOCK_UNTIL_MS_KEY)
            } catch {
                /* ignore */
            }
            applyAuthSessionForToken(data.accessToken)
            const profileLocale = normalizeLocale(data.user?.locale)
            if (profileLocale) {
                setLocale(profileLocale)
            }
            let next = mfaNext || "/"
            const isAuthPath = (p: string) => p.startsWith("/auth/")
            if (!next.startsWith("/")) next = "/"
            if (isAuthPath(next)) next = "/"
            if (data.newUser) {
                const nextParam = encodeURIComponent(next)
                const tokenParam = encodeURIComponent(data.accessToken)
                router.replace(`/auth/oauth/callback?token=${tokenParam}&newUser=true&next=${nextParam}`)
                return
            }
            const onboardingPath = resolveOnboardingRedirectPath(data.accessToken)
            if (onboardingPath) {
                router.replace(`${onboardingPath}?next=${encodeURIComponent(next)}`)
                return
            }
            setMfaVerifyFeedback("success")
            clearMfaResendCooldown()
            setSuccess(true)
            setTimeout(() => router.replace(next), 600)
        } catch (e: unknown) {
            const errorMessage = resolveMfaErrorMessage(e, t.auth.mfaInvalidCode)
            setServerError(errorMessage)
            setMfaVerifyFeedback("error")
            mfaFeedbackResetTimerRef.current = window.setTimeout(() => {
                setMfaVerifyFeedback("idle")
                mfaFeedbackResetTimerRef.current = null
            }, 900)
        } finally {
            mfaVerifyBusyRef.current = false
            setMfaPending(false)
        }
    }, [
        mfaChallenge,
        mfaPending,
        mfaCode,
        t,
        router,
        mfaNext,
        resolveMfaErrorMessage,
        clearMfaResendCooldown,
        isMfaCredentialLocked,
        applyMfaCredentialLockFromPayload,
        setMfaCredentialLockedUntilMs,
    ])

    verifyMfaRef.current = verifyMfa

    const resendMfaCode = useCallback(async () => {
        if (!mfaChallenge || mfaPending || isMfaResendBlocked || isMfaCredentialLocked) return
        const currentChallengeId = mfaChallenge.challengeId
        if (!currentChallengeId) return
        const requestStartedAtMs = Date.now()
        const optimisticResendAvailableAtMs = requestStartedAtMs + MFA_EMAIL_RESEND_COOLDOWN_SECONDS * 1000
        const previousResendAvailableAtMs = mfaResendAvailableAtMs
        setMfaNowMs(requestStartedAtMs)
        setMfaResendAvailableAtMs(optimisticResendAvailableAtMs)
        persistMfaResendCooldown(currentChallengeId, optimisticResendAvailableAtMs)
        try {
            setMfaPending(true)
            const res = await fetch(`${API_BASE}/api/auth/mfa/resend`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({ challengeId: currentChallengeId }),
            })
            if (!res.ok) {
                let errorData: unknown = null
                try {
                    errorData = await res.json()
                } catch {
                    /* ignore */
                }
                if (res.status === 429 && applyMfaCredentialLockFromPayload(errorData)) {
                    setMfaResendAvailableAtMs(previousResendAvailableAtMs)
                    if (previousResendAvailableAtMs > Date.now()) {
                        persistMfaResendCooldown(currentChallengeId, previousResendAvailableAtMs)
                    } else {
                        clearMfaResendCooldown()
                    }
                    return
                }
                let errorMessage = t.auth.mfaResendFailed
                if (errorData && typeof errorData === "object" && "message" in errorData) {
                    const ed = errorData as { message?: string }
                    errorMessage = ed.message || t.auth.mfaResendFailed
                }
                throw new Error(errorMessage)
            }
            const data: {
                challengeId?: string
                method?: string
                emailHint?: string
                phoneHint?: string
                resendAvailableAt?: string
                resendCooldownSeconds?: number
            } = await res.json()
            if (data.challengeId && data.method) {
                setMfaChallenge({
                    challengeId: data.challengeId,
                    method: data.method as MfaChallenge["method"],
                    emailHint: data.emailHint,
                    phoneHint: data.phoneHint,
                })
            }
            const resendAtRaw = data?.resendAvailableAt
            const resendAtMs = resendAtRaw ? Date.parse(resendAtRaw) : NaN
            const serverCooldownSeconds = Math.max(data?.resendCooldownSeconds ?? 0, MFA_EMAIL_RESEND_COOLDOWN_SECONDS)
            const fallbackMs = requestStartedAtMs + serverCooldownSeconds * 1000
            const normalizedResendAtMs = Number.isFinite(resendAtMs) ? Math.max(resendAtMs, optimisticResendAvailableAtMs) : fallbackMs
            const effectiveChallengeId = data.challengeId || currentChallengeId
            setMfaResendAvailableAtMs(normalizedResendAtMs)
            setMfaNowMs(Date.now())
            persistMfaResendCooldown(effectiveChallengeId, normalizedResendAtMs)
            setMfaCodeSentNotice(true)
        } catch (e: unknown) {
            const errorMessage = resolveMfaErrorMessage(e, t.auth.mfaResendFailed)
            setServerError(errorMessage)
            // Roll back optimistic cooldown for non-rate-limit/network failures.
            setMfaResendAvailableAtMs(previousResendAvailableAtMs)
            if (previousResendAvailableAtMs > Date.now()) {
                persistMfaResendCooldown(currentChallengeId, previousResendAvailableAtMs)
            } else {
                clearMfaResendCooldown()
            }
        } finally {
            setMfaPending(false)
        }
    }, [
        mfaChallenge,
        mfaPending,
        isMfaResendBlocked,
        isMfaCredentialLocked,
        mfaResendAvailableAtMs,
        t,
        resolveMfaErrorMessage,
        persistMfaResendCooldown,
        clearMfaResendCooldown,
        applyMfaCredentialLockFromPayload,
    ])

    useEffect(() => {
        if (!mfaChallenge || (mfaChallenge.method !== "EMAIL" && mfaChallenge.method !== "SMS")) return
        const challengeId = mfaChallenge.challengeId
        if (!challengeId) return
        if (mfaPending) return
        if (isMfaResendBlocked) return
        if (mfaAutoResendAttemptedForChallengeRef.current === challengeId) return

        mfaAutoResendAttemptedForChallengeRef.current = challengeId
        void resendMfaCode()
    }, [mfaChallenge, mfaPending, isMfaResendBlocked, resendMfaCode])

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Enter" || e.shiftKey || e.repeat) return
            if (pendingRef.current || mfaPendingRef.current) return
            if (mfaChallenge) {
                if (isMfaCredentialLocked) return
            } else if (isLoginRouteLocked) {
                return
            }
            e.preventDefault()
            if (mfaChallenge) void verifyMfaRef.current()
            else void submitRef.current()
        }
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [mfaChallenge, isMfaCredentialLocked, isLoginRouteLocked])

    useEffect(() => {
        if (!mfaCodeSentNotice) return
        const timer = setTimeout(() => {
            setMfaCodeSentNotice(false)
        }, MFA_EMAIL_SENT_HIDE_MS)
        return () => clearTimeout(timer)
    }, [mfaCodeSentNotice])

    function setAuthCookie(token: string, maxAgeSeconds = 36000) {
        document.cookie = `at=${token}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax`
    }

    return (
        <div ref={pageScrollRef} className="min-h-[calc(100vh-var(--app-header-height))] lg:h-[calc(100vh-var(--app-header-height))] flex items-center justify-center px-4 overflow-y-auto lg:overflow-y-hidden">
            <div className="w-full max-w-[1200px] mx-auto">
                {/* Три колонки: зліва логін, по центру "або", справа швидкий вхід */}
                <div
                    className={clsx(
                        "grid grid-cols-1 gap-4 sm:gap-6 lg:gap-8 items-stretch max-lg:pt-6 max-lg:pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))] max-lg:gap-6",
                        mfaChallenge ? "max-w-[560px] mx-auto" : "lg:grid-cols-[560px_auto_560px]"
                    )}
                >
                    {/* Ліва картка — форма входу */}
                    <div className="glass p-6 rounded-2xl h-full">
                        <div className="mb-5 text-center">
                            <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>{t.auth.login}</h1>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400" suppressHydrationWarning>{t.auth.authorizeToContinue}</p>
                        </div>

                        <div className="space-y-4">
                            {mfaChallenge ? (
                                <>
                                    <div className="text-center space-y-1">
                                        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>
                                            {t.auth.mfaTitle}
                                        </h2>
                                        <p className="text-sm text-zinc-600 dark:text-zinc-400" suppressHydrationWarning>
                                            {mfaChallenge.method === "EMAIL"
                                                ? t.auth.mfaEmailDescription.replace("{email}", mfaChallenge.emailHint || "")
                                                : mfaChallenge.method === "SMS"
                                                  ? t.auth.mfaSmsDescription.replace("{phone}", mfaChallenge.phoneHint || "")
                                                  : t.auth.mfaAuthenticatorDescription}
                                        </p>
                                        {mfaChallenge.method === "TOTP" && (
                                            <p className="text-xs text-zinc-600 dark:text-zinc-400" suppressHydrationWarning>
                                                {t.auth.mfaTotpOrRecoveryHint}
                                            </p>
                                        )}
                                        {mfaCodeSentNotice && mfaChallenge.method === "EMAIL" && (
                                            <p className="text-xs text-emerald-600" suppressHydrationWarning>
                                                {t.auth.mfaEmailSent}
                                            </p>
                                        )}
                                        {mfaCodeSentNotice && mfaChallenge.method === "SMS" && (
                                            <p className="text-xs text-emerald-600" suppressHydrationWarning>
                                                {t.auth.mfaSmsSent}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>
                                            {t.auth.mfaCodeLabel}
                                        </label>
                                        <div
                                            className={clsx(
                                                "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                                "bg-white/90 dark:bg-white/5 backdrop-blur",
                                                serverError
                                                    ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                                    : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                            )}
                                        >
                                            <Lock size={16} className="opacity-70" />
                                            <input
                                                className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400 disabled:opacity-60"
                                                placeholder={t.auth.mfaCodePlaceholder}
                                                suppressHydrationWarning
                                                value={mfaCode}
                                                disabled={isMfaCredentialLocked}
                                                onChange={(e) => {
                                                    setMfaCode(e.target.value)
                                                    if (mfaVerifyFeedback === "error") {
                                                        setMfaVerifyFeedback("idle")
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {isMfaCredentialLocked && (
                                        <p className="text-sm text-zinc-600 dark:text-zinc-400 text-center" suppressHydrationWarning>
                                            {t.profile.mfaCredentialLockedMessage}
                                        </p>
                                    )}
                                    {serverError && !isMfaCredentialLocked && (
                                        <p className="text-sm text-rose-600 text-center">{serverError}</p>
                                    )}

                                    <div className="flex items-center gap-2">
                                        <button
                                            className={clsx(
                                                "btn-primary flex-1 transition-all duration-300",
                                                mfaVerifyFeedback === "success" && "mfa-verify-success",
                                                mfaVerifyFeedback === "error" && "mfa-verify-error"
                                            )}
                                            onClick={verifyMfa}
                                            disabled={
                                                mfaPending || mfaVerifyFeedback === "success" || isMfaCredentialLocked
                                            }
                                        >
                                            <span className="inline-flex items-center justify-center gap-2">
                                                {mfaVerifyFeedback === "loading" && <Loader2 size={16} className="animate-spin" />}
                                                {mfaVerifyFeedback === "success" && <CheckCircle2 size={16} className="animate-pulse" />}
                                                {mfaVerifyFeedback === "error" && <XCircle size={16} className="animate-pulse" />}
                                                {mfaVerifyButtonLabel}
                                            </span>
                                        </button>
                                        <button
                                            className="h-11 px-4 rounded-2xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition"
                                            onClick={() => {
                                                setMfaChallenge(null)
                                                setServerError(null)
                                                setMfaCode("")
                                                setMfaVerifyFeedback("idle")
                                            }}
                                        >
                                            <span className="sm:hidden">{t.auth.backToLoginShort}</span>
                                            <span className="hidden sm:inline">{t.auth.backToLogin}</span>
                                        </button>
                                    </div>

                                    {(mfaChallenge.method === "EMAIL" || mfaChallenge.method === "SMS") && (
                                        <button
                                            className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition disabled:opacity-50"
                                            onClick={resendMfaCode}
                                            disabled={mfaPending || isMfaResendBlocked || isMfaCredentialLocked}
                                        >
                                            {mfaPending
                                                ? t.common.loading
                                                : isMfaResendBlocked
                                                    ? `${t.auth.mfaResend} (${mfaResendRemainingSeconds}s)`
                                                    : t.auth.mfaResend}
                                        </button>
                                    )}
                                </>
                            ) : (
                                <>
                                    <div>
                                <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>
                                    {t.auth.emailOrLogin}
                                </label>
                                <div
                                    className={clsx(
                                        "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                        "bg-white/90 dark:bg-white/5 backdrop-blur",
                                        identifierError
                                            ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                            : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                    )}
                                >
                                    <User2 size={16} className="opacity-70" />
                                    <input
                                        ref={idRef}
                                        className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                        placeholder={t.auth.emailOrLoginPlaceholder}
                                        suppressHydrationWarning
                                        value={form.identifier}
                                        disabled={isLoginRouteLocked}
                                        onChange={(e) => setForm((f) => ({ ...f, identifier: e.target.value }))}
                                        onBlur={() => setTouched((t) => ({ ...t, identifier: true }))}
                                    />
                                </div>
                                        {identifierError && <div className="mt-1 text-xs text-rose-500">{identifierError}</div>}
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="text-sm font-medium text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>{t.auth.password}</label>
                                            <button
                                                type="button"
                                                className="text-xs text-zinc-700 dark:text-zinc-300 hover:opacity-80"
                                                onClick={() => router.push("/auth/forgot")}
                                            >
                                                <span suppressHydrationWarning>{t.auth.forgotPassword}</span>
                                            </button>
                                        </div>
                                        <div
                                            className={clsx(
                                                "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                                "bg-white/90 dark:bg-white/5 backdrop-blur",
                                                passwordError
                                                    ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                                    : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                            )}
                                        >
                                            <Lock size={16} className="opacity-70" />
                                            <input
                                                ref={passRef}
                                                type={showPass ? "text" : "password"}
                                                autoComplete="current-password"
                                                className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                                placeholder={t.auth.passwordPlaceholder}
                                                suppressHydrationWarning
                                                value={form.password}
                                                disabled={isLoginRouteLocked}
                                                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                                                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                                                onKeyDown={(e) => setCapsOn(e.getModifierState && e.getModifierState("CapsLock"))}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPass((v) => !v)}
                                                className="w-8 h-8 rounded-lg grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition"
                                            >
                                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                        <div className="mt-1">
                                            {passwordError ? (
                                                <div className="text-xs text-rose-500">{passwordError}</div>
                                            ) : (
                                                <div className="text-xs text-zinc-600 dark:text-zinc-400" suppressHydrationWarning>
                                                    {capsOn ? t.auth.capsLockOn : t.auth.min8Chars}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-900 dark:text-zinc-100">
                                            <LuxuryCheckbox
                                                checked={form.remember}
                                                onChange={(v) => setForm((f) => ({ ...f, remember: v }))}
                                                aria-label={t.auth.rememberEmail}
                                            />
                                            <span
                                                suppressHydrationWarning
                                                onClick={() => setForm(f => ({ ...f, remember: !f.remember }))}
                                                className="select-none"
                                            >
                                                {t.auth.rememberEmail}
                                            </span>
                                        </label>
                                    </div>

                                    {isLoginRouteLocked && (
                                        <p
                                            className="text-sm text-zinc-600 dark:text-zinc-400 text-center"
                                            suppressHydrationWarning
                                        >
                                            {t.auth.loginTooManyAttempts}
                                        </p>
                                    )}
                                    {serverError && (
                                        <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-2xl p-3">
                                            {serverError}
                                        </div>
                                    )}

                                    <button
                                        onClick={submit}
                                        disabled={!isValid || pending || isLoginRouteLocked}
                                        className="btn-primary w-full h-11 rounded-2xl disabled:opacity-60 flex items-center justify-center gap-2"
                                    >
                                        {pending ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                <span suppressHydrationWarning>{t.common.loading}</span>
                                            </>
                                        ) : success ? (
                                            <>
                                                <CheckCircle2 size={16} />
                                                <span suppressHydrationWarning>{t.auth.loginSuccess}</span>
                                            </>
                                        ) : (
                                            <span suppressHydrationWarning>{passwordSubmitButtonLabel}</span>
                                        )}
                                    </button>

                                    <button
                                        onClick={() => router.push("/auth/register")}
                                        className="w-full text-sm text-zinc-700 dark:text-zinc-300 hover:opacity-80"
                                    >
                                        <span suppressHydrationWarning>{t.auth.noAccount}</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {!mfaChallenge && (
                        <>
                            <div className="flex justify-center lg:hidden">
                                <span
                                    className="px-2 py-1 rounded-full text-xs font-semibold text-white shadow-sm [background-image:linear-gradient(90deg,var(--color-gradient-primary-start),var(--color-gradient-primary-end))]"
                                >
                                    <span suppressHydrationWarning>{t.auth.or}</span>
                                </span>
                            </div>

                            {/* СЕРЕДНЯ колона — "або" рівно по центру між картками на великих екранах */}
                            <div className="relative hidden lg:block h-full">
                                <span
                                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-full text-xs font-semibold text-white shadow-sm [background-image:linear-gradient(90deg,var(--color-gradient-primary-start),var(--color-gradient-primary-end))]"
                                    suppressHydrationWarning
                                >
                                    {t.auth.or}
                                </span>
                            </div>

                            {/* Права картка — швидкий вхід */}
                            <div className="glass p-6 rounded-2xl h-full">
                                <div className="mb-5 text-center">
                                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>{t.auth.continueWith}</h2>
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400" suppressHydrationWarning>{t.auth.quickLoginDescription}</p>
                                </div>

                                <OAuthQuickLogin disabled={isLoginRouteLocked} />
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Session Limit Modal */}
            {sessionLimitExceeded && (
                <SessionLimitModal
                    activeSessions={sessionLimitExceeded.activeSessions}
                    maxSessions={sessionLimitExceeded.maxSessions}
                    onSessionRemoved={() => {
                        setSessionLimitExceeded(null)
                        // Retry login automatically
                        setTimeout(() => {
                            submit()
                        }, 500)
                    }}
                    onDismiss={() => setSessionLimitExceeded(null)}
                />
            )}
        </div>
    )
}