"use client"

import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale } from "@/lib/i18n"
import {
    completePhoneOrderInvite,
    validatePhoneOrderInvite,
    type PhoneOrderInviteValidateResponse,
} from "@/lib/auth/phoneOrderInviteApi"
import { setFullAuthSession } from "@/lib/auth/authSession"
import {
    EmailVerificationDialog,
    type EmailVerificationResult,
} from "@/components/EmailVerificationDialog"
import { checkEmailAvailability, isValidEmailAddress } from "@/lib/email/emailVerificationApi"

function CompleteAccountPageInner() {
    const t = useTranslation()
    const router = useRouter()
    const params = useSearchParams()
    const token = params.get("token") ?? ""

    const [validating, setValidating] = useState(true)
    const [invite, setInvite] = useState<PhoneOrderInviteValidateResponse | null>(null)
    const [loadError, setLoadError] = useState<string | null>(null)

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [showPass, setShowPass] = useState(false)
    const [showPass2, setShowPass2] = useState(false)
    const [touched, setTouched] = useState(false)
    const [touchedConfirm, setTouchedConfirm] = useState(false)
    const [verifyOpen, setVerifyOpen] = useState(false)
    const [verifyAutoSend, setVerifyAutoSend] = useState(true)
    const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null)
    const [checkingEmail, setCheckingEmail] = useState(false)
    const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null)
    const [verificationToken, setVerificationToken] = useState<string | null>(null)
    const [pending, setPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const passwordRef = useRef<HTMLInputElement | null>(null)

    useEffect(() => {
        if (!token) {
            setValidating(false)
            setLoadError(t.auth.completeAccountInvalidToken)
            return
        }
        let cancelled = false
        ;(async () => {
            try {
                const data = await validatePhoneOrderInvite(token)
                if (cancelled) return
                setInvite(data)
                if (data.accountStatus === "COMPLETE") {
                    setLoadError(t.auth.completeAccountAlreadyComplete)
                }
            } catch (e: unknown) {
                if (!cancelled) {
                    setLoadError(e instanceof Error ? e.message : t.auth.completeAccountInvalidToken)
                }
            } finally {
                if (!cancelled) setValidating(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [token, t.auth])

    // Lazy email availability check: as soon as the user types a valid email, debounce-check
    // whether it is already taken by another account and surface a binding error in-field.
    useEffect(() => {
        const em = email.trim()
        if (!em || !isValidEmailAddress(em)) {
            setEmailAvailable(null)
            setCheckingEmail(false)
            return
        }
        if (verifiedEmail && em === verifiedEmail) {
            setEmailAvailable(true)
            setCheckingEmail(false)
            return
        }
        const ac = new AbortController()
        const handler = setTimeout(async () => {
            setCheckingEmail(true)
            try {
                const available = await checkEmailAvailability(em)
                if (!ac.signal.aborted) setEmailAvailable(available)
            } catch {
                if (!ac.signal.aborted) setEmailAvailable(null)
            } finally {
                if (!ac.signal.aborted) setCheckingEmail(false)
            }
        }, 450)
        return () => {
            ac.abort()
            clearTimeout(handler)
        }
    }, [email, verifiedEmail])

    const emailError = useMemo(() => {
        if (!email) return touched ? t.auth.enterEmail : ""
        if (!isValidEmailAddress(email)) return t.auth.invalidEmail
        if (emailAvailable === false) return t.auth.emailTaken
        return ""
    }, [email, touched, emailAvailable, t])

    const passwordError = useMemo(() => {
        if (!touched) return ""
        if (!password) return t.auth.enterPassword
        if (password.length < 8) return t.auth.min8Chars
        if (!/[A-Z]/.test(password)) return t.auth.addUppercase
        if (!/[0-9]/.test(password)) return t.auth.addNumber
        if (!/[^A-Za-z0-9]/.test(password)) return t.auth.addSpecialChar
        return ""
    }, [password, touched, t])

    const confirmError = useMemo(() => {
        if (!touchedConfirm) return ""
        if (confirm !== password) return t.auth.passwordsDontMatch
        return ""
    }, [confirm, password, touchedConfirm, t])

    const canSubmit =
        invite != null &&
        invite.accountStatus !== "COMPLETE" &&
        verifiedEmail != null &&
        verificationToken != null &&
        password.length >= 8 &&
        !passwordError &&
        !confirmError &&
        !pending

    const onVerified = (result: EmailVerificationResult) => {
        setEmail(result.email)
        setVerifiedEmail(result.email)
        setVerificationToken(result.verificationToken)
        setVerifyOpen(false)
        setTimeout(() => passwordRef.current?.focus(), 0)
    }

    const submit = async () => {
        setTouched(true)
        if (!canSubmit || !verifiedEmail || !verificationToken) return
        setPending(true)
        setError(null)
        try {
            const locale = getLocale() ?? "uk"
            const res = await completePhoneOrderInvite({
                token,
                email: verifiedEmail,
                password,
                emailVerificationToken: verificationToken,
                locale,
            })
            setFullAuthSession(res.accessToken)
            setSuccess(true)
            setTimeout(() => router.push("/protected/account/orders"), 800)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : t.auth.completeAccountFailed)
        } finally {
            setPending(false)
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center px-4 py-8">
            <div className="w-full max-w-md">
                <button
                    onClick={() => router.push("/auth/login")}
                    className="mb-3 inline-flex items-center gap-2 text-sm text-zinc-700 transition hover:opacity-80 dark:text-zinc-300"
                >
                    <ArrowLeft size={16} /> {t.auth.backToLoginPage}
                </button>

                <div className="glass rounded-2xl p-6">
                    <div className="mb-5 text-center">
                        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                            {t.auth.completeAccountTitle}
                        </h1>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            {t.auth.completeAccountDescription}
                        </p>
                    </div>

                    {validating ? (
                        <div className="flex items-center justify-center py-8 text-zinc-500">
                            <Loader2 size={20} className="animate-spin" />
                        </div>
                    ) : loadError ? (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-400">
                                {loadError}
                            </div>
                            <button
                                onClick={() => router.push("/auth/login")}
                                className="btn-primary h-11 w-full rounded-2xl"
                            >
                                {t.auth.backToLogin}
                            </button>
                        </div>
                    ) : success ? (
                        <div className="text-center">
                            <p className="text-zinc-900 dark:text-zinc-100">{t.auth.completeAccountSuccess}</p>
                        </div>
                    ) : invite ? (
                        <div className="space-y-4">
                            {invite.firstName || invite.lastName ? (
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    {invite.firstName} {invite.lastName}
                                    {invite.phoneMasked ? ` · ${invite.phoneMasked}` : ""}
                                </p>
                            ) : invite.phoneMasked ? (
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">{invite.phoneMasked}</p>
                            ) : null}

                            <div>
                                <label className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                    {t.auth.completeAccountEmailLabel}
                                </label>
                                <div
                                    className={clsx(
                                        "flex h-11 w-full items-center gap-2 rounded-2xl border px-3 transition",
                                        "bg-white/90 backdrop-blur dark:bg-white/5",
                                        emailError
                                            ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                            : verifiedEmail
                                              ? "border-emerald-500/40 ring-2 ring-emerald-500/20"
                                              : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                    )}
                                >
                                    <Mail size={16} className="opacity-70" />
                                    <input
                                        type="email"
                                        autoComplete="email"
                                        className="flex-1 bg-transparent text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
                                        placeholder={t.common.emailAddress}
                                        value={email}
                                        onChange={e => {
                                            setEmail(e.target.value)
                                            setVerifiedEmail(null)
                                            setVerificationToken(null)
                                        }}
                                        onBlur={() => setTouched(true)}
                                        disabled={Boolean(verifiedEmail)}
                                    />
                                    {checkingEmail && !verifiedEmail && (
                                        <Loader2 size={16} className="animate-spin opacity-70" />
                                    )}
                                </div>
                                {emailError && <div className="mt-1 text-xs text-rose-500">{emailError}</div>}
                                {verifiedEmail && !emailError && (
                                    <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        {t.auth.completeAccountEmailConfirmed}
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    if (verifiedEmail) {
                                        // Allow changing the email even after confirmation: clear the
                                        // previous verification and re-open the dialog at the email step
                                        // so the customer can edit the address before sending a new code.
                                        setVerifiedEmail(null)
                                        setVerificationToken(null)
                                        setVerifyAutoSend(false)
                                    } else {
                                        setVerifyAutoSend(true)
                                    }
                                    setVerifyOpen(true)
                                }}
                                disabled={!email || Boolean(emailError) || checkingEmail}
                                className="btn-primary h-11 w-full rounded-2xl disabled:opacity-60"
                            >
                                {verifiedEmail ? t.auth.completeAccountChangeEmail : t.auth.completeAccountVerifyEmail}
                            </button>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                    {t.auth.completeAccountPasswordLabel}
                                </label>
                                <div
                                    className={clsx(
                                        "flex h-11 w-full items-center gap-2 rounded-2xl border px-3 transition",
                                        "bg-white/90 backdrop-blur dark:bg-white/5",
                                        passwordError
                                            ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                            : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                    )}
                                >
                                    <Lock size={16} className="opacity-70" />
                                    <input
                                        ref={passwordRef}
                                        type={showPass ? "text" : "password"}
                                        autoComplete="new-password"
                                        className="flex-1 bg-transparent text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
                                        placeholder={t.auth.createPassword}
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        onBlur={() => setTouched(true)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass(v => !v)}
                                        className="grid h-8 w-8 place-items-center rounded-lg transition hover:bg-black/5 dark:hover:bg-white/10"
                                    >
                                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {passwordError && <div className="mt-1 text-xs text-rose-500">{passwordError}</div>}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                    {t.auth.confirmPassword}
                                </label>
                                <div
                                    className={clsx(
                                        "flex h-11 w-full items-center gap-2 rounded-2xl border px-3 transition",
                                        "bg-white/90 backdrop-blur dark:bg-white/5",
                                        confirmError
                                            ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                            : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                    )}
                                >
                                    <Lock size={16} className="opacity-70" />
                                    <input
                                        type={showPass2 ? "text" : "password"}
                                        autoComplete="new-password"
                                        className="flex-1 bg-transparent text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
                                        placeholder={t.auth.repeatPassword}
                                        value={confirm}
                                        onChange={e => setConfirm(e.target.value)}
                                        onBlur={() => setTouchedConfirm(true)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass2(v => !v)}
                                        className="grid h-8 w-8 place-items-center rounded-lg transition hover:bg-black/5 dark:hover:bg-white/10"
                                    >
                                        {showPass2 ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {confirmError && <div className="mt-1 text-xs text-rose-500">{confirmError}</div>}
                            </div>

                            {error ? (
                                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-400">
                                    {error}
                                </div>
                            ) : null}

                            <button
                                type="button"
                                onClick={() => void submit()}
                                disabled={!canSubmit}
                                className="btn-primary h-11 w-full rounded-2xl disabled:opacity-60"
                            >
                                {pending ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 size={16} className="animate-spin" /> {t.auth.sending}
                                    </span>
                                ) : (
                                    t.auth.completeAccountSubmit
                                )}
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>

            <EmailVerificationDialog
                open={verifyOpen}
                purpose="COMPLETE_ACCOUNT"
                initialEmail={email}
                autoSend={verifyAutoSend}
                onVerified={onVerified}
                onClose={() => setVerifyOpen(false)}
                allowClose
            />
        </main>
    )
}

export default function CompleteAccountPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    <Loader2 size={20} className="animate-spin text-zinc-500" />
                </div>
            }
        >
            <CompleteAccountPageInner />
        </Suspense>
    )
}
