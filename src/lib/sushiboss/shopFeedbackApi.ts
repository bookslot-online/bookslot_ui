import { fetchJSON } from "@/lib/api"
import { getBearerToken } from "@/lib/auth/authSession"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
const CUSTOMER_BASE = `${API_BASE}/api/v1/shop/feedback`
const ADMIN_BASE = `${API_BASE}/api/v1/admin/shop/feedback`

export type ShopFeedbackCategory = "WEBSITE" | "STAFF" | "ORDER" | "OTHER"

export type ShopFeedbackStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "DISMISSED"

export type ShopCustomerFeedbackDTO = {
    id: string
    authorLogin: string
    authorName: string
    authorEmail?: string | null
    authorPhone?: string | null
    cityId: string
    branchId: string | null
    category: ShopFeedbackCategory
    subject: string | null
    message: string
    orderId: string | null
    screenshotUrls: string[]
    status: ShopFeedbackStatus
    staffNotes: string | null
    createdAt: string | null
    updatedAt: string | null
    resolvedAt: string | null
}

export type CreateShopCustomerFeedbackRequest = {
    category: ShopFeedbackCategory
    subject?: string
    message: string
    orderId?: string
    cityId?: string
    branchId?: string
    screenshots?: File[]
}

export type UpdateShopCustomerFeedbackRequest = {
    status: ShopFeedbackStatus
    staffNotes?: string
}

export type ShopFeedbackStatusFilter = ShopFeedbackStatus | "ALL"

export async function createCustomerFeedback(body: CreateShopCustomerFeedbackRequest): Promise<ShopCustomerFeedbackDTO> {
    const form = new FormData()
    form.append("category", body.category)
    if (body.subject) form.append("subject", body.subject)
    form.append("message", body.message)
    if (body.orderId) form.append("orderId", body.orderId)
    if (body.cityId) form.append("cityId", body.cityId)
    if (body.branchId) form.append("branchId", body.branchId)
    for (const file of body.screenshots ?? []) {
        form.append("screenshots", file)
    }
    return fetchJSON<ShopCustomerFeedbackDTO>(CUSTOMER_BASE, {
        method: "POST",
        body: form,
    }, true)
}

export async function listMyFeedback(): Promise<ShopCustomerFeedbackDTO[]> {
    return fetchJSON<ShopCustomerFeedbackDTO[]>(`${CUSTOMER_BASE}/me`, {}, true)
}

export async function listAdminFeedback(status?: ShopFeedbackStatusFilter): Promise<ShopCustomerFeedbackDTO[]> {
    const query = status && status !== "ALL" ? `?status=${encodeURIComponent(status)}` : ""
    return fetchJSON<ShopCustomerFeedbackDTO[]>(`${ADMIN_BASE}${query}`, {}, true)
}

export async function updateAdminFeedback(
    id: string,
    body: UpdateShopCustomerFeedbackRequest
): Promise<ShopCustomerFeedbackDTO> {
    return fetchJSON<ShopCustomerFeedbackDTO>(`${ADMIN_BASE}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(body),
    }, true)
}

export function absoluteFeedbackAssetUrl(path: string): string {
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path
    }
    const normalized = path.startsWith("/") ? path : `/${path}`
    return `${API_BASE.replace(/\/+$/, "")}${normalized}`
}

export async function fetchFeedbackScreenshotBlobUrl(relativeOrAbsoluteUrl: string): Promise<string> {
    const url = absoluteFeedbackAssetUrl(relativeOrAbsoluteUrl)
    const token = typeof window !== "undefined" ? getBearerToken() : null
    const headers: Record<string, string> = {}
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }
    const res = await fetch(url, {
        headers,
        credentials: "include",
        cache: "no-store",
    })
    if (!res.ok) {
        throw new Error(`Failed to load screenshot (${res.status})`)
    }
    const blob = await res.blob()
    return URL.createObjectURL(blob)
}
