"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import clsx from "clsx"
import { Mail, Lock, Eye, EyeOff, Loader2, CheckCircle2, User2, IdCard, Phone } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale, type Locale } from "@/lib/i18n"
import {
    SequentialAccountVerification,
    type AccountVerificationResult,
} from "@/components/SequentialAccountVerification"
import {
    checkEmailAvailability,
    isValidEmailAddress,
} from "@/lib/email/emailVerificationApi"
import {
    checkPhoneAvailability,
    isValidPhoneNumber,
    normalizePhoneInput,
} from "@/lib/phone/phoneVerificationApi"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,32}$/

export default function RegisterPage() {
    const router = useRouter()
    const t = useTranslation()

    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [phone, setPhone] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")

    const [showPass, setShowPass] = useState(false)
    const [showPass2, setShowPass2] = useState(false)
    const [touched, setTouched] = useState<Record<string, boolean>>({})
    const [pending, setPending] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const [loginAvailable, setLoginAvailable] = useState<boolean | null>(null)
    const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null)
    const [phoneAvailable, setPhoneAvailable] = useState<boolean | null>(null)
    const [checkingLogin, setCheckingLogin] = useState(false)
    const [checkingEmail, setCheckingEmail] = useState(false)
    const [checkingPhone, setCheckingPhone] = useState(false)
    const [phase, setPhase] = useState<"form" | "verify">("form")

    const firstNameRef = useRef<HTMLInputElement | null>(null)
    useEffect(() => {
        setTimeout(() => firstNameRef.current?.focus(), 0)
    }, [])

    useEffect(() => {
        const ac = new AbortController()
        setLoginAvailable(null)
        const u = username.trim()
        if (!u || !USERNAME_PATTERN.test(u)) {
            setCheckingLogin(false)
            return () => {
                ac.abort()
            }
        }
        const handler = setTimeout(async () => {
            setCheckingLogin(true)
            try {
                const params = new URLSearchParams({ login: u })
                const res = await fetch(`${API_BASE}/api/auth/check-availability?` + params.toString(), {
                    method: "GET",
                    signal: ac.signal,
                    cache: "no-store",
                })
                if (res.ok && !ac.signal.aborted) {
                    const data = await res.json()
                    setLoginAvailable(typeof data.loginAvailable === "boolean" ? data.loginAvailable : null)
                }
            } catch (e) {
                if (e instanceof Error && e.name === "AbortError") return
                if (!ac.signal.aborted) setLoginAvailable(null)
            } finally {
                if (!ac.signal.aborted) setCheckingLogin(false)
            }
        }, 450)
        return () => {
            ac.abort()
            clearTimeout(handler)
        }
    }, [username])

    useEffect(() => {
        const ac = new AbortController()
        setEmailAvailable(null)
        const em = email.trim()
        if (!em || !isValidEmailAddress(em)) {
            setCheckingEmail(false)
            return () => {
                ac.abort()
            }
        }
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
    }, [email])

    useEffect(() => {
        const ac = new AbortController()
        setPhoneAvailable(null)
        const ph = phone.trim()
        if (!ph || !isValidPhoneNumber(ph)) {
            setCheckingPhone(false)
            return () => {
                ac.abort()
            }
        }
        const handler = setTimeout(async () => {
            setCheckingPhone(true)
            try {
                const available = await checkPhoneAvailability(ph)
                if (!ac.signal.aborted) setPhoneAvailable(available)
            } catch {
                if (!ac.signal.aborted) setPhoneAvailable(null)
            } finally {
                if (!ac.signal.aborted) setCheckingPhone(false)
            }
        }, 450)
        return () => {
            ac.abort()
            clearTimeout(handler)
        }
    }, [phone])

    const language = useMemo<Locale>(() => (getLocale() as Locale | null) || "uk", [])

    const firstNameError = useMemo(() => {
        if (!touched.firstName) return ""
        if (!firstName.trim()) return t.auth.enterFirstName
        return ""
    }, [firstName, touched.firstName, t])

    const lastNameError = useMemo(() => {
        if (!touched.lastName) return ""
        if (!lastName.trim()) return t.auth.enterLastName
        return ""
    }, [lastName, touched.lastName, t])

    const usernameError = useMemo(() => {
        if (!username) return touched.username ? t.auth.enterLogin : ""
        if (!USERNAME_PATTERN.test(username)) return t.auth.usernameValidation
        if (loginAvailable === false) return t.auth.loginTaken
        return ""
    }, [username, touched.username, loginAvailable, t])

    const emailError = useMemo(() => {
        if (!touched.email) return ""
        if (!email) return t.auth.enterEmail
        if (!isValidEmailAddress(email)) return t.auth.invalidEmail
        if (emailAvailable === false) return t.auth.emailTaken
        return ""
    }, [email, touched.email, emailAvailable, t])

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

    const phoneError = useMemo(() => {
        if (!touched.phone) return ""
        if (!phone.trim()) return t.auth.phoneRequired
        if (!isValidPhoneNumber(phone)) return t.auth.phoneInvalidFormat
        if (phoneAvailable === false) return t.auth.phoneVerificationPhoneTaken
        return ""
    }, [phone, touched.phone, phoneAvailable, t])

    const zoneId = useMemo(() => {
        try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Kyiv"
        } catch {
            return "Europe/Kyiv"
        }
    }, [])

    const isValid =
        !firstNameError &&
        !lastNameError &&
        !usernameError &&
        !emailError &&
        !passError &&
        !confirmError &&
        !phoneError &&
        firstName.trim() &&
        lastName.trim() &&
        username &&
        email &&
        phone.trim() &&
        password &&
        confirm

    function setAuthCookie(token: string, maxAgeSeconds = 36000) {
        const secure = typeof window !== "undefined" && location.protocol === "https:" ? "; Secure" : ""
        document.cookie = `at=${token}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`
    }

    const submit = () => {
        setTouched({
            firstName: true,
            lastName: true,
            username: true,
            email: true,
            phone: true,
            password: true,
            confirm: true,
        })
        setServerError(null)
        if (!isValid || pending) return
        setPhase("verify")
    }

    const completeRegistration = async ({
        phone: verifiedPhone,
        phoneVerificationToken,
        emailVerificationToken,
    }: AccountVerificationResult) => {
        try {
            setPending(true)
            const res = await fetch(`${API_BASE}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                    login: username.trim(),
                    email: email.trim(),
                    password,
                    phone: verifiedPhone,
                    phoneVerificationToken,
                    emailVerificationToken,
                    locale: language === "uk" ? "uk-UA" : undefined,
                    language,
                    zoneId,
                }),
            })
            if (!res.ok) {
                const data = await res.json().catch(() => null)
                const err = data?.error || (await res.text().catch(() => "Registration failed"))
                if (err === "LOGIN_TAKEN") throw new Error(t.auth.loginTaken)
                if (err === "EMAIL_TAKEN") throw new Error(t.auth.emailTaken)
                if (err === "PHONE_REQUIRED") throw new Error(t.auth.phoneRequired)
                throw new Error(err || t.auth.registrationError)
            }
            const data: { accessToken: string; user: unknown } = await res.json()
            localStorage.setItem("auth_token", data.accessToken)
            setAuthCookie(data.accessToken)
            window.dispatchEvent(new CustomEvent("auth:changed"))
            setSuccess(true)
            setTimeout(() => {
                router.push("/")
                router.refresh()
            }, 600)
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.auth.registrationError
            setServerError(errorMessage)
        } finally {
            setPending(false)
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center py-8 px-4">
            <div className="w-full max-w-md">
                <div className="glass p-6 rounded-2xl">
                    <div className="mb-5 text-center">
                        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{t.auth.register}</h1>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.auth.registerDescription}</p>
                    </div>

                    {phase === "verify" ? (
                        <SequentialAccountVerification
                            email={email.trim()}
                            phone={phone}
                            purpose="REGISTER"
                            onComplete={completeRegistration}
                        />
                    ) : (
                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {t.common.firstName}
                            </label>
                            <div
                                className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    firstNameError
                                        ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                        : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}
                            >
                                <IdCard size={16} className="opacity-70 shrink-0" />
                                <input
                                    ref={firstNameRef}
                                    maxLength={80}
                                    autoComplete="given-name"
                                    className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                    placeholder={t.auth.firstNamePlaceholder}
                                    value={firstName}
                                    onChange={e => setFirstName(e.target.value)}
                                    onBlur={() => setTouched(x => ({ ...x, firstName: true }))}
                                />
                            </div>
                            {firstNameError && <div className="mt-1 text-xs text-rose-500">{firstNameError}</div>}
                        </div>

                        <div>
                            <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {t.common.lastName}
                            </label>
                            <div
                                className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    lastNameError
                                        ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                        : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}
                            >
                                <IdCard size={16} className="opacity-70 shrink-0" />
                                <input
                                    maxLength={80}
                                    autoComplete="family-name"
                                    className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                    placeholder={t.auth.lastNamePlaceholder}
                                    value={lastName}
                                    onChange={e => setLastName(e.target.value)}
                                    onBlur={() => setTouched(x => ({ ...x, lastName: true }))}
                                />
                            </div>
                            {lastNameError && <div className="mt-1 text-xs text-rose-500">{lastNameError}</div>}
                        </div>

                        <div>
                            <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {t.auth.loginField}
                            </label>
                            <div
                                className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    usernameError
                                        ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                        : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}
                            >
                                <User2 size={16} className="opacity-70" />
                                <input
                                    className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                    placeholder={t.auth.loginFieldPlaceholder}
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    onBlur={() => setTouched(x => ({ ...x, username: true }))}
                                />
                            </div>
                            <div className="mt-1 text-xs">
                                {checkingLogin && <span className="text-zinc-500">{t.auth.checkingAvailability}</span>}
                                {usernameError && <span className="text-rose-500">{usernameError}</span>}
                                {!usernameError && loginAvailable && username && (
                                    <span className="text-emerald-600">{t.auth.available}</span>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {t.common.emailAddress || "Email"}
                            </label>
                            <div
                                className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    emailError
                                        ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                        : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}
                            >
                                <Mail size={16} className="opacity-70" />
                                <input
                                    type="email"
                                    autoComplete="email"
                                    className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                    placeholder={t.common.emailAddress}
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    onBlur={() => setTouched(x => ({ ...x, email: true }))}
                                />
                            </div>
                            <div className="mt-1 text-xs">
                                {checkingEmail && <span className="text-zinc-500">{t.auth.checkingAvailability}</span>}
                                {emailError && <span className="text-rose-500">{emailError}</span>}
                                {!emailError && emailAvailable && email && (
                                    <span className="text-emerald-600">{t.auth.available}</span>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {t.auth.phone}
                            </label>
                            <div
                                className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    phoneError
                                        ? "border-rose-500/40 ring-2 ring-rose-500/20"
                                        : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}
                            >
                                <Phone size={16} className="opacity-70" />
                                <input
                                    type="tel"
                                    autoComplete="tel"
                                    className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                    placeholder={t.auth.phonePlaceholder}
                                    value={phone}
                                    onChange={e => setPhone(normalizePhoneInput(e.target.value))}
                                    onBlur={() => setTouched(x => ({ ...x, phone: true }))}
                                />
                            </div>
                            {phoneError ? (
                                <div className="mt-1 text-xs text-rose-500">{phoneError}</div>
                            ) : (
                                <div className="mt-1 text-xs">
                                    {checkingPhone && (
                                        <span className="text-zinc-500">{t.auth.checkingAvailability}</span>
                                    )}
                                    {!phoneError && phoneAvailable && phone && (
                                        <span className="text-emerald-600">{t.auth.available}</span>
                                    )}
                                </div>
                            )}
                        </div>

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
                                    className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                    placeholder={t.auth.createPassword}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    onBlur={() => setTouched(x => ({ ...x, password: true }))}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(v => !v)}
                                    className="w-8 h-8 rounded-lg grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition"
                                >
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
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
                                    className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                    placeholder={t.auth.repeatPassword}
                                    value={confirm}
                                    onChange={e => setConfirm(e.target.value)}
                                    onBlur={() => setTouched(x => ({ ...x, confirm: true }))}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass2(v => !v)}
                                    className="w-8 h-8 rounded-lg grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition"
                                >
                                    {showPass2 ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {confirmError && <div className="mt-1 text-xs text-rose-500">{confirmError}</div>}
                        </div>

                        {serverError && (
                            <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                                {serverError}
                            </div>
                        )}

                        <button
                            onClick={submit}
                            disabled={!isValid || pending}
                            className="btn-primary w-full h-11 rounded-2xl disabled:opacity-60 flex items-center justify-center gap-2"
                        >
                            {pending ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    {t.auth.creating}
                                </>
                            ) : success ? (
                                <>
                                    <CheckCircle2 size={16} />
                                    {t.auth.done}
                                </>
                            ) : (
                                t.auth.register
                            )}
                        </button>

                        <button
                            onClick={() => router.push("/auth/login")}
                            className="w-full text-sm text-zinc-700 dark:text-zinc-300 hover:opacity-80 mt-1"
                        >
                            {t.auth.hasAccount}
                        </button>
                    </div>
                    )}
                </div>
            </div>
        </main>
    )
}
