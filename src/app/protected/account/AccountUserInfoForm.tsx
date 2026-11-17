"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { ChevronDown, Check, Phone, Mail } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { setLocale, getLocale, normalizeLocale, type Locale } from "@/lib/i18n"
import { showNotification } from "@/lib/ui/notifications"
import { fetchJSON } from "@/lib/api"
import {
    assertUserLocaleUpdateAllowed,
    canApplyUserLocaleChange,
    cancelPendingUserLocalePersist,
    getPersistedUserLocale,
    persistUserLocale,
    recordUserLocaleRateLimitAttempt,
    syncPersistedLocaleFromUser,
} from "@/lib/userLocalePersistence"
import { PhoneVerificationDialog, type PhoneVerificationResult } from "@/components/PhoneVerificationDialog"
import { EmailVerificationDialog, type EmailVerificationResult } from "@/components/EmailVerificationDialog"
import { VerifiedContactField } from "@/components/VerifiedContactField"
import { userHasVerifiedPhone } from "@/lib/phone/userPhone"
import { restoreScrollPosition } from "@/lib/ui/useModalScrollLock"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

function localePersistMessages(t: ReturnType<typeof useTranslation>) {
    return {
        localeChangeRateLimitExceeded: t.common.localeChangeRateLimitExceeded,
        localeChangeRateLimitTryAgain: t.common.localeChangeRateLimitTryAgain,
        saveFailed: t.profile.saveFailed,
    }
}

function hasEmail(value: string | null | undefined): boolean {
    return typeof value === "string" && value.trim().length > 0
}

type LangId = Locale
const languageOptions: { id: LangId; label: string }[] = [
    { id: "uk", label: "Українська" },
    { id: "en", label: "English" },
    { id: "de", label: "Deutsch" },
    { id: "fr", label: "Français" },
    { id: "es", label: "Español" },
    { id: "pt-BR", label: "Português" },
    { id: "cs", label: "Čeština" },
    { id: "pl", label: "Polski" },
]

type SanitizedUser = {
    login: string
    email: string
    firstName: string
    lastName: string
    phone?: string | null
    active: boolean
    roles: string[]
    parameters?: Record<string, unknown>
}

const inputCls =
    "glass w-full h-11 px-3 outline-none border-none " +
    "text-zinc-900 dark:text-zinc-100 " +
    "placeholder:text-zinc-900/80 dark:placeholder:text-zinc-300 " +
    "bg-white/90 dark:bg-white/5 " +
    "shadow-md hover:shadow-lg transition-shadow"

function readAuthChangeReason(event: Event): string | undefined {
    return (event as CustomEvent<{ reason?: string }>).detail?.reason
}

/** Profile contact saves already update local state — reloading collapses the form on mobile. */
function shouldReloadProfileOnAuthChange(reason: string | undefined): boolean {
    if (!reason) return true
    return reason !== "phone-updated" && reason !== "email-updated" && reason !== "profile-updated"
}

