"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Mail, Loader2, CheckCircle2 } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { fetchJSON } from "@/lib/api"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

export default function ForgotPage() {
    const t = useTranslation()
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [touched, setTouched] = useState(false)
    const [pending, setPending] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const emailRef = useRef<HTMLInputElement | null>(null)
    useEffect(() => { setTimeout(() => emailRef.current?.focus(), 0) }, [])


    const emailError = useMemo(() => {
        if (!touched) return ""
        if (!email) return t.auth.enterEmail
        const re = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
        if (!re.test(email)) return t.auth.invalidEmail
        return ""
    }, [email, touched, t])

    const submit = async () => {
        setTouched(true)
        if (emailError || pending) return
        setPending(true)
        setError(null)
        try {
            await fetchJSON<{ accepted: boolean }>(`${API_BASE}/api/auth/password-reset/request`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim().toLowerCase() }),
            })
            setSuccess(true)
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : t.auth.passwordResetSendFailed
            setError(message)
        } finally {
            setPending(false)
        }
    }

    return (
        // Фіксуємо контейнер у в’юпорті, щоб уникнути збільшення висоти документа
        <main className="min-h-screen flex items-center justify-center py-8 px-4">
            <div className="w-full max-w-md">
                <button
                    onClick={() => router.push("/auth/login")}
                    className="mb-3 inline-flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 hover:opacity-80 transition"
                >
                    <ArrowLeft size={16} /> {t.auth.backToLoginPage}
                </button>

                <div className="glass p-6 rounded-2xl">
                    <div className="mb-5 text-center">
                        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{t.auth.forgotPasswordTitle}</h1>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.auth.forgotPasswordDescription}</p>
                    </div>

                    {!success ? (
                        <div className="space-y-4">
                            <div>
                                <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.auth.emailOrLogin}</label>
                                <div className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    emailError ? "border-rose-500/40 ring-2 ring-rose-500/20" : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}>
                                    <Mail size={16} className="opacity-70" />
                                    <input
                                        ref={emailRef}
                                        type="email"
                                        autoComplete="email"
                                        className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                        placeholder={t.auth.enterEmailOrLogin}
                                        value={email}
                                        onChange={(e)=>setEmail(e.target.value)}
                                        onBlur={()=>setTouched(true)}
                                    />
                                </div>
                                {emailError && <div className="mt-1 text-xs text-rose-500">{emailError}</div>}
                            </div>

                            {error ? (
                                <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                                    {error}
                                </div>
                            ) : null}

                            <button
                                onClick={submit}
                                disabled={pending}
                                className="btn-primary w-full h-11 rounded-2xl disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {pending ? (<><Loader2 size={16} className="animate-spin" /> {t.auth.sending}</>) : t.auth.sendResetLink}
                            </button>
                        </div>
                    ) : (
                        <div className="text-center">
                            <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-2" />
                            <div className="text-zinc-900 dark:text-zinc-100 font-medium">{t.auth.emailSent}</div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                                {t.auth.checkEmail}
                            </p>
                            <div className="mt-4 space-y-2">
                                <button onClick={()=>router.push("/auth/login")} className="btn-primary w-full h-11 rounded-2xl">{t.auth.backToLogin}</button>
                                <button onClick={() => { setSuccess(false); setError(null) }} className="w-full h-11 rounded-2xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition">{t.auth.useDifferentEmail}</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}