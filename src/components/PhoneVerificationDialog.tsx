"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Loader2, Phone, X } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale } from "@/lib/i18n"
import {
    isValidPhoneNumber,
    normalizePhoneInput,
    sendPhoneVerificationCode,
    verifyPhoneVerificationCode,
    type PhoneVerificationPurpose,
} from "@/lib/phone/phoneVerificationApi"
import {
    resolvePhoneVerificationError,
    shouldPromptPhoneVerificationResend,
} from "@/lib/phone/resolvePhoneVerificationError"
import { useModalScrollLock } from "@/lib/ui/useModalScrollLock"

export type PhoneVerificationResult = {
    phone: string
    verificationToken: string
}

type Props = {
    open: boolean
    purpose: PhoneVerificationPurpose
    authToken?: string | null
    initialPhone?: string
    currentPhone?: string
    title?: string
    description?: string
    onVerified: (result: PhoneVerificationResult) => void | Promise<void>
    onClose?: () => void
    allowClose?: boolean
    locale?: string
}

export function PhoneVerificationDialog({
    open,
    purpose,
    authToken,
    initialPhone = "",
    currentPhone,
    title,
    description,
    onVerified,
    onClose,
    allowClose = false,
    locale,
}: Props) {
    const t = useTranslation()
    const smsLocale = locale ?? getLocale() ?? "uk"
    const requiresAuth = purpose !== "REGISTER"
    const canEditPhone = !(requiresAuth && !authToken)
    const [step, setStep] = useState<"phone" | "code">("phone")
    const [phone, setPhone] = useState(initialPhone)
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
        setStep("phone")
        setPhone(initialPhone)
        setCode("")
        setChallengeId(null)
        setError(null)
        setPending(false)
        setResendAvailableAtMs(0)
        verifyInFlightRef.current = false
    }, [open, initialPhone])

    useEffect(() => {
        if (!open) return
        const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
        return () => window.clearInterval(timer)
    }, [open])

    useEffect(() => {
        if (!open || !requiresAuth) return
        if (!authToken) {
            setError(t.auth.phoneVerificationAuthRequired)
        }
    }, [authToken, open, requiresAuth, t])

    const resendCooldownActive = nowMs < resendAvailableAtMs
    const resendSecondsLeft = Math.max(1, Math.ceil((resendAvailableAtMs - nowMs) / 1000))

    const sendCode = useCallback(async () => {
        if (!canEditPhone) {
            setError(t.auth.phoneVerificationAuthRequired)
            return
        }
        const normalized = normalizePhoneInput(phone)
        if (!isValidPhoneNumber(normalized)) {
            setError(t.auth.phoneInvalidFormat)
            return
        }
        if (purpose === "CHANGE_PHONE" && currentPhone) {
            const currentNormalized = normalizePhoneInput(currentPhone)
            if (normalized === currentNormalized) {
                setError(t.auth.phoneUnchanged)
                return
            }
        }
        if (step === "code" && resendCooldownActive) {
            return
        }
        setPending(true)
        setError(null)
        try {
            const data = await sendPhoneVerificationCode(normalized, purpose, smsLocale, authToken)
            setChallengeId(data.challengeId)
            setPhone(normalized)
            setCode("")
            setStep("code")
            setResendAvailableAtMs(Date.parse(data.resendAvailableAt))
        } catch (e: unknown) {
            const raw = e instanceof Error ? e.message : null
            if (raw === "Resend cooldown active") {
                setError(
                    t.auth.phoneVerificationResendInlineWait.replace(
                        "{seconds}",
                        String(resendSecondsLeft),
                    ),
                )
            } else {
                setError(resolvePhoneVerificationError(raw, t.auth, t.auth.phoneVerificationSendFailed))
            }
        } finally {
            setPending(false)
        }
    }, [authToken, canEditPhone, currentPhone, phone, purpose, resendCooldownActive, resendSecondsLeft, smsLocale, step, t])

    const verifyCode = useCallback(async () => {
        if (verifyInFlightRef.current || pending) return
        if (!challengeId) {
            setError(t.auth.phoneVerificationChallengeExpired)
            return
        }
        const normalized = normalizePhoneInput(phone)
        const trimmedCode = code.trim().replace(/\D/g, "")
        if (trimmedCode.length !== 6) {
            setError(t.auth.phoneVerificationInvalidCode)
            return
        }
        verifyInFlightRef.current = true
        setPending(true)
        setError(null)
        try {
            const data = await verifyPhoneVerificationCode(challengeId, normalized, trimmedCode)
            ;(document.activeElement as HTMLElement | null)?.blur?.()
            await Promise.resolve(
                onVerified({ phone: data.phone, verificationToken: data.verificationToken })
            )
        } catch (e: unknown) {
            const raw = e instanceof Error ? e.message : null
            if (shouldPromptPhoneVerificationResend(raw)) {
                setChallengeId(null)
                setCode("")
            }
            setError(resolvePhoneVerificationError(raw, t.auth, t.auth.phoneVerificationVerifyFailed))
        } finally {
            verifyInFlightRef.current = false
            setPending(false)
        }
    }, [challengeId, phone, code, onVerified, pending, t])

    if (!open || !mounted) return null

    const dialogTitle = title ?? t.auth.phoneVerificationTitle
    const dialogDescription = description ?? t.auth.phoneVerificationDescription
    const showDescription = step === "phone"

    return createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/90 backdrop-blur-sm animate-fadeIn"
                aria-hidden
                onClick={allowClose && onClose ? onClose : undefined}
            />
            <div
                className="relative w-full max-w-md rounded-2xl border border-black/10 bg-zinc-100 p-6 shadow-2xl animate-scaleIn dark:border-sushiboss-ash/20 dark:bg-[#0f1612]"
                role="dialog"
                aria-modal="true"
                aria-labelledby="phone-verification-title"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="min-w-0 pr-8">
                        <h2 id="phone-verification-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            {dialogTitle}
                        </h2>
                        {showDescription ? (
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{dialogDescription}</p>
                        ) : null}
                    </div>
                    {allowClose && onClose ? (
                        <button
                            type="button"
                            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 hover:bg-white dark:border-white/10 dark:bg-black/60 dark:text-zinc-100"
                            onClick={onClose}
                            aria-label={t.common.close}
                        >
                            <X size={16} />
                        </button>
                    ) : null}
                </div>

                {step === "phone" ? (
                    <div className="space-y-4">
                        <label className="block text-sm text-zinc-700 dark:text-zinc-300">{t.auth.phone}</label>
                        <div className="flex items-center gap-2 rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 px-3 h-11">
                            <Phone size={16} className="opacity-70 shrink-0" />
                            <input
                                className="flex-1 min-w-0 bg-transparent outline-none text-zinc-900 dark:text-zinc-100"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder={t.auth.phonePlaceholder}
                                disabled={!canEditPhone}
                                autoFocus
                            />
                        </div>
                        <button
                            type="button"
                            className="btn-primary w-full h-11 rounded-xl disabled:opacity-60"
                            onClick={sendCode}
                            disabled={pending || !canEditPhone}
                        >
                            <span className="inline-flex items-center justify-center gap-2">
                                {pending ? <Loader2 size={18} className="animate-spin shrink-0" /> : null}
                                {pending ? t.auth.phoneVerificationSending : t.auth.phoneVerificationSendCode}
                            </span>
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            {t.auth.phoneVerificationCodeSent.replace("{phone}", phone)}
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
                                setStep("phone")
                                setCode("")
                                setChallengeId(null)
                                setError(null)
                            }}
                        >
                            {t.auth.phoneVerificationChangeNumber}
                        </button>
                    </div>
                )}

                {error && <p className="text-sm text-rose-600 mt-4">{error}</p>}
            </div>
        </div>,
        document.body
    )
}
