"use client"

import { useMemo, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, ArrowLeft } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { fetchJSON } from "@/lib/api"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

function ResetPasswordPageContent() {
    const t = useTranslation()
    const router = useRouter()
    const sp = useSearchParams()
    const token = sp.get("token")

    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [show1, setShow1] = useState(false)
    const [show2, setShow2] = useState(false)
    const [touched, setTouched] = useState<Record<string, boolean>>({})
    const [pending, setPending] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)


    const score = useMemo(() => {
        let s = 0
        if (password.length >= 8) s++
        if (/[A-Z]/.test(password)) s++
        if (/[0-9]/.test(password)) s++
        if (/[^A-Za-z0-9]/.test(password)) s++
        return s
    }, [password])

    const passError = useMemo(() => {
        if (!touched.password) return ""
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

    const isValid = !passError && !confirmError && password && confirm && !!token

    const submit = async () => {
        setTouched({ password: true, confirm: true })
        if (!isValid || pending) return
        setPending(true)
        setError(null)
        try {
            await fetchJSON<{ accepted: boolean }>(`${API_BASE}/api/auth/password-reset/confirm`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password }),
            })
            setSuccess(true)
            setTimeout(() => router.push("/auth/login"), 900)
        } catch (e: unknown) {
            const message = e instanceof Error ? e.message : t.auth.passwordResetConfirmFailed
            setError(message)
        } finally {
            setPending(false)
        }
    }

    return (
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
                        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{t.auth.resetPasswordTitle}</h1>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.auth.resetPasswordDescription}</p>
                    </div>

                    {!token ? (
                        <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                            {t.auth.invalidToken}
                        </div>
                    ) : !success ? (
                        <div className="space-y-4">
                            {/* Пароль */}
                            <div>
                                <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.auth.newPassword}</label>
                                <div className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    passError ? "border-rose-500/40 ring-2 ring-rose-500/20" : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}>
                                    <Lock size={16} className="opacity-70" />
                                    <input
                                        type={show1 ? "text" : "password"}
                                        autoComplete="new-password"
                                        className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                        placeholder={t.auth.enterNewPassword}
                                        value={password}
                                        onChange={(e)=>setPassword(e.target.value)}
                                        onBlur={()=>setTouched(t=>({...t, password: true}))}
                                    />
                                    <button type="button" onClick={()=>setShow1(v=>!v)} className="w-8 h-8 rounded-lg grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition">
                                        {show1 ? <EyeOff size={16}/> : <Eye size={16}/>}
                                    </button>
                                </div>
                                <div className="mt-1 flex items-center justify-between">
                                    <div className="text-xs text-zinc-600 dark:text-zinc-400">{t.auth.passwordRequirements}</div>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: 4 }).map((_, i) => (
                                            <span key={i} className={clsx("h-1.5 w-8 rounded-full", i < score ? "bg-emerald-500/80" : "bg-zinc-400/40 dark:bg-zinc-600/40")} />
                                        ))}
                                    </div>
                                </div>
                                {passError && <div className="mt-1 text-xs text-rose-500">{passError}</div>}
                            </div>

                            {/* Підтвердження */}
                            <div>
                                <label className="block mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.auth.confirmPassword}</label>
                                <div className={clsx(
                                    "h-11 w-full rounded-2xl border px-3 flex items-center gap-2 transition",
                                    "bg-white/90 dark:bg-white/5 backdrop-blur",
                                    confirmError ? "border-rose-500/40 ring-2 ring-rose-500/20" : "border-black/10 dark:border-white/10 focus-within:ring-2 focus-within:ring-fuchsia-500/40"
                                )}>
                                    <Lock size={16} className="opacity-70" />
                                    <input
                                        type={show2 ? "text" : "password"}
                                        autoComplete="new-password"
                                        className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-400"
                                        placeholder={t.auth.repeatNewPassword}
                                        value={confirm}
                                        onChange={(e)=>setConfirm(e.target.value)}
                                        onBlur={()=>setTouched(t=>({...t, confirm: true}))}
                                    />
                                    <button type="button" onClick={()=>setShow2(v=>!v)} className="w-8 h-8 rounded-lg grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition">
                                        {show2 ? <EyeOff size={16}/> : <Eye size={16}/>}
                                    </button>
                                </div>
                                {confirmError && <div className="mt-1 text-xs text-rose-500">{confirmError}</div>}
                            </div>

                            {error ? (
                                <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                                    {error}
                                </div>
                            ) : null}

                            <button
                                onClick={submit}
                                disabled={!isValid || pending}
                                className="btn-primary w-full h-11 rounded-2xl disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {pending ? (<><Loader2 size={16} className="animate-spin" /> {t.auth.changing}</>) : t.auth.changePassword}
                            </button>
                        </div>
                    ) : (
                        <div className="text-center">
                            <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-2" />
                            <div className="text-zinc-900 dark:text-zinc-100 font-medium">{t.auth.passwordChanged}</div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                                {t.auth.passwordChangedDescription}
                            </p>
                            <button onClick={()=>router.push("/auth/login")} className="btn-primary w-full h-11 rounded-2xl mt-4">{t.auth.backToLogin}</button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}

export default function ResetPasswordPage() {
    const t = useTranslation()
    return (
        <Suspense fallback={
            <main className="min-h-screen flex items-center justify-center py-8 px-4">
                <div className="w-full max-w-md">
                    <div className="glass p-6 rounded-2xl text-center">
                        <div className="text-zinc-600 dark:text-zinc-400">{t.common.loading}</div>
                    </div>
                </div>
            </main>
        }>
            <ResetPasswordPageContent />
        </Suspense>
    )
}