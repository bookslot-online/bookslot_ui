"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Loader2, Mail } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale } from "@/lib/i18n"
import {
    EmailVerificationRequestError,
    isValidEmailAddress,
    normalizeEmailInput,
    sendEmailVerificationCode,
    verifyEmailVerificationCode,
    type EmailVerificationPurpose,
} from "@/lib/email/emailVerificationApi"
import {
    resolveEmailVerificationError,
    shouldPromptEmailVerificationResend,
} from "@/lib/email/resolveEmailVerificationError"
import { useModalScrollLock } from "@/lib/ui/useModalScrollLock"

export type EmailVerificationResult = {
    email: string
    verificationToken: string
}

type Props = {
    open: boolean
    purpose: EmailVerificationPurpose
    authToken?: string | null
    initialEmail?: string
    currentEmail?: string
    title?: string
    description?: string
    onVerified: (result: EmailVerificationResult) => void | Promise<void>
    onClose?: () => void
    allowClose?: boolean
    locale?: string
    /** Immediately send the verification code to the pre-filled email when the dialog opens, skipping the email step. */
    autoSend?: boolean
}

function resolveResendAvailableAtMs(
    resendAvailableAt: string,
    resendCooldownSeconds: number,
    requestStartedAtMs: number,
): number {
    const parsed = Date.parse(resendAvailableAt)
    const fallback = requestStartedAtMs + resendCooldownSeconds * 1000
    return Number.isFinite(parsed) ? Math.max(parsed, fallback) : fallback
}

