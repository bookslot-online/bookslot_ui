// app/account/security/page.tsx
"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { ClipboardEvent, KeyboardEvent } from "react"
import { Check, ChevronDown, Copy } from "lucide-react"
import { createPortal } from "react-dom"
import clsx from "clsx"
import { AppModal } from "@/components/AppModal"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { showNotification } from "@/lib/ui/notifications"

// ================== API helpers ==================
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
const MFA_CODE_LENGTH = 6
const EMAIL_RESEND_COOLDOWN_SECONDS = 60

import { ApiRequestError, fetchJSON } from "@/lib/api"

function clearAuthCookie() {
    document.cookie = "at=; Path=/; Max-Age=0; SameSite=Lax"
}

// ================== Components ==================

type MethodId = "totp" | "email" | "sms"

// Один стиль для червоних кнопок (Delete / Cancel subscription look)
const dangerButtonClass =
    "inline-flex items-center justify-center px-4 h-10 rounded-xl border border-rose-500/60 text-rose-600 transition hover:bg-rose-600 hover:text-white"

type MfaCodeDigits = string[]

type MfaCodeInputProps = {
    value: MfaCodeDigits
    onChange: (next: MfaCodeDigits) => void
    error?: string | null
    disabled?: boolean
    inputIdPrefix: string
}

const recoveryCodesHintClass =
    "text-sm font-medium text-zinc-900 dark:text-zinc-100"
const recoveryCodesListClass =
    "text-sm font-mono space-y-1 rounded-xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/5 p-3 text-zinc-900 dark:text-zinc-100"

function RecoveryCodesCopyAllButton({ codes }: { codes: string[] }) {
    const t = useTranslation()
    const [copied, setCopied] = useState(false)
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
        }
    }, [])

    return (
        <button
            type="button"
            onClick={() => {
                void navigator.clipboard.writeText(codes.join("\n"))
                showNotification(t.profile.mfaRecoveryCodesCopied, "info")
                setCopied(true)
                if (timeoutRef.current) clearTimeout(timeoutRef.current)
                timeoutRef.current = setTimeout(() => setCopied(false), 2000)
            }}
            className={clsx(
                "inline-flex items-center justify-center gap-2 min-h-10 px-4 rounded-xl border text-sm font-medium transition-all duration-200 ease-out",
                "border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/10 text-zinc-900 dark:text-zinc-100",
                "hover:bg-white dark:hover:bg-white/15 hover:border-black/15 dark:hover:border-white/20",
                "active:scale-[0.97] motion-reduce:active:scale-100",
                copied &&
                    "border-fuchsia-500/40 dark:border-fuchsia-400/50 ring-2 ring-fuchsia-500/25 bg-fuchsia-500/5 dark:bg-fuchsia-500/10"
            )}
        >
            {copied ? (
                <>
                    <Check size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden />
                    <span>{t.common.copied}</span>
                </>
            ) : (
                <>
                    <Copy size={16} className="opacity-80 shrink-0" aria-hidden />
                    <span>{t.profile.mfaRecoveryCodesCopyAll}</span>
                </>
            )}
        </button>
    )
}

function MfaCodeInput({ value, onChange, error, disabled, inputIdPrefix }: MfaCodeInputProps) {
    const inputRefs = useRef<Array<HTMLInputElement | null>>([])

    const focusIndex = (index: number) => {
        const input = inputRefs.current[index]
        if (input) {
            input.focus()
            input.select()
        }
    }

    const applyDigits = (startIndex: number, digits: string) => {
        const next = [...value]
        let writeIndex = startIndex
        for (const digit of digits) {
            if (writeIndex >= MFA_CODE_LENGTH) break
            next[writeIndex] = digit
            writeIndex += 1
        }
        onChange(next)
        focusIndex(Math.min(writeIndex, MFA_CODE_LENGTH - 1))
    }

    const handleChange = (index: number, rawValue: string) => {
        const digits = rawValue.replace(/\D/g, "")
        if (!digits) {
            const next = [...value]
            next[index] = ""
            onChange(next)
            return
        }
        if (digits.length === 1) {
            const next = [...value]
            next[index] = digits
            onChange(next)
            if (index < MFA_CODE_LENGTH - 1) {
                focusIndex(index + 1)
            }
            return
        }
        applyDigits(index, digits)
    }

    const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Backspace" && !value[index]) {
            if (index > 0) {
                const next = [...value]
                next[index - 1] = ""
                onChange(next)
                focusIndex(index - 1)
                event.preventDefault()
            }
            return
        }
        if (event.key === "ArrowLeft" && index > 0) {
            focusIndex(index - 1)
            event.preventDefault()
        }
        if (event.key === "ArrowRight" && index < MFA_CODE_LENGTH - 1) {
            focusIndex(index + 1)
            event.preventDefault()
        }
    }

    const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
        const text = event.clipboardData.getData("text")
        const digits = text.replace(/\D/g, "")
        if (!digits) return
        event.preventDefault()
        applyDigits(index, digits)
    }

    return (
        <div>
            <div className="grid grid-cols-6 gap-1.5 justify-items-center">
                {Array.from({ length: MFA_CODE_LENGTH }, (_, index) => (
                    <input
                        key={`${inputIdPrefix}-${index}`}
                        ref={(el) => {
                            inputRefs.current[index] = el
                        }}
                        id={`${inputIdPrefix}-${index}`}
                        className={clsx(
                            "h-14 w-14 max-w-14 flex-none text-center rounded-xl border bg-white/90 dark:bg-white/5 backdrop-blur outline-none text-zinc-900 dark:text-zinc-100 text-xl",
                            error ? "border-rose-500/50 ring-2 ring-rose-500/20" : "border-black/10 dark:border-white/10"
                        )}
                        value={value[index] ?? ""}
                        onChange={(event) => handleChange(index, event.target.value)}
                        onKeyDown={(event) => handleKeyDown(index, event)}
                        onPaste={(event) => handlePaste(index, event)}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="\\d*"
                        maxLength={1}
                        disabled={disabled}
                        aria-label={`Verification code digit ${index + 1}`}
                    />
                ))}
            </div>
            {error && <div className="mt-2 text-xs text-rose-500">{error}</div>}
        </div>
    )
}

