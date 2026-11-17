"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale } from "@/lib/i18n"
import {
    sendEmailVerificationCode,
    verifyEmailVerificationCode,
    type EmailVerificationPurpose,
} from "@/lib/email/emailVerificationApi"
import {
    isValidPhoneNumber,
    normalizePhoneInput,
    sendPhoneVerificationCode,
    verifyPhoneVerificationCode,
    type PhoneVerificationPurpose,
} from "@/lib/phone/phoneVerificationApi"
import {
    resolveEmailVerificationError,
    shouldPromptEmailVerificationResend,
} from "@/lib/email/resolveEmailVerificationError"
import {
    resolvePhoneVerificationError,
    shouldPromptPhoneVerificationResend,
} from "@/lib/phone/resolvePhoneVerificationError"

export type AccountVerificationPurpose = EmailVerificationPurpose

function toPhoneVerificationPurpose(purpose: EmailVerificationPurpose): PhoneVerificationPurpose {
    if (purpose === "CHANGE_EMAIL") {
        return "CHANGE_PHONE"
    }
    if (purpose === "COMPLETE_ACCOUNT") {
        return "REGISTER"
    }
    return purpose
}

export type AccountVerificationResult = {
    emailVerificationToken: string
    phoneVerificationToken: string
    phone: string
}

type Props = {
    email: string
    phone: string
    purpose: AccountVerificationPurpose
    authToken?: string | null
    onComplete: (result: AccountVerificationResult) => void | Promise<void>
}

type VerifyStep = "email" | "phone"

