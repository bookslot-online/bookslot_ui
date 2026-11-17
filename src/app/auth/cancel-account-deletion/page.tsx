"use client"

import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { fetchJSON } from "@/lib/api"
import { resolveAccountDeletionCancelError } from "@/lib/auth/resolveAccountDeletionCancelError"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

const AUTH_VIEWPORT_CLS =
    "min-h-[calc(100dvh-var(--app-header-height)-env(safe-area-inset-top,0px))] " +
    "flex items-center justify-center px-4 py-6 overflow-hidden"

function CancelAccountDeletionContent() {
    const t = useTranslation()
    const router = useRouter()
    const sp = useSearchParams()
    const token = sp.get("token")

    const [pending, setPending] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const attemptRef = useRef(false)

    const cancelDeletion = useCallback(async () => {
        if (!token || pending) return
        setPending(true)
        setError(null)
        try {
            await fetchJSON<{ cancelled: boolean }>(`${API_BASE}/api/auth/account-deletion/cancel`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token }),
            })
            setSuccess(true)
        } catch (e: unknown) {
            const raw = e instanceof Error ? e.message : null
            setError(resolveAccountDeletionCancelError(raw, t.auth, t.auth.cancelAccountDeletionFailed))
        } finally {
            setPending(false)
        }
    }, [pending, t.auth, token])

    useEffect(() => {
        if (!token || attemptRef.current) return
        attemptRef.current = true
        void cancelDeletion()
    }, [cancelDeletion, token])

    return (
        <main className={AUTH_VIEWPORT_CLS}>
            <div className="w-full max-w-md">
                <button
                    onClick={() => router.push("/auth/login")}
                    className="mb-3 inline-flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 hover:opacity-80 transition"
                >
                    <ArrowLeft size={16} /> {t.auth.backToLoginPage}
                </button>

                <div className="glass p-6 rounded-2xl">
                    {!success ? (
                        <div className="mb-5 text-center">
                            <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                                {t.auth.cancelAccountDeletionTitle}
                            </h1>
                            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                                {t.auth.cancelAccountDeletionDescription}
                            </p>
                        </div>
                    ) : null}

                    {!token ? (
                        <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                            {t.auth.invalidTokenDescription}
                        </div>
                    ) : success ? (
                        <div className="text-center">
                            <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-2" />
                            <div className="text-zinc-900 dark:text-zinc-100 font-medium">
                                {t.auth.cancelAccountDeletionSuccess}
                            </div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                                {t.auth.cancelAccountDeletionSuccessDescription}
                            </p>
                            <button
                                onClick={() => router.push("/auth/login")}
                                className="btn-primary w-full h-11 rounded-2xl mt-4"
                            >
                                {t.auth.backToLogin}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {error ? (
                                <div className="text-sm text-rose-600 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                                    {error}
                                </div>
                            ) : null}

                            <button
                                onClick={() => void cancelDeletion()}
                                disabled={pending}
                                className="btn-primary w-full h-11 rounded-2xl disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {pending ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" /> {t.auth.cancelAccountDeletionPending}
                                    </>
                                ) : (
                                    t.auth.cancelAccountDeletionAction
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}

export default function CancelAccountDeletionPage() {
    const t = useTranslation()
    return (
        <Suspense
            fallback={
                <main className={AUTH_VIEWPORT_CLS}>
                    <div className="w-full max-w-md">
                        <div className="glass p-6 rounded-2xl text-center">
                            <div className="text-zinc-600 dark:text-zinc-400">{t.common.loading}</div>
                        </div>
                    </div>
                </main>
            }
        >
            <CancelAccountDeletionContent />
        </Suspense>
    )
}
