import { clearAllAuthSessions, getBearerToken, getFullAuthToken } from "@/lib/auth/authSession"

/**
 * Decode JWT token to extract claims
 */
function decodeJwt(token?: string | null): { deviceId?: string; sub?: string; [key: string]: unknown } | null {
    if (!token) return null
    try {
        const parts = token.split(".")
        if (parts.length !== 3) return null
        const payload = parts[1]
        const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        return JSON.parse(decoded)
    } catch {
        return null
    }
}

/**
 * Returns the current user's login (username) from the JWT stored in localStorage.
 * Used for chat DTOs; the backend still overrides with the authenticated user for security.
 */
export function getCurrentUserLogin(): string | null {
    if (typeof window === "undefined") return null
    const token = getFullAuthToken()
    const payload = decodeJwt(token)
    const sub = payload?.sub
    return typeof sub === "string" && sub.length > 0 ? sub : null
}

/**
 * Handle 401 unauthorized errors by clearing auth and redirecting to login
 * Also deletes the session from backend before redirecting
 */
async function handleUnauthorized() {
    if (typeof window === "undefined") return
    
    // Get token and deviceId before clearing
    const token = getBearerToken()
    const decoded = decodeJwt(token)
    const deviceId = decoded?.deviceId as string | undefined
    const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
    
    // Delete session from database if deviceId is available
    if (token && deviceId) {
        try {
            // Use fetch directly to avoid recursion (since fetchJSON calls handleUnauthorized)
            await fetch(`${API_BASE}/api/v1/users/sessions/${deviceId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                credentials: "include",
            })
        } catch (error) {
            // Log error but continue with logout even if API call fails
            console.error("Failed to delete session from database:", error)
        }
    }
    
    clearAllAuthSessions()
    
    // Dispatch auth changed event
    window.dispatchEvent(new CustomEvent("auth:changed"))
    
    // Redirect to login page
    window.location.replace("/auth/login")
}

/** Structured API error (4xx/5xx JSON body from GlobalExceptionHandler, etc.). */
export class ApiRequestError extends Error {
    readonly status: number
    readonly errorCode?: string
    readonly retryAfterSeconds?: number

    constructor(message: string, status: number, errorCode?: string, retryAfterSeconds?: number) {
        super(message)
        this.name = "ApiRequestError"
        this.status = status
        this.errorCode = errorCode
        this.retryAfterSeconds = retryAfterSeconds
    }
}

/**
 * Centralized fetchJSON function that handles 401 errors globally
 * @param url - The URL to fetch
 * @param init - Request init options
 * @param skipAuthRedirect - If true, don't redirect to login on 401 (for payment errors, etc.)
 */
export async function fetchJSON<T>(url: string, init?: RequestInit, skipAuthRedirect?: boolean): Promise<T> {
    const token = typeof window !== "undefined" ? getBearerToken() : null
    const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData
    let res: Response
    try {
        res = await fetch(url, {
            ...init,
            headers: {
                ...(isFormData ? {} : { "Content-Type": "application/json" }),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(init?.headers || {}),
            },
            credentials: "include",
        })
    } catch (err) {
        const isNetworkError =
            err instanceof TypeError ||
            (err instanceof Error && (err.message === "Failed to fetch" || err.message.includes("NetworkError")))
        if (isNetworkError) {
            throw new Error(
                "Network error: unable to reach the server. Check that the backend is running and the URL is correct."
            )
        }
        throw err
    }

    // Handle 401 unauthorized - redirect to login (unless skipAuthRedirect is true)
    if (res.status === 401 && !skipAuthRedirect) {
        // Don't await - let it run in background while we redirect
        handleUnauthorized().catch(err => console.error("Error in handleUnauthorized:", err))
        throw new Error("Unauthorized")
    }
    
    if (!res.ok) {
        let errorMessage: string
        let errorCode: string | undefined
        let retryAfterSeconds: number | undefined
        try {
            const errorData = (await res.json()) as Record<string, unknown>
            if (errorData && typeof errorData === "object") {
                if (typeof errorData.message === "string") {
                    errorMessage = errorData.message
                } else {
                    errorMessage = `HTTP ${res.status}`
                }
                if (typeof errorData.errorCode === "string") {
                    errorCode = errorData.errorCode
                }
                if (typeof errorData.retryAfterSeconds === "number" && Number.isFinite(errorData.retryAfterSeconds)) {
                    retryAfterSeconds = errorData.retryAfterSeconds
                }
            } else {
                errorMessage = `HTTP ${res.status}`
            }
        } catch {
            errorMessage = await res.text().catch(() => `HTTP ${res.status}`)
        }
        throw new ApiRequestError(errorMessage, res.status, errorCode, retryAfterSeconds)
    }
    
    if (res.status === 204) {
        return undefined as unknown as T
    }
    
    const ct = res.headers.get("content-type") || ""
    if (ct.includes("application/json")) {
        return res.json() as Promise<T>
    }
    
    const text = await res.text()
    try {
        return JSON.parse(text) as T
    } catch {
        // plain text (e.g., String id from Spring @RestController)
        return text as unknown as T
    }
}