export function EmailVerificationDialog({
    open,
    purpose,
    authToken,
    initialEmail = "",
    currentEmail,
    title,
    description,
    onVerified,
    onClose,
    allowClose = false,
    locale,
    autoSend = false,
}: Props) {
    const t = useTranslation()
    const mailLocale = locale ?? getLocale() ?? "uk"
    const requiresAuth = purpose !== "REGISTER" && purpose !== "COMPLETE_ACCOUNT"
    const canEditEmail = !(requiresAuth && !authToken)
    const [step, setStep] = useState<"email" | "code">("email")
    const [email, setEmail] = useState(initialEmail)
    const [code, setCode] = useState("")
    const [challengeId, setChallengeId] = useState<string | null>(null)
    const [pending, setPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [resendAvailableAtMs, setResendAvailableAtMs] = useState(0)
    const [nowMs, setNowMs] = useState(() => Date.now())
    const verifyInFlightRef = useRef(false)
    const [mounted, setMounted] = useState(false)

    useModalScrollLock(open)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!open) return
        setStep("email")
        setEmail(initialEmail)
        setCode("")
        setChallengeId(null)
        setError(null)
        setPending(false)
        setResendAvailableAtMs(0)
        verifyInFlightRef.current = false
    }, [open, initialEmail])

    useEffect(() => {
        if (!open) return
        const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
        return () => window.clearInterval(timer)
    }, [open])

    useEffect(() => {
        if (!open || !requiresAuth) return
        if (!authToken) {
            setError(t.auth.emailVerificationAuthRequired)
        }
    }, [authToken, open, requiresAuth, t])

    const resendCooldownActive = nowMs < resendAvailableAtMs
    const resendSecondsLeft = Math.max(1, Math.ceil((resendAvailableAtMs - nowMs) / 1000))

    const sendCode = useCallback(async () => {
        if (!canEditEmail) {
            setError(t.auth.emailVerificationAuthRequired)
            return
        }
        if (resendCooldownActive) {
            return
        }

        const normalized = normalizeEmailInput(email)
        if (!isValidEmailAddress(normalized)) {
            setError(t.auth.invalidEmail)
            return
        }

        if (purpose === "CHANGE_EMAIL" && currentEmail) {
            const currentNormalized = normalizeEmailInput(currentEmail)
            if (normalized === currentNormalized) {
                setError(t.auth.emailUnchanged)
                return
            }
        }

        const requestStartedAtMs = Date.now()
        setPending(true)
        setError(null)
        try {
            const data = await sendEmailVerificationCode(normalized, purpose, mailLocale, authToken)
            setChallengeId(data.challengeId)
            setEmail(normalized)
            setCode("")
            setStep("code")
            setResendAvailableAtMs(
                resolveResendAvailableAtMs(
                    data.resendAvailableAt,
                    data.resendCooldownSeconds,
                    requestStartedAtMs,
                ),
            )
        } catch (e: unknown) {
            if (e instanceof EmailVerificationRequestError && e.retryAfterSeconds) {
                setResendAvailableAtMs(Date.now() + e.retryAfterSeconds * 1000)
                if (e.message === "Too many send requests") {
                    const minutes = Math.max(1, Math.ceil(e.retryAfterSeconds / 60))
                    setError(
                        t.auth.emailVerificationSendRateLimited.replace("{minutes}", String(minutes)),
                    )
                } else {
                    setError(
                        t.auth.phoneVerificationResendInlineWait.replace(
                            "{seconds}",
                            String(e.retryAfterSeconds),
                        ),
                    )
                }
                return
            }
            const raw = e instanceof Error ? e.message : null
            setError(resolveEmailVerificationError(raw, t.auth, t.auth.emailVerificationSendFailed))
        } finally {
            setPending(false)
        }
    }, [
        authToken,
        canEditEmail,
        currentEmail,
        email,
        mailLocale,
        purpose,
        resendCooldownActive,
        t,
    ])

    // Auto-send the code as soon as the dialog opens (used by flows where the email is already
    // chosen upstream, e.g. completing a phone-only account). We arm a ref on open, then fire
    // sendCode once the reset effect has applied the fresh email to state — so sendCode closes
    // over the correct email instead of the stale pre-open value.
    const autoSendOnOpenRef = useRef(false)
    useEffect(() => {
        if (!open || !autoSend) return
        autoSendOnOpenRef.current = true
    }, [open, autoSend])

    useEffect(() => {
        if (!autoSendOnOpenRef.current) return
        const normalized = normalizeEmailInput(email)
        if (!isValidEmailAddress(normalized)) return
        if (resendCooldownActive) return
        autoSendOnOpenRef.current = false
        void sendCode()
    }, [email, autoSend, resendCooldownActive, sendCode])

    const verifyCode = useCallback(async () => {
        if (verifyInFlightRef.current || pending) return
        if (!challengeId) {
            setError(t.auth.emailVerificationChallengeExpired)
            return
        }
        const normalized = normalizeEmailInput(email)
        const trimmedCode = code.trim().replace(/\D/g, "")
        if (trimmedCode.length !== 6) {
            setError(t.auth.emailVerificationInvalidCode)
            return
        }
        verifyInFlightRef.current = true
        setPending(true)
        setError(null)
        try {
            const data = await verifyEmailVerificationCode(challengeId, normalized, trimmedCode)
            ;(document.activeElement as HTMLElement | null)?.blur?.()
            await Promise.resolve(
                onVerified({ email: data.email, verificationToken: data.verificationToken }),
            )
        } catch (e: unknown) {
            const raw = e instanceof Error ? e.message : null
            if (shouldPromptEmailVerificationResend(raw)) {
                setChallengeId(null)
                setCode("")
            }
            setError(resolveEmailVerificationError(raw, t.auth, t.auth.emailVerificationVerifyFailed))
        } finally {
            verifyInFlightRef.current = false
            setPending(false)
        }
    }, [challengeId, code, email, onVerified, pending, t])

    if (!open || !mounted) return null

    const dialogTitle = title ?? t.auth.emailVerificationTitle
    const dialogDescription = description ?? t.auth.emailChangeRequiresVerification
    const sendButtonLabel = pending
        ? t.auth.phoneVerificationSending
        : resendCooldownActive
          ? t.auth.phoneVerificationResendInlineWait.replace("{seconds}", String(resendSecondsLeft))
          : t.auth.phoneVerificationSendCode

    return createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm animate-fadeIn" aria-hidden />
            <div
                className="relative w-full max-w-md rounded-2xl border border-black/10 bg-zinc-100 p-6 shadow-2xl animate-scaleIn dark:border-sushiboss-ash/20 dark:bg-[#0f1612]"
                role="dialog"
                aria-modal="true"
                aria-labelledby="email-verification-title"
            >
                <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                        <h2 id="email-verification-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            {dialogTitle}
                        </h2>
                        {step === "email" && (
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{dialogDescription}</p>
                        )}
                    </div>
                    {allowClose && onClose && (
                        <button
                            type="button"
                            className="text-sm opacity-70 hover:opacity-100 shrink-0"
                            onClick={onClose}
                        >
                            {t.common.close}
                        </button>
                    )}
                </div>

                {step === "email" ? (
                    <div className="space-y-4">
                        <label className="block text-sm text-zinc-700 dark:text-zinc-300">{t.profile.emailAddress}</label>
                        <div className="flex items-center gap-2 rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 px-3 h-11">
                            <Mail size={16} className="opacity-70 shrink-0" />
                            <input
                                type="email"
                                className="flex-1 min-w-0 bg-transparent outline-none text-zinc-900 dark:text-zinc-100"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={t.common.emailAddress}
                                disabled={!canEditEmail}
                                autoComplete="off"
                                autoFocus
                            />
                        </div>
                        <button
                            type="button"
                            className="btn-primary w-full h-11 rounded-xl disabled:opacity-60"
                            onClick={sendCode}
                            disabled={pending || !canEditEmail || resendCooldownActive}
                        >
                            <span className="inline-flex items-center justify-center gap-2">
                                {pending ? <Loader2 size={18} className="animate-spin shrink-0" /> : null}
                                {sendButtonLabel}
                            </span>
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            {t.auth.emailVerificationCodeSent.replace("{email}", email)}
                        </p>
                        <div className="flex items-baseline justify-between gap-3 flex-wrap">
                            <span className="text-sm text-zinc-700 dark:text-zinc-300">{t.auth.mfaCodeLabel}</span>
                            {resendCooldownActive ? (
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                    {t.auth.phoneVerificationResendInlineWait.replace(
                                        "{seconds}",
                                        String(resendSecondsLeft),
                                    )}
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    className="text-xs font-medium text-zinc-700 dark:text-zinc-300 underline-offset-2 hover:underline disabled:opacity-50"
                                    onClick={sendCode}
                                    disabled={pending}
                                >
                                    {t.auth.phoneVerificationResendInline}
                                </button>
                            )}
                        </div>
                        <input
                            className="w-full h-11 rounded-2xl border px-3 bg-white/90 dark:bg-white/5 border-black/10 dark:border-white/10 outline-none tracking-widest text-center"
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                            placeholder={t.auth.mfaCodePlaceholder}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            autoFocus
                        />
                        <button
                            type="button"
                            className="btn-primary w-full h-11 rounded-xl disabled:opacity-60"
                            onClick={verifyCode}
                            disabled={pending}
                        >
                            <span className="inline-flex items-center justify-center gap-2">
                                {pending ? <Loader2 size={18} className="animate-spin shrink-0" /> : null}
                                {pending ? t.auth.phoneVerificationVerifying : t.auth.mfaVerify}
                            </span>
                        </button>
                        <button
                            type="button"
                            className="w-full text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                            onClick={() => {
                                setStep("email")
                                setCode("")
                                setChallengeId(null)
                                setError(null)
                            }}
                        >
                            {t.auth.emailVerificationChangeAddress}
                        </button>
                    </div>
                )}

                {error && <p className="text-sm text-rose-600 mt-4">{error}</p>}
            </div>
        </div>,
        document.body
    )
}