export function AccountUserInfoForm({ className }: { className?: string }) {
    const t = useTranslation()
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [email, setEmail] = useState("")
    const [savedEmail, setSavedEmail] = useState("")
    const [phone, setPhone] = useState("")
    const [savedPhone, setSavedPhone] = useState("")
    const [lang, setLang] = useState<LangId>("uk")

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [contactSaving, setContactSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [ok, setOk] = useState<string | null>(null)
    const [showPhoneDialog, setShowPhoneDialog] = useState(false)
    const [showEmailDialog, setShowEmailDialog] = useState(false)
    const accountScrollYRef = useRef(0)

    const authToken = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null

    const captureAccountScroll = () => {
        accountScrollYRef.current = window.scrollY
    }

    const restoreAccountScroll = () => {
        restoreScrollPosition(accountScrollYRef.current)
    }

    const loadMe = useCallback(async (options?: { silent?: boolean }) => {
        if (!options?.silent) {
            setLoading(true)
        }
        setError(null)
        try {
            const u = await fetchJSON<SanitizedUser>(`${API_BASE}/api/v1/users/me`)
            const userEmail = u.email || ""
            const userPhone = u.phone || ""
            setEmail(userEmail)
            setSavedEmail(userEmail)
            setPhone(userPhone)
            setSavedPhone(userPhone)
            setFirstName(u.firstName || "")
            setLastName(u.lastName || "")

            const userLocale = (u as SanitizedUser & { locale?: string }).locale
            const normalizedUserLocale = normalizeLocale(userLocale)
            let localeToUse: LangId | null = null
            if (normalizedUserLocale) {
                localeToUse = normalizedUserLocale
                setLang(localeToUse)
            } else {
                const p = (u.parameters || {}) as Record<string, unknown>
                const normalizedParamLocale = normalizeLocale(p.language as string | null)
                if (normalizedParamLocale) {
                    localeToUse = normalizedParamLocale
                    setLang(localeToUse)
                }
            }

            if (localeToUse) {
                setLocale(localeToUse)
                localStorage.setItem("user_locale", localeToUse)
                syncPersistedLocaleFromUser(localeToUse)
            }
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.profile.failedToLoadUser
            setError(errorMessage)
        } finally {
            if (!options?.silent) {
                setLoading(false)
            }
        }
    }, [t])

    useEffect(() => {
        loadMe()
    }, [loadMe])

    useEffect(() => {
        const onAuthChanged = (event: Event) => {
            const reason = readAuthChangeReason(event)
            if (!shouldReloadProfileOnAuthChange(reason)) return
            void loadMe({ silent: true })
        }
        window.addEventListener("auth:changed", onAuthChanged)
        return () => window.removeEventListener("auth:changed", onAuthChanged)
    }, [loadMe])

    useEffect(() => {
        const onLocaleChanged = () => {
            const currentLocale = getLocale()
            if (currentLocale && languageOptions.some(opt => opt.id === currentLocale)) {
                setLang(currentLocale)
            }
        }
        window.addEventListener("locale:changed", onLocaleChanged)
        return () => window.removeEventListener("locale:changed", onLocaleChanged)
    }, [])

    const openPhoneDialog = () => {
        captureAccountScroll()
        setShowPhoneDialog(true)
    }

    const openEmailDialog = () => {
        captureAccountScroll()
        setShowEmailDialog(true)
    }

    const save = async () => {
        const localeMessages = localePersistMessages(t)
        const localeChanged = getPersistedUserLocale() !== lang
        if (localeChanged && !assertUserLocaleUpdateAllowed(localeMessages)) {
            return
        }

        setSaving(true)
        setError(null)
        setOk(null)
        try {
            cancelPendingUserLocalePersist()
            const deviceZoneId = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
            const payload: Record<string, unknown> = {
                firstName,
                lastName,
                locale: lang,
                zoneId: deviceZoneId,
                parameters: { language: lang },
            }
            await fetchJSON<SanitizedUser>(`${API_BASE}/api/v1/users/me`, {
                method: "PUT",
                body: JSON.stringify(payload),
            })

            if (localeChanged) {
                recordUserLocaleRateLimitAttempt()
                syncPersistedLocaleFromUser(lang)
            }

            setLocale(lang)
            localStorage.setItem("user_locale", lang)

            setOk(t.profile.saved)
            setTimeout(() => setOk(null), 1200)
            window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "profile-updated" } }))
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.profile.saveFailed
            setError(errorMessage)
        } finally {
            setSaving(false)
        }
    }

    const saveVerifiedPhone = async ({ phone: verifiedPhone, verificationToken }: PhoneVerificationResult) => {
        setContactSaving(true)
        setError(null)
        try {
            await fetchJSON<SanitizedUser>(`${API_BASE}/api/v1/users/me`, {
                method: "PUT",
                body: JSON.stringify({
                    phone: verifiedPhone,
                    phoneVerificationToken: verificationToken,
                }),
            })
            setPhone(verifiedPhone)
            setSavedPhone(verifiedPhone)
            setShowPhoneDialog(false)
            showNotification(t.profile.saved, "info")
            window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "phone-updated" } }))
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.profile.saveFailed
            showNotification(errorMessage, "error")
            throw e
        } finally {
            setContactSaving(false)
            restoreAccountScroll()
        }
    }

    const saveVerifiedEmail = async ({ email: verifiedEmail, verificationToken }: EmailVerificationResult) => {
        setContactSaving(true)
        setError(null)
        try {
            await fetchJSON<SanitizedUser>(`${API_BASE}/api/v1/users/me`, {
                method: "PUT",
                body: JSON.stringify({
                    email: verifiedEmail,
                    emailVerificationToken: verificationToken,
                }),
            })
            setEmail(verifiedEmail)
            setSavedEmail(verifiedEmail)
            setShowEmailDialog(false)
            showNotification(t.profile.saved, "info")
            window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "email-updated" } }))
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.profile.saveFailed
            showNotification(errorMessage, "error")
            throw e
        } finally {
            setContactSaving(false)
            restoreAccountScroll()
        }
    }

    const phonePurpose = userHasVerifiedPhone(savedPhone) ? "CHANGE_PHONE" : "OAUTH_ONBOARDING"

    return (
        <div
            className={clsx("relative glass no-glass-hover p-4 sm:p-6 shadow-none", className)}
            suppressHydrationWarning
        >
            <div className="glass p-6 rounded-2xl" suppressHydrationWarning>
                <h2
                    className="text-2xl sm:text-3xl font-bold mb-3 text-zinc-900 dark:text-zinc-100"
                    suppressHydrationWarning
                >
                    {t.profile.userInformation}
                </h2>

                {loading ? (
                    <div className="text-sm text-zinc-600 dark:text-zinc-300" suppressHydrationWarning>
                        {t.profile.loading}
                    </div>
                ) : (
                    <div className="max-w-xl space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block mb-1 text-sm text-zinc-700 dark:text-zinc-300">{t.profile.firstName}</label>
                            <input
                                className={inputCls}
                                value={firstName}
                                onChange={e => setFirstName(e.target.value)}
                                placeholder={t.profile.firstName}
                            />
                        </div>
                        <div>
                            <label
                                className="block mb-1 text-sm text-zinc-700 dark:text-zinc-300"
                                suppressHydrationWarning
                            >
                                {t.profile.lastName}
                            </label>
                            <input
                                className={inputCls}
                                value={lastName}
                                onChange={e => setLastName(e.target.value)}
                                placeholder={t.profile.lastName}
                            />
                        </div>
                    </div>

                    <VerifiedContactField
                        label={t.profile.emailAddress}
                        icon={Mail}
                        value={savedEmail}
                        addLabel={t.profile.addEmail}
                        changeLabel={t.profile.changeEmail}
                        onAdd={openEmailDialog}
                        onChange={openEmailDialog}
                        disabled={contactSaving}
                    />

                    <VerifiedContactField
                        label={t.profile.phoneNumber}
                        icon={Phone}
                        value={savedPhone}
                        addLabel={t.profile.addPhone}
                        changeLabel={t.profile.changePhone}
                        onAdd={openPhoneDialog}
                        onChange={openPhoneDialog}
                        disabled={contactSaving}
                    />

                    <div>
                        <label className="block mb-1 text-sm text-zinc-700 dark:text-zinc-300" suppressHydrationWarning>
                            {t.auth.language}
                        </label>
                        <LanguageSelect
                            options={languageOptions}
                            value={lang}
                            onChange={(nextLang) => {
                                const messages = localePersistMessages(t)
                                if (!canApplyUserLocaleChange(messages)) return
                                setLang(nextLang)
                                setLocale(nextLang)
                                persistUserLocale(nextLang, messages)
                            }}
                        />
                    </div>

                    <div className="pt-2 flex flex-col items-start gap-3">
                        <button
                            className="btn-primary disabled:opacity-60 w-fit min-w-[80px] sm:min-w-[120px] px-4 sm:px-6"
                            onClick={save}
                            disabled={saving || contactSaving}
                            title={t.common.save}
                        >
                            <span suppressHydrationWarning>{saving ? t.profile.saving : t.common.save}</span>
                        </button>
                        {ok && <span className="text-sm text-emerald-600">{ok}</span>}
                        {error && <span className="text-sm text-rose-600">{error}</span>}
                    </div>
                </div>
                )}
            </div>

            <PhoneVerificationDialog
                open={showPhoneDialog}
                purpose={phonePurpose}
                authToken={authToken}
                initialPhone=""
                currentPhone={phonePurpose === "CHANGE_PHONE" && savedPhone ? savedPhone : undefined}
                title={t.auth.phoneVerificationTitle}
                description={
                    phonePurpose === "CHANGE_PHONE"
                        ? t.auth.phoneChangeRequiresVerification
                        : t.auth.phoneVerificationAccountDescription
                }
                onVerified={saveVerifiedPhone}
                onClose={() => setShowPhoneDialog(false)}
                allowClose
            />

            <EmailVerificationDialog
                open={showEmailDialog}
                purpose="CHANGE_EMAIL"
                authToken={authToken}
                currentEmail={hasEmail(savedEmail) ? savedEmail : undefined}
                title={t.auth.emailVerificationTitle}
                description={t.auth.emailChangeRequiresVerification}
                onVerified={saveVerifiedEmail}
                onClose={() => setShowEmailDialog(false)}
                allowClose
            />
        </div>
    )
}