// Секція сторінки Security
export default function AccountSecurityPage() {
    const t = useTranslation()
    const [method, setMethod] = useState<MethodId>("totp")
    const [mfaStatus, setMfaStatus] = useState<{
        enabled: boolean
        method: MethodId | null
    } | null>(null)
    const [mfaLoading, setMfaLoading] = useState(false)
    const [mfaCodeDigits, setMfaCodeDigits] = useState<MfaCodeDigits>(() => Array(MFA_CODE_LENGTH).fill(""))
    const [mfaCodeError, setMfaCodeError] = useState<string | null>(null)
    const [setupMode, setSetupMode] = useState<MethodId | null>(null)
    const [setupOpen, setSetupOpen] = useState(false)
    const [disableOpen, setDisableOpen] = useState(false)
    const [totpSetup, setTotpSetup] = useState<{ secret: string; otpauthUrl: string; qrDataUrl: string } | null>(null)
    const [pendingRecoveryCodes, setPendingRecoveryCodes] = useState<string[] | null>(null)
    const [disableMfaCodeRaw, setDisableMfaCodeRaw] = useState("")
    const [recoveryRegenerateOpen, setRecoveryRegenerateOpen] = useState(false)
    const [regenerateCodeDigits, setRegenerateCodeDigits] = useState<MfaCodeDigits>(() => Array(MFA_CODE_LENGTH).fill(""))
    const [regenerateCodeError, setRegenerateCodeError] = useState<string | null>(null)
    const [regenerateResultCodes, setRegenerateResultCodes] = useState<string[] | null>(null)
    const [mfaCredentialLockedUntilMs, setMfaCredentialLockedUntilMs] = useState(0)
    const [mfaCredentialLockNowMs, setMfaCredentialLockNowMs] = useState(() => Date.now())
    const [emailResendAvailableAtMs, setEmailResendAvailableAtMs] = useState<number>(0)
    const [emailNowMs, setEmailNowMs] = useState<number>(() => Date.now())
    const [userPhone, setUserPhone] = useState("")
    const [codeSentNotice, setCodeSentNotice] = useState(false)

    const smsMfaAvailable = userPhone.trim().length > 0

    const mfaMethods = [
        { id: "totp", label: t.profile.mfaAuthenticatorLabel, hint: t.profile.mfaAuthenticatorHint },
        { id: "email", label: t.profile.mfaEmailLabel, hint: t.profile.mfaEmailHint },
        {
            id: "sms",
            label: t.profile.mfaSmsLabel,
            hint: smsMfaAvailable ? t.profile.mfaSmsHint : t.profile.mfaSmsPhoneRequired,
            disabled: !smsMfaAvailable,
        },
    ] as const

    // State for delete modal
    const [confirmState, setConfirmState] = useState<{ open: boolean }>({ open: false })
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const normalizeMethod = (value?: string | null): MethodId | null => {
        if (!value) return null
        const lower = value.toLowerCase()
        if (lower === "totp") return "totp"
        if (lower === "email") return "email"
        if (lower === "sms") return "sms"
        return null
    }

    const loadMfaStatus = useCallback(async () => {
        try {
            setMfaLoading(true)
            const data = await fetchJSON<{
                enabled: boolean
                method?: string | null
            }>(`${API_BASE}/api/v1/mfa/status`)
            const methodId = normalizeMethod(data.method)
            setMfaStatus({
                enabled: Boolean(data.enabled),
                method: methodId,
            })
            if (methodId) {
                setMethod(methodId)
            }
        } catch (error) {
            console.error("Failed to load MFA status:", error)
        } finally {
            setMfaLoading(false)
        }
    }, [])

    useEffect(() => {
        loadMfaStatus()
    }, [loadMfaStatus])

    useEffect(() => {
        void (async () => {
            try {
                const me = await fetchJSON<{ phone?: string | null }>(`${API_BASE}/api/v1/users/me`)
                setUserPhone(me.phone?.trim() ?? "")
            } catch {
                setUserPhone("")
            }
        })()
    }, [])

    const resetMfaModal = () => {
        setMfaCodeDigits(Array(MFA_CODE_LENGTH).fill(""))
        setTotpSetup(null)
        setPendingRecoveryCodes(null)
        setDisableMfaCodeRaw("")
        setCodeSentNotice(false)
        setMfaCodeError(null)
        setRegenerateCodeDigits(Array(MFA_CODE_LENGTH).fill(""))
        setRegenerateCodeError(null)
        setRegenerateResultCodes(null)
    }

    const clearMfaCodeInputOnly = useCallback(() => {
        setMfaCodeDigits(Array(MFA_CODE_LENGTH).fill(""))
        setMfaCodeError(null)
    }, [])

    const normalizeMfaCode = useCallback((value: string) => value.replace(/\s+/g, ""), [])

    const validateMfaCode = useCallback((value: string) => {
        const normalized = normalizeMfaCode(value)
        if (!new RegExp(`^\\d{${MFA_CODE_LENGTH}}$`).test(normalized)) {
            return t.profile.mfaInvalidCode
        }
        return null
    }, [normalizeMfaCode, t])

    const resolveMfaErrorMessage = useCallback((error: unknown, fallbackMessage: string) => {
        const message = error instanceof Error ? error.message : fallbackMessage
        const normalized = message.trim().toLowerCase()
        const looksLikeInvalidCode =
            normalized.includes("invalid code") ||
            normalized.includes("invalid verification code") ||
            normalized.includes("verification code is incorrect") ||
            normalized.includes("incorrect code")

        if (looksLikeInvalidCode) {
            return t.profile.mfaInvalidCode
        }

        return message || fallbackMessage
    }, [t])

    const mfaCodeValue = mfaCodeDigits.join("")
    const mfaCredentialLockRemainingSeconds = Math.max(
        0,
        Math.ceil((mfaCredentialLockedUntilMs - mfaCredentialLockNowMs) / 1000)
    )
    const isMfaCredentialLocked = mfaCredentialLockRemainingSeconds > 0
    const emailResendRemainingSeconds = Math.max(0, Math.ceil((emailResendAvailableAtMs - emailNowMs) / 1000))
    const isEmailResendBlocked = emailResendRemainingSeconds > 0

    const applyMfaCredentialLockFromError = useCallback(
        (e: unknown): boolean => {
            if (!(e instanceof ApiRequestError) || e.errorCode !== "MFA_CREDENTIAL_LOCKED") {
                return false
            }
            const secs = e.retryAfterSeconds
            if (secs == null || !Number.isFinite(secs) || secs <= 0) {
                return false
            }
            const rounded = Math.ceil(secs)
            setMfaCredentialLockedUntilMs(Date.now() + rounded * 1000)
            setMfaCredentialLockNowMs(Date.now())
            showNotification(t.profile.mfaCredentialLockedMessage, "warning")
            return true
        },
        [t]
    )

    const handleMfaCodeChange = useCallback((next: MfaCodeDigits) => {
        setMfaCodeDigits(next)
        if (mfaCodeError) {
            setMfaCodeError(null)
        }
    }, [mfaCodeError])

    const sendEnrollmentCode = useCallback(
        async (channel: "email" | "sms", opts?: { silentRateLimit?: boolean }) => {
            const requestStartedAtMs = Date.now()
            const optimisticResendAvailableAtMs = requestStartedAtMs + EMAIL_RESEND_COOLDOWN_SECONDS * 1000
            setEmailNowMs(requestStartedAtMs)
            setEmailResendAvailableAtMs((current) => Math.max(current, optimisticResendAvailableAtMs))

            const endpoint =
                channel === "email" ? `${API_BASE}/api/v1/mfa/email/send` : `${API_BASE}/api/v1/mfa/sms/send`
            const sentNotice = channel === "email" ? t.profile.mfaEmailSent : t.profile.mfaSmsSent

            try {
                const response = await fetchJSON<{
                    expiresAt?: string
                    resendAvailableAt?: string
                    resendCooldownSeconds?: number
                }>(endpoint, { method: "POST" })
                const serverCooldownSeconds = Math.max(
                    response?.resendCooldownSeconds ?? 0,
                    EMAIL_RESEND_COOLDOWN_SECONDS
                )
                const resendAtRaw = response?.resendAvailableAt
                const resendAtMs = resendAtRaw ? Date.parse(resendAtRaw) : NaN
                const fallbackMs = requestStartedAtMs + serverCooldownSeconds * 1000
                const normalizedResendAtMs = Number.isFinite(resendAtMs)
                    ? Math.max(resendAtMs, optimisticResendAvailableAtMs)
                    : fallbackMs
                setEmailResendAvailableAtMs(normalizedResendAtMs)
                setEmailNowMs(Date.now())
                setCodeSentNotice(true)
                showNotification(sentNotice, "info")
            } catch (e: unknown) {
                const errorMsg = e instanceof Error ? e.message : t.profile.mfaSetupFailed
                if (errorMsg.includes("Too many requests") || errorMsg.includes("too many")) {
                    if (!opts?.silentRateLimit) {
                        showNotification(t.common.rateLimitExceeded, "warning")
                    }
                    setEmailResendAvailableAtMs(Date.now() + EMAIL_RESEND_COOLDOWN_SECONDS * 1000)
                    setEmailNowMs(Date.now())
                    setCodeSentNotice(true)
                } else {
                    setEmailResendAvailableAtMs(0)
                    throw e
                }
            }
        },
        [t]
    )

    const sendEmailCode = useCallback(
        (opts?: { silentRateLimit?: boolean }) => sendEnrollmentCode("email", opts),
        [sendEnrollmentCode]
    )

    const sendSmsCode = useCallback(
        (opts?: { silentRateLimit?: boolean }) => sendEnrollmentCode("sms", opts),
        [sendEnrollmentCode]
    )

    const startMfaSetup = useCallback(async () => {
        if (mfaLoading) return
        if (method === "sms" && !smsMfaAvailable) {
            showNotification(t.profile.mfaSmsPhoneRequired, "warning")
            return
        }
        setEmailNowMs(Date.now())
        setSetupMode(method)
        setSetupOpen(true)
        try {
            setMfaLoading(true)
            if (method === "totp") {
                resetMfaModal()
                setPendingRecoveryCodes(null)
                const data = await fetchJSON<{ secret: string; otpauthUrl: string }>(`${API_BASE}/api/v1/mfa/totp/setup`, {
                    method: "POST",
                })
                const QRCode = (await import("qrcode")).default
                const qrDataUrl = await QRCode.toDataURL(data.otpauthUrl)
                setTotpSetup({ secret: data.secret, otpauthUrl: data.otpauthUrl, qrDataUrl })
            } else if (method === "email" || method === "sms") {
                const now = Date.now()
                const cooldownActive = now < emailResendAvailableAtMs
                const sendCode = method === "email" ? sendEmailCode : sendSmsCode
                if (!cooldownActive) {
                    resetMfaModal()
                    await sendCode({ silentRateLimit: true })
                } else {
                    setCodeSentNotice(true)
                }
            }
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : t.profile.mfaSetupFailed
            showNotification(msg, "error")
            setSetupOpen(false)
        } finally {
            setMfaLoading(false)
        }
    }, [method, sendEmailCode, sendSmsCode, smsMfaAvailable, t, emailResendAvailableAtMs, mfaLoading])

    const verifyMfaSetup = useCallback(async () => {
        if (!setupMode) return
        const validationError = validateMfaCode(mfaCodeValue)
        if (validationError) {
            setMfaCodeError(validationError)
            showNotification(validationError, "error")
            return
        }
        const normalizedCode = normalizeMfaCode(mfaCodeValue)
        try {
            setMfaLoading(true)
            if (setupMode === "totp") {
                const totpVerify = await fetchJSON<{
                    completed?: boolean
                    recoveryCodes?: string[]
                }>(`${API_BASE}/api/v1/mfa/totp/verify`, {
                    method: "POST",
                    body: JSON.stringify({ code: normalizedCode }),
                })
                if (totpVerify?.recoveryCodes?.length) {
                    setPendingRecoveryCodes(totpVerify.recoveryCodes)
                    clearMfaCodeInputOnly()
                    showNotification(t.profile.mfaRecoveryCodesGenerated, "info")
                    return
                }
            } else if (setupMode === "email") {
                await fetchJSON(`${API_BASE}/api/v1/mfa/email/verify`, {
                    method: "POST",
                    body: JSON.stringify({ code: normalizedCode }),
                })
            } else if (setupMode === "sms") {
                await fetchJSON(`${API_BASE}/api/v1/mfa/sms/verify`, {
                    method: "POST",
                    body: JSON.stringify({ code: normalizedCode }),
                })
            }
            showNotification(t.profile.mfaEnabledSuccess, "info")
            setSetupOpen(false)
            resetMfaModal()
            await loadMfaStatus()
        } catch (e: unknown) {
            const msg = resolveMfaErrorMessage(e, t.profile.mfaInvalidCode)
            setMfaCodeError(msg)
            showNotification(msg, "error")
        } finally {
            setMfaLoading(false)
        }
    }, [setupMode, mfaCodeValue, loadMfaStatus, t, validateMfaCode, normalizeMfaCode, resolveMfaErrorMessage, clearMfaCodeInputOnly])

    const finishRecoveryCodesStep = useCallback(async () => {
        setSetupOpen(false)
        resetMfaModal()
        await loadMfaStatus()
    }, [loadMfaStatus])

    const confirmRegenerateRecovery = useCallback(async () => {
        const code = regenerateCodeDigits.join("")
        const validationError = validateMfaCode(code)
        if (validationError) {
            showNotification(validationError, "error")
            return
        }
        try {
            setMfaLoading(true)
            const res = await fetchJSON<{ recoveryCodes?: string[] }>(`${API_BASE}/api/v1/mfa/recovery/regenerate`, {
                method: "POST",
                body: JSON.stringify({ code: normalizeMfaCode(code) }),
            })
            if (res?.recoveryCodes?.length) {
                setRegenerateResultCodes(res.recoveryCodes)
                await loadMfaStatus()
                showNotification(t.profile.mfaRecoveryCodesRegenerated, "info")
            }
        } catch (e: unknown) {
            if (!applyMfaCredentialLockFromError(e)) {
                const msg = resolveMfaErrorMessage(e, t.profile.mfaInvalidCode)
                setRegenerateCodeError(msg)
                showNotification(msg, "error")
            }
        } finally {
            setMfaLoading(false)
        }
    }, [
        regenerateCodeDigits,
        t,
        validateMfaCode,
        normalizeMfaCode,
        resolveMfaErrorMessage,
        loadMfaStatus,
        applyMfaCredentialLockFromError,
    ])

    const startDisable = useCallback(async () => {
        if (!mfaStatus?.enabled) return
        setEmailNowMs(Date.now())
        resetMfaModal()
        setDisableMfaCodeRaw("")
        setDisableOpen(true)
        if (mfaStatus.method === "email" || mfaStatus.method === "sms") {
            try {
                const now = Date.now()
                const sendCode = mfaStatus.method === "email" ? sendEmailCode : sendSmsCode
                if (now >= emailResendAvailableAtMs) {
                    await sendCode({ silentRateLimit: true })
                } else {
                    setCodeSentNotice(true)
                }
            } catch (e: unknown) {
                const msg = e instanceof Error ? e.message : t.profile.mfaSetupFailed
                showNotification(msg, "error")
            }
        }
    }, [mfaStatus, sendEmailCode, sendSmsCode, t, emailResendAvailableAtMs])

    useEffect(() => {
        if (!setupOpen && !disableOpen) return
        setEmailNowMs(Date.now())
        if (emailResendAvailableAtMs <= Date.now()) return
        const interval = window.setInterval(() => setEmailNowMs(Date.now()), 1000)
        return () => window.clearInterval(interval)
    }, [setupOpen, disableOpen, emailResendAvailableAtMs])

    useEffect(() => {
        if (mfaCredentialLockedUntilMs <= Date.now()) return
        const interval = window.setInterval(() => setMfaCredentialLockNowMs(Date.now()), 1000)
        return () => window.clearInterval(interval)
    }, [mfaCredentialLockedUntilMs])

    const confirmDisable = useCallback(async () => {
        const isTotp = mfaStatus?.method === "totp"
        if (isTotp) {
            const raw = disableMfaCodeRaw.trim()
            if (!raw) {
                const msg = t.profile.mfaInvalidCode
                setMfaCodeError(msg)
                showNotification(msg, "error")
                return
            }
        } else {
            const validationError = validateMfaCode(mfaCodeValue)
            if (validationError) {
                setMfaCodeError(validationError)
                showNotification(validationError, "error")
                return
            }
        }
        const codePayload = isTotp ? disableMfaCodeRaw.trim() : normalizeMfaCode(mfaCodeValue)
        try {
            setMfaLoading(true)
            await fetchJSON(`${API_BASE}/api/v1/mfa/disable`, {
                method: "POST",
                body: JSON.stringify({ code: codePayload }),
            })
            showNotification(t.profile.mfaDisabledSuccess, "info")
            setDisableOpen(false)
            resetMfaModal()
            await loadMfaStatus()
        } catch (e: unknown) {
            if (!applyMfaCredentialLockFromError(e)) {
                const msg = resolveMfaErrorMessage(e, t.profile.mfaInvalidCode)
                setMfaCodeError(msg)
                showNotification(msg, "error")
            }
        } finally {
            setMfaLoading(false)
        }
    }, [
        mfaCodeValue,
        mfaStatus?.method,
        disableMfaCodeRaw,
        loadMfaStatus,
        t,
        validateMfaCode,
        normalizeMfaCode,
        resolveMfaErrorMessage,
        applyMfaCredentialLockFromError,
    ])

    const confirmDelete = async () => {
        setDeleting(true)
        setError(null)
        try {
            const frontendOrigin =
                typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : ""
            const deleteUrl = frontendOrigin
                ? `${API_BASE}/api/v1/users/me?frontendOrigin=${frontendOrigin}`
                : `${API_BASE}/api/v1/users/me`
            await fetchJSON<void>(deleteUrl, { method: "DELETE" })
            // logout cleanup
            localStorage.removeItem("auth_token")
            clearAuthCookie()
            window.dispatchEvent(new CustomEvent("auth:changed"))
            window.location.href = "/auth/login"
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : "Delete failed"
            setError(errorMessage)
            setDeleting(false)
            setConfirmState({ open: false })
        }
    }

    return (
        <section className="relative glass no-glass-hover p-4 sm:p-6" suppressHydrationWarning>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
                <div className="glass p-6 rounded-2xl min-w-0">
                    <h3 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                        {t.profile.mfaTitle}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                        {t.profile.mfaDescription}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-sm">
                        {mfaLoading ? (
                            <span className="text-zinc-600 dark:text-zinc-400">{t.common.loading}</span>
                        ) : mfaStatus?.enabled ? (
                            <span className="text-emerald-600 dark:text-emerald-400">{t.profile.mfaStatusEnabled}</span>
                        ) : (
                            <span className="text-zinc-600 dark:text-zinc-400">{t.profile.mfaStatusDisabled}</span>
                        )}
                    </div>

                    <div className="mt-4">
                        <span className="block text-sm mb-1 text-zinc-900 dark:text-zinc-100">{t.profile.mfaPreferredMethod}</span>
                        <MethodSelect options={mfaMethods} value={method} onChange={setMethod} disabled={Boolean(mfaStatus?.enabled)} />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        {!mfaStatus?.enabled && (
                            <button className="btn-primary" onClick={startMfaSetup} disabled={mfaLoading}>
                                {t.profile.enableMFA}
                            </button>
                        )}
                        {mfaStatus?.enabled && (
                            <>
                                <button className={dangerButtonClass} onClick={startDisable} disabled={mfaLoading}>
                                    {t.profile.mfaDisable}
                                </button>
                                {mfaStatus.method === "totp" && (
                                    <button
                                        type="button"
                                        className="h-10 px-4 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition text-sm"
                                        onClick={() => {
                                            setRegenerateResultCodes(null)
                                            setRegenerateCodeDigits(Array(MFA_CODE_LENGTH).fill(""))
                                            setRegenerateCodeError(null)
                                            setRecoveryRegenerateOpen(true)
                                        }}
                                        disabled={mfaLoading}
                                    >
                                        {t.profile.mfaRecoveryRegenerateAction}
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <div className="glass p-6 rounded-2xl min-w-0 flex flex-col">
                    <h3 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-3">{t.profile.deleteAccountTitle}</h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                        {t.profile.deleteAccountDescription}
                    </p>

                    {error ? <div className="mt-3 text-sm text-rose-600">{error}</div> : null}

                    <div className="mt-auto pt-6">
                        <button
                            type="button"
                            className={dangerButtonClass}
                            onClick={() => setConfirmState({ open: true })}
                            title={t.profile.deleteAccountButton}
                        >
                            {t.profile.deleteAccountButton}
                        </button>
                    </div>
                </div>
            </div>

            {/* MFA setup modal */}
            <Modal
                open={setupOpen}
                onClose={() => {
                    setSetupOpen(false)
                    resetMfaModal()
                }}
                title={
                    setupMode === "totp"
                        ? t.profile.mfaSetupAuthenticatorTitle
                        : setupMode === "sms"
                          ? t.profile.mfaSetupSmsTitle
                          : t.profile.mfaSetupEmailTitle
                }
                onEnter={
                    mfaLoading
                        ? undefined
                        : pendingRecoveryCodes?.length
                          ? finishRecoveryCodesStep
                          : verifyMfaSetup
                }
            >
                <div className="space-y-4">
                    {setupMode === "totp" && pendingRecoveryCodes?.length ? (
                        <>
                            <p className={recoveryCodesHintClass}>{t.profile.mfaRecoveryCodesSaveHint}</p>
                            <ul className={recoveryCodesListClass}>
                                {pendingRecoveryCodes.map((c) => (
                                    <li key={c}>{c}</li>
                                ))}
                            </ul>
                            <RecoveryCodesCopyAllButton codes={pendingRecoveryCodes} />
                        </>
                    ) : (
                        <>
                            {setupMode === "totp" && (
                                <>
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                        {t.profile.mfaSetupAuthenticatorHint}
                                    </p>
                                    {totpSetup?.qrDataUrl && (
                                        <div className="flex justify-center">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={totpSetup.qrDataUrl}
                                                alt={t.profile.mfaAuthenticatorLabel}
                                                className="w-40 h-40 rounded-xl border border-black/10 dark:border-white/10 bg-white p-2"
                                            />
                                        </div>
                                    )}
                                    {totpSetup?.secret && (
                                        <div className="text-xs text-zinc-500 dark:text-zinc-400 break-all">
                                            {t.profile.mfaSetupSecretLabel}: {totpSetup.secret}
                                        </div>
                                    )}
                                </>
                            )}
                            {setupMode === "email" && (
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    {t.profile.mfaSetupEmailHint}
                                </p>
                            )}
                            {setupMode === "sms" && (
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    {t.profile.mfaSetupSmsHint.replace("{phone}", userPhone)}
                                </p>
                            )}
                            <div>
                                <MfaCodeInput
                                    value={mfaCodeDigits}
                                    onChange={handleMfaCodeChange}
                                    error={mfaCodeError}
                                    disabled={mfaLoading}
                                    inputIdPrefix="mfa-setup"
                                />
                            </div>
                        </>
                    )}
                </div>
                <div className="flex flex-wrap justify-between items-center mt-4 gap-2">
                    {(setupMode === "email" || setupMode === "sms") && !pendingRecoveryCodes?.length && (
                        <button
                            className="px-3 sm:px-4 h-10 rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition text-sm sm:text-base whitespace-nowrap"
                            onClick={() => (setupMode === "email" ? sendEmailCode() : sendSmsCode())}
                            disabled={mfaLoading || isEmailResendBlocked}
                        >
                            {isEmailResendBlocked
                                ? `${t.profile.mfaResendCode} (${emailResendRemainingSeconds}s)`
                                : t.profile.mfaResendCode}
                        </button>
                    )}
                    <div className="ml-auto flex gap-2">
                        {pendingRecoveryCodes?.length ? (
                            <button
                                className="btn-primary px-3 sm:px-4 h-10 text-sm sm:text-base whitespace-nowrap"
                                onClick={() => void finishRecoveryCodesStep()}
                                disabled={mfaLoading}
                            >
                                {t.profile.mfaRecoveryCodesDone}
                            </button>
                        ) : (
                            <button
                                className="btn-primary px-3 sm:px-4 h-10 text-sm sm:text-base whitespace-nowrap"
                                onClick={verifyMfaSetup}
                                disabled={mfaLoading}
                            >
                                {mfaLoading ? t.common.loading : t.profile.mfaVerifyCode}
                            </button>
                        )}
                    </div>
                </div>
            </Modal>

            {/* MFA disable modal */}
            <Modal
                open={disableOpen}
                onClose={() => {
                    setDisableOpen(false)
                    resetMfaModal()
                }}
                title={t.profile.mfaDisableTitle}
                onEnter={mfaLoading || isMfaCredentialLocked ? undefined : confirmDisable}
            >
                <div className="space-y-4">
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        {mfaStatus?.method === "totp" ? t.profile.mfaDisableHintTotp : t.profile.mfaDisableHint}
                    </p>
                    <div>
                        {mfaStatus?.method === "totp" ? (
                            <>
                                <input
                                    className={clsx(
                                        "h-11 w-full rounded-2xl border px-3 bg-white/90 dark:bg-white/5 backdrop-blur outline-none text-zinc-900 dark:text-zinc-100",
                                        mfaCodeError
                                            ? "border-rose-500/50 ring-2 ring-rose-500/20"
                                            : "border-black/10 dark:border-white/10"
                                    )}
                                    value={disableMfaCodeRaw}
                                    onChange={(e) => {
                                        setDisableMfaCodeRaw(e.target.value)
                                        if (mfaCodeError) setMfaCodeError(null)
                                    }}
                                    disabled={mfaLoading || isMfaCredentialLocked}
                                    autoComplete="one-time-code"
                                    placeholder={t.profile.mfaDisableTotpPlaceholder}
                                    aria-label={t.profile.mfaDisableTotpPlaceholder}
                                />
                                {mfaCodeError && <div className="mt-2 text-xs text-rose-500">{mfaCodeError}</div>}
                            </>
                        ) : (
                            <MfaCodeInput
                                value={mfaCodeDigits}
                                onChange={handleMfaCodeChange}
                                error={mfaCodeError}
                                disabled={mfaLoading || isMfaCredentialLocked}
                                inputIdPrefix="mfa-disable"
                            />
                        )}
                    </div>
                </div>
                <div className="flex flex-wrap justify-between items-center mt-4 gap-2">
                    {(mfaStatus?.method === "email" || mfaStatus?.method === "sms") && (
                        <button
                            className="px-3 sm:px-4 h-10 rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition text-sm sm:text-base whitespace-nowrap"
                            onClick={() => (mfaStatus?.method === "email" ? sendEmailCode() : sendSmsCode())}
                            disabled={mfaLoading || isEmailResendBlocked}
                        >
                            {isEmailResendBlocked
                                ? `${t.profile.mfaResendCode} (${emailResendRemainingSeconds}s)`
                                : t.profile.mfaResendCode}
                        </button>
                    )}
                    <div className="ml-auto flex gap-2">
                        <button
                            className={clsx(
                                dangerButtonClass,
                                "px-3 sm:px-4 h-10 text-sm sm:text-base whitespace-nowrap"
                            )}
                            onClick={confirmDisable}
                            disabled={mfaLoading || isMfaCredentialLocked}
                        >
                            {mfaLoading
                                ? t.common.loading
                                : isMfaCredentialLocked
                                  ? t.profile.mfaCredentialLockedButtonWait.replace(
                                        "{seconds}",
                                        String(mfaCredentialLockRemainingSeconds)
                                    )
                                  : t.profile.mfaDisable}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal
                open={recoveryRegenerateOpen}
                onClose={() => {
                    if (regenerateResultCodes?.length) void loadMfaStatus()
                    setRecoveryRegenerateOpen(false)
                    setRegenerateResultCodes(null)
                    setRegenerateCodeDigits(Array(MFA_CODE_LENGTH).fill(""))
                }}
                title={t.profile.mfaRecoveryRegenerateTitle}
                onEnter={
                    mfaLoading || regenerateResultCodes?.length || isMfaCredentialLocked
                        ? undefined
                        : confirmRegenerateRecovery
                }
            >
                <div className="space-y-4">
                    {regenerateResultCodes?.length ? (
                        <>
                            <p className={recoveryCodesHintClass}>{t.profile.mfaRecoveryCodesSaveHint}</p>
                            <ul className={recoveryCodesListClass}>
                                {regenerateResultCodes.map((c) => (
                                    <li key={c}>{c}</li>
                                ))}
                            </ul>
                            <RecoveryCodesCopyAllButton codes={regenerateResultCodes} />
                        </>
                    ) : (
                        <>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                {t.profile.mfaRecoveryRegenerateHint}
                            </p>
                            <MfaCodeInput
                                value={regenerateCodeDigits}
                                onChange={(next) => {
                                    setRegenerateCodeDigits(next)
                                    if (regenerateCodeError) setRegenerateCodeError(null)
                                }}
                                error={regenerateCodeError}
                                disabled={mfaLoading || isMfaCredentialLocked}
                                inputIdPrefix="mfa-regen"
                            />
                        </>
                    )}
                </div>
                <div className="flex justify-end mt-4 gap-2">
                    <button
                        type="button"
                        className="px-4 h-10 rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition"
                        onClick={() => {
                            if (regenerateResultCodes?.length) void loadMfaStatus()
                            setRecoveryRegenerateOpen(false)
                            setRegenerateResultCodes(null)
                            setRegenerateCodeDigits(Array(MFA_CODE_LENGTH).fill(""))
                        }}
                    >
                        {regenerateResultCodes?.length ? t.common.close : t.common.cancel}
                    </button>
                    {!regenerateResultCodes?.length && (
                        <button
                            type="button"
                            className="btn-primary px-4 h-10"
                            onClick={() => void confirmRegenerateRecovery()}
                            disabled={mfaLoading || isMfaCredentialLocked}
                        >
                            {mfaLoading
                                ? t.common.loading
                                : isMfaCredentialLocked
                                  ? t.profile.mfaCredentialLockedButtonWait.replace(
                                        "{seconds}",
                                        String(mfaCredentialLockRemainingSeconds)
                                    )
                                  : t.profile.mfaRecoveryRegenerateSubmit}
                        </button>
                    )}
                </div>
            </Modal>

            {/* Delete account modal */}
            <Modal
                open={confirmState.open}
                onClose={() => setConfirmState({ open: false })}
                title={t.profile.deleteAccountConfirmTitle}
                onEnter={deleting ? undefined : confirmDelete}
            >
                <div className="space-y-4">
                    <p className="text-sm text-zinc-800 dark:text-zinc-200">
                        {t.profile.deleteAccountConfirmMessage}
                    </p>
                </div>
                <div className="flex justify-end mt-4 gap-2">
                    <button
                        className="px-4 h-10 rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition"
                        onClick={() => setConfirmState({ open: false })}
                    >
                        {t.common.cancel}
                    </button>
                    <button
                        className={dangerButtonClass}
                        onClick={confirmDelete}
                        disabled={deleting}
                        title={t.common.deleteEnter}
                    >
                        {deleting ? t.profile.deleting : t.common.delete}
                    </button>
                </div>
            </Modal>

        </section>
    )
}

/* ——— Комбобокс як ToneSelect (glass‑selected, чек по центру) ——— */
type Option = { id: MethodId; label: string; hint: string; disabled?: boolean }

function MethodSelect({
                          options,
                          value,
                          onChange,
                          disabled,
                      }: {
    options: readonly Option[]
    value: MethodId
    onChange: (v: MethodId) => void
    disabled?: boolean
}) {
    const [open, setOpen] = useState(false)
    const buttonWrapRef = useRef<HTMLDivElement | null>(null)
    const menuRef = useRef<HTMLDivElement | null>(null)
    const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({})

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            const t = e.target as Node
            if (
                buttonWrapRef.current &&
                !buttonWrapRef.current.contains(t) &&
                menuRef.current &&
                !menuRef.current.contains(t)
            ) {
                setOpen(false)
            }
        }
        const onEsc = (e: globalThis.KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("mousedown", onDoc)
        document.addEventListener("keydown", onEsc)
        return () => {
            document.removeEventListener("mousedown", onDoc)
            document.removeEventListener("keydown", onEsc)
        }
    }, [])

// Position the portal menu to the button
    const updateMenuPos = () => {
        const el = buttonWrapRef.current
        if (!el) return
        const r = el.getBoundingClientRect()
        setMenuStyle({
            position: "fixed",
            top: r.bottom + 8, // same spacing as mt-2
            left: r.left,
            width: r.width,
            zIndex: 10000,
        })
    }

    useEffect(() => {
        if (!open) return
        updateMenuPos()
        const onWin = () => updateMenuPos()
        window.addEventListener("resize", onWin)
        window.addEventListener("scroll", onWin, true) // capture scroll on any container
        return () => {
            window.removeEventListener("resize", onWin)
            window.removeEventListener("scroll", onWin, true)
        }
    }, [open])

    const sel = options.find((o) => o.id === value) ?? options[0]

    return (
        <div className="relative w-full" ref={buttonWrapRef}>
            <button
                type="button"
                className={clsx(
                    "h-11 w-full rounded-2xl border border-black/10 dark:border-white/10",
                    "bg-white/90 dark:bg-white/5 backdrop-blur px-3 text-left flex items-center justify-between",
                    "transition focus:outline-none focus:ring-2 focus:ring-fuchsia-500/40 shadow-md",
                    disabled
                        ? "opacity-60 cursor-not-allowed"
                        : "hover:bg-white/95 dark:hover:bg-white/10 hover:shadow-lg"
                )}
                onClick={() => {
                    if (disabled) return
                    setOpen((v) => !v)
                }}
                aria-haspopup="listbox"
                aria-expanded={open}
                disabled={disabled}
            >
                <span className="mb-0.5 text-zinc-900 dark:text-zinc-100">{sel.label}</span>
                <ChevronDown size={16} className="opacity-70" />
            </button>

            {open &&
                createPortal(
                    <div
                        ref={menuRef}
                        style={menuStyle}
                        className="overflow-hidden rounded-2xl border
       border-black/10 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95
       backdrop-blur shadow-2xl"
                        role="listbox"
                    >
                        {options.map((o) => {
                            const active = o.id === value
                            const disabled = Boolean(o.disabled)
                            return (
                                <button
                                    key={o.id}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    disabled={disabled}
                                    onClick={() => {
                                        if (disabled) return
                                        onChange(o.id)
                                        setOpen(false)
                                    }}
                                    className={clsx(
                                        "relative w-full text-left transition rounded-xl flex items-center py-2 pr-3",
                                        active
                                            ? "pl-8 border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/10 backdrop-blur shadow-sm"
                                            : "pl-3 hover:bg-black/5 dark:hover:bg-white/10",
                                        disabled && "opacity-50 cursor-not-allowed hover:bg-transparent dark:hover:bg-transparent"
                                    )}
                                >
                                    {active && (
                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center w-5 h-5 text-zinc-900 dark:text-zinc-100">
                  <Check size={16} />
                </span>
                                    )}
                                    <div>
                                        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{o.label}</div>
                                        <div className="text-xs text-zinc-600 dark:text-zinc-400">{o.hint}</div>
                                    </div>
                                </button>
                            )
                        })}
                    </div>,
                    document.body
                )}
        </div>
    )
}

function Modal({
    open,
    onClose,
    title,
    children,
    onEnter,
}: {
    open: boolean
    onClose: () => void
    title: string
    children: React.ReactNode
    onEnter?: () => void
}) {
    return (
        <AppModal open={open} onClose={onClose} title={title} onEnter={onEnter}>
            {children}
        </AppModal>
    )
}