export function SequentialAccountVerification({
    email,
    phone,
    purpose,
    authToken,
    onComplete,
}: Props) {
    const t = useTranslation()
    const smsLocale = getLocale() ?? "uk"
    const normalizedPhone = normalizePhoneInput(phone)
    const normalizedEmail = email.trim().toLowerCase()

    const [step, setStep] = useState<VerifyStep>("email")
    const [challengeId, setChallengeId] = useState<string | null>(null)
    const [code, setCode] = useState("")
    const [pending, setPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [resendSecondsLeft, setResendSecondsLeft] = useState(0)
    const [emailToken, setEmailToken] = useState<string | null>(null)
    const verifyInFlightRef = useRef(false)
    const initialSendDoneRef = useRef(false)

    useEffect(() => {
        if (resendSecondsLeft <= 0) return
        const timer = window.setInterval(() => {
            setResendSecondsLeft(s => (s > 0 ? s - 1 : 0))
        }, 1000)
        return () => window.clearInterval(timer)
    }, [resendSecondsLeft])

    const sendEmailCode = useCallback(async () => {
        setError(null)
        setPending(true)
        try {
            const data = await sendEmailVerificationCode(
                normalizedEmail,
                purpose,
                smsLocale,
                authToken
            )
            setChallengeId(data.challengeId)
            setResendSecondsLeft(data.resendCooldownSeconds)
            setCode("")
        } catch (e: unknown) {
            const raw = e instanceof Error ? e.message : null
            setError(resolveEmailVerificationError(raw, t.auth, t.auth.emailVerificationSendFailed))
        } finally {
            setPending(false)
        }
    }, [authToken, normalizedEmail, purpose, smsLocale, t])

    const sendPhoneCode = useCallback(async () => {
        if (!isValidPhoneNumber(normalizedPhone)) {
            setError(t.auth.phoneInvalidFormat)
            return
        }
        setError(null)
        setPending(true)
        try {
            const data = await sendPhoneVerificationCode(
                normalizedPhone,
                toPhoneVerificationPurpose(purpose),
                smsLocale,
                authToken
            )
            setChallengeId(data.challengeId)
            setResendSecondsLeft(data.resendCooldownSeconds)
            setCode("")
        } catch (e: unknown) {
            const raw = e instanceof Error ? e.message : null
            setError(resolvePhoneVerificationError(raw, t.auth, t.auth.phoneVerificationSendFailed))
        } finally {
            setPending(false)
        }
    }, [authToken, normalizedPhone, purpose, smsLocale, t])

    useEffect(() => {
        if (initialSendDoneRef.current) return
        initialSendDoneRef.current = true
        void sendEmailCode()
    }, [sendEmailCode])

    const resend = () => {
        if (step === "email") {
            void sendEmailCode()
        } else {
            void sendPhoneCode()
        }
    }

    const verifyCode = useCallback(async () => {
        if (verifyInFlightRef.current || pending) return
        if (!challengeId) {
            setError(
                step === "email"
                    ? t.auth.emailVerificationChallengeExpired
                    : t.auth.phoneVerificationChallengeExpired,
            )
            return
        }
        const trimmedCode = code.trim().replace(/\D/g, "")
        if (trimmedCode.length !== 6) {
            setError(
                step === "email"
                    ? t.auth.emailVerificationInvalidCode
                    : t.auth.phoneVerificationInvalidCode,
            )
            return
        }
        verifyInFlightRef.current = true
        setPending(true)
        setError(null)
        try {
            if (step === "email") {
                const data = await verifyEmailVerificationCode(
                    challengeId,
                    normalizedEmail,
                    trimmedCode
                )
                setEmailToken(data.verificationToken)
                setStep("phone")
                setChallengeId(null)
                setCode("")
                await sendPhoneCode()
                return
            }
            const data = await verifyPhoneVerificationCode(
                challengeId,
                normalizedPhone,
                trimmedCode
            )
            if (!emailToken) {
                throw new Error(t.auth.phoneVerificationVerifyFailed)
            }
            await Promise.resolve(
                onComplete({
                    emailVerificationToken: emailToken,
                    phoneVerificationToken: data.verificationToken,
                    phone: data.phone,
                })
            )
        } catch (e: unknown) {
            const raw = e instanceof Error ? e.message : null
            if (step === "email") {
                if (shouldPromptEmailVerificationResend(raw)) {
                    setChallengeId(null)
                    setCode("")
                }
                setError(resolveEmailVerificationError(raw, t.auth, t.auth.emailVerificationVerifyFailed))
            } else {
                if (shouldPromptPhoneVerificationResend(raw)) {
                    setChallengeId(null)
                    setCode("")
                }
                setError(resolvePhoneVerificationError(raw, t.auth, t.auth.phoneVerificationVerifyFailed))
            }
        } finally {
            verifyInFlightRef.current = false
            setPending(false)
        }
    }, [
        challengeId,
        code,
        emailToken,
        normalizedEmail,
        normalizedPhone,
        onComplete,
        pending,
        sendPhoneCode,
        step,
        t,
    ])

    const stepTitle =
        step === "email" ? t.auth.profileVerificationStepEmail : t.auth.profileVerificationStepPhone
    const codeSentHint =
        step === "email"
            ? t.auth.emailVerificationCodeSent.replace("{email}", normalizedEmail)
            : t.auth.phoneVerificationCodeSent.replace("{phone}", normalizedPhone)

    return (
        <div className="space-y-4 rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 p-4">
            <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{stepTitle}</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{codeSentHint}</p>
            </div>

            <div>
                <label className="block text-sm mb-1">{t.auth.mfaCodeLabel}</label>
                <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={code}
                    onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="w-full h-11 rounded-2xl border px-3 bg-white/90 dark:bg-white/5 border-black/10 dark:border-white/10 outline-none tracking-widest text-center text-lg"
                    placeholder={t.auth.mfaCodePlaceholder}
                />
            </div>

            {error && <div className="text-sm text-rose-600">{error}</div>}

            <div className="flex flex-wrap items-center gap-3">
                <button
                    type="button"
                    disabled={pending || code.length !== 6}
                    onClick={() => void verifyCode()}
                    className="btn-primary px-4 h-10 rounded-xl disabled:opacity-60 flex items-center gap-2"
                >
                    {pending && <Loader2 size={16} className="animate-spin" />}
                    {pending ? t.auth.phoneVerificationVerifying : t.auth.mfaVerify}
                </button>
                <button
                    type="button"
                    disabled={pending || resendSecondsLeft > 0}
                    onClick={resend}
                    className="text-sm underline opacity-80 hover:opacity-100 disabled:opacity-40"
                >
                    {resendSecondsLeft > 0
                        ? t.auth.phoneVerificationResendInlineWait.replace(
                              "{seconds}",
                              String(resendSecondsLeft)
                          )
                        : t.auth.phoneVerificationResendInline}
                </button>
            </div>
        </div>
    )
}
