"use client"

import { useEffect, useState } from "react"
import clsx from "clsx"
import { APP_NOTIFICATION_EVENT, type AppNotification, type NotificationType } from "@/lib/ui/notifications"

const AUTO_DISMISS_MS = 5000

function toneClass(type: NotificationType): string {
    switch (type) {
        case "error":
            return "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200"
        case "warning":
            return "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-100"
        default:
            return "border-black/10 bg-white/95 text-zinc-900 dark:border-white/10 dark:bg-zinc-900/95 dark:text-zinc-100"
    }
}

export function NotificationHost() {
    const [notification, setNotification] = useState<AppNotification | null>(null)

    useEffect(() => {
        const onNotify = (event: Event) => {
            const detail = (event as CustomEvent<AppNotification>).detail
            if (!detail?.message) return
            setNotification(detail)
        }
        window.addEventListener(APP_NOTIFICATION_EVENT, onNotify)
        return () => window.removeEventListener(APP_NOTIFICATION_EVENT, onNotify)
    }, [])

    useEffect(() => {
        if (!notification) return
        const timer = window.setTimeout(() => setNotification(null), AUTO_DISMISS_MS)
        return () => window.clearTimeout(timer)
    }, [notification])

    if (!notification) return null

    return (
        <div
            role="status"
            aria-live="polite"
            className={clsx(
                "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[200] max-w-sm rounded-2xl border px-4 py-3 text-sm shadow-lg backdrop-blur",
                toneClass(notification.type)
            )}
        >
            {notification.title ? (
                <p className="mb-1 text-sm font-semibold tracking-tight">{notification.title}</p>
            ) : null}
            <p className="leading-relaxed">{notification.message}</p>
            {notification.bullets && notification.bullets.length > 0 ? (
                <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs opacity-90">
                    {notification.bullets.map(name => (
                        <li key={name}>{name}</li>
                    ))}
                </ul>
            ) : null}
        </div>
    )
}
