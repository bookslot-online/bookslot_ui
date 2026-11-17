import { fetchJSON } from "@/lib/api"
import type { DeliveryAddressBookApi } from "@/lib/sushiboss/deliveryAddressApi"
import type { ShopOrderCancellationReasonType } from "@/lib/sushiboss/shopOrderCancellation"
import type { RestorableFulfillmentStatus } from "@/lib/sushiboss/shopOrderWorkflow"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

export type VenuePhoneOrderLine = {
    productId: string
    quantity: number
    selectedOptions?: { groupId?: string; optionProductId: string; quantity?: number }[]
}

export type CreateVenuePhoneOrderPayload = {
    customerPhone: string
    customerFirstName?: string
    customerLastName?: string
    partySize: number
    deliveryFeeCents: number
    paymentMethod: "CASH_ON_DELIVERY" | "TERMINAL_ON_DELIVERY"
    /** Required when paymentMethod is CASH_ON_DELIVERY. */
    cashTenderedCents?: number
    /**
     * Spoken language the cashier chose for this customer (uk, en, cs, …). Stored on
     * the order and applied to a newly created phone-only account so the SMS invite
     * and the account's interface language match the customer.
     */
    customerLocale?: string
    /** Optional promo code to validate and apply at checkout. */
    promoCode?: string
    deliveryAddress: {
        line1: string
        line2?: string
        city: string
        postalCode: string
        country: string
        note?: string
        latitude?: number | null
        longitude?: number | null
        placeId?: string | null
    }
    lines: VenuePhoneOrderLine[]
    fulfillmentChannel?: "DELIVERY" | "PICKUP"
    desiredReadyAt?: string
}

export type CreatedVenueOrder = {
    id: string
}

export type VenueCustomerAccountStatus = "NONE" | "PHONE_ONLY" | "COMPLETE"

export type VenueCustomerOrderBlockReason =
    | "PAYMENT_ISSUE"
    | "DELIVERED_UNPAID"
    | "UNPAID_DELIVERY_BAN"
    | "OUTSTANDING_COLLECT_ON_DELIVERY"

export type VenueCustomerLookupApi = {
    login: string | null
    phone: string
    firstName: string | null
    lastName: string | null
    /** Account's saved interface language (uk, en, cs, …) so the form can pre-select it. */
    locale: string | null
    addressBook: DeliveryAddressBookApi | null
    accountStatus: VenueCustomerAccountStatus
    orderEligible: boolean
    blockReason: VenueCustomerOrderBlockReason | null
    /** Days remaining in an active card-only ban; only set when blockReason is "UNPAID_DELIVERY_BAN". */
    banDaysLeft: number | null
}

export async function createVenuePhoneOrder(payload: CreateVenuePhoneOrderPayload): Promise<CreatedVenueOrder> {
    return fetchJSON<CreatedVenueOrder>(`${API_BASE}/api/v1/shop/venue/orders`, {
        method: "POST",
        body: JSON.stringify(payload),
    })
}

export type VenueOrderLineInput = {
    productId: string
    quantity: number
    selectedOptions?: { groupId?: string; optionProductId: string; quantity?: number }[]
}

/** Staff adds one or more lines (with add-on options) to an existing venue order. */
export async function addVenueOrderLines(orderId: string, lines: VenueOrderLineInput[]): Promise<void> {
    await fetchJSON(`${API_BASE}/api/v1/shop/venue/orders/${encodeURIComponent(orderId)}/lines`, {
        method: "POST",
        body: JSON.stringify({ lines }),
    })
}

/** Staff attaches one add-on option to an existing order line (NEW or PREPARING only). */
export async function addVenueOrderLineOption(
    orderId: string,
    productId: string,
    optionProductId: string,
    quantity = 1
): Promise<void> {
    await fetchJSON(
        `${API_BASE}/api/v1/shop/venue/orders/${encodeURIComponent(orderId)}/lines/${encodeURIComponent(productId)}/options`,
        {
            method: "POST",
            body: JSON.stringify({ optionProductId, quantity }),
        }
    )
}

export async function removeVenueOrderLine(orderId: string, lineIndex: number): Promise<void> {
    await fetchJSON(
        `${API_BASE}/api/v1/shop/venue/orders/${encodeURIComponent(orderId)}/lines/${lineIndex}`,
        { method: "DELETE" }
    )
}

/** Staff detaches one add-on option from an existing order line (NEW or PREPARING only). */
export async function removeVenueOrderLineOption(
    orderId: string,
    productId: string,
    optionProductId: string
): Promise<void> {
    await fetchJSON(
        `${API_BASE}/api/v1/shop/venue/orders/${encodeURIComponent(orderId)}/lines/${encodeURIComponent(productId)}/options/${encodeURIComponent(optionProductId)}`,
        {
            method: "DELETE",
        }
    )
}

/**
 * Staff look-up of a customer account by phone to pre-fill the phone-order form.
 * Always returns a result: when no account exists the status is "NONE" and
 * `orderEligible`/`blockReason` still reflect the blocklist so the operator
 * knows whether a new order is allowed.
 */
export async function lookupVenueCustomerByPhone(phone: string): Promise<VenueCustomerLookupApi> {
    return fetchJSON<VenueCustomerLookupApi>(
        `${API_BASE}/api/v1/shop/venue/customers:lookup?phone=${encodeURIComponent(phone)}`
    )
}

export async function cancelVenueOrder(
    orderId: string,
    reasonType: ShopOrderCancellationReasonType,
    description: string,
    customerAtFault = false
): Promise<void> {
    await fetchJSON(`${API_BASE}/api/v1/shop/venue/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
            fulfillmentStatus: "CANCELLED",
            cancellationReasonType: reasonType,
            cancellationReasonDescription: description,
            customerAtFault,
        }),
    })
}

export async function restoreCancelledVenueOrder(
    orderId: string,
    restoreToFulfillmentStatus: RestorableFulfillmentStatus
): Promise<void> {
    await fetchJSON(`${API_BASE}/api/v1/shop/venue/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ restoreCancelled: true, restoreToFulfillmentStatus }),
    })
}

export type UpdateVenueOrderFulfillmentPayload = {
    fulfillmentChannel: "DELIVERY" | "PICKUP"
    asap: boolean
    desiredReadyAt?: string
    deliveryFeeCents: number
    deliveryAddress: CreateVenuePhoneOrderPayload["deliveryAddress"]
}

export async function updateVenueOrderFulfillment(
    orderId: string,
    payload: UpdateVenueOrderFulfillmentPayload
): Promise<void> {
    await fetchJSON(`${API_BASE}/api/v1/shop/venue/orders/${encodeURIComponent(orderId)}/fulfillment`, {
        method: "PATCH",
        body: JSON.stringify(payload),
    })
}

export async function patchCourierOrder(
    orderId: string,
    payload: {
        fulfillmentStatus?: string
        markPaid?: boolean
        markSurchargeCollected?: boolean
        cashCreditReturned?: boolean
    }
): Promise<void> {
    await fetchJSON(`${API_BASE}/api/v1/shop/courier/orders/${encodeURIComponent(orderId)}/status`, {
        method: "PATCH",
        body: JSON.stringify(payload),
    })
}

