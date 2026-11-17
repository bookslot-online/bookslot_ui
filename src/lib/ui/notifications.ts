export type NotificationType = "error" | "warning" | "info"

export type AppNotification = {
    message: string
    type: NotificationType
    title?: string
    bullets?: string[]
}

export const APP_NOTIFICATION_EVENT = "app:notification"

export function showNotification(
    message: string,
    type: NotificationType = "info",
    extra?: Pick<AppNotification, "title" | "bullets">
) {
    if (typeof window === "undefined") return
    window.dispatchEvent(
        new CustomEvent<AppNotification>(APP_NOTIFICATION_EVENT, {
            detail: { message, type, ...(extra ?? {}) },
        })
    )
}