function LanguageSelect({
    options,
    value,
    onChange,
}: {
    options: { id: LangId; label: string }[]
    value: LangId
    onChange: (v: LangId) => void
}) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("mousedown", onDoc)
        document.addEventListener("keydown", onEsc)
        return () => {
            document.removeEventListener("mousedown", onDoc)
            document.removeEventListener("keydown", onEsc)
        }
    }, [])

    const sel = options.find(o => o.id === value) ?? options[0]

    return (
        <div className="relative w-full" ref={ref}>
            <button
                type="button"
                className="h-11 w-full rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 backdrop-blur px-3 text-left flex items-center justify-between hover:bg-white/95 dark:hover:bg-white/10 transition"
                onClick={() => setOpen(v => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className="font-medium mb-0.5 text-zinc-900 dark:text-zinc-100">{sel.label}</span>
                <ChevronDown size={16} className="opacity-70 shrink-0" />
            </button>

            {open && (
                <div
                    role="listbox"
                    className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur shadow-2xl"
                >
                    {options.map(o => {
                        const active = o.id === value
                        return (
                            <button
                                key={o.id}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                    onChange(o.id)
                                    setOpen(false)
                                }}
                                className={clsx(
                                    "relative w-full text-left transition rounded-xl flex items-center py-2 pr-3",
                                    active
                                        ? "pl-8 border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/10 backdrop-blur shadow-sm"
                                        : "pl-3 hover:bg-black/5 dark:hover:bg-white/10"
                                )}
                            >
                                {active && (
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center w-5 h-5 text-zinc-900 dark:text-zinc-100">
                                        <Check size={16} />
                                    </span>
                                )}
                                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{o.label}</div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
