"use client"

import { AddressSearchAutocomplete } from "@/components/sushiboss/AddressSearchAutocomplete"
import {
    hasSavedStructuredAddress,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"

export const DELIVERY_INPUT_CLS =
    "glass w-full h-11 px-3 outline-none border-none " +
    "text-zinc-900 dark:text-zinc-100 " +
    "placeholder:text-zinc-900/80 dark:placeholder:text-zinc-300 " +
    "bg-white/90 dark:bg-white/5 " +
    "shadow-md hover:shadow-lg transition-shadow"

/** Filled from Places or loaded from saved address — not typed manually. */
const STRUCTURED_FIELD_CLS =
    DELIVERY_INPUT_CLS +
    " cursor-not-allowed opacity-60 bg-zinc-200/80 dark:bg-white/[0.03] dark:opacity-70"

export function DeliveryAddressFormFields({
    value,
    onChange,
    labels,
    countryBias,
    mapsLanguage,
}: {
    value: DeliveryAddressPayload
    onChange: (next: DeliveryAddressPayload) => void
    labels: {
        search: string
        searchPlaceholder: string
        searchHint: string
        mapsError: string
        line1: string
        line2: string
        city: string
        postalCode: string
        country: string
        note: string
        structuredPending: string
    }
    countryBias: string
    mapsLanguage: string
}) {
    const patch = (partial: Partial<DeliveryAddressPayload>) => onChange({ ...value, ...partial })
    const showStructured = hasSavedStructuredAddress(value)

    return (
        <div className="space-y-4">
            <AddressSearchAutocomplete
                value={value}
                onPlaceSelected={onChange}
                label={labels.search}
                placeholder={labels.searchPlaceholder}
                hint={labels.searchHint}
                loadErrorLabel={labels.mapsError}
                countryBias={countryBias}
                mapsLanguage={mapsLanguage}
            />
            <div>
                <label className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">{labels.line1}</label>
                <input
                    className={STRUCTURED_FIELD_CLS}
                    value={showStructured ? value.line1 : ""}
                    placeholder={showStructured ? undefined : labels.structuredPending}
                    autoComplete="off"
                    readOnly
                    tabIndex={-1}
                    aria-disabled="true"
                />
            </div>
            <div>
                <label className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">{labels.line2}</label>
                <input
                    className={DELIVERY_INPUT_CLS}
                    value={value.line2}
                    onChange={e => patch({ line2: e.target.value })}
                    autoComplete="address-line2"
                />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">{labels.city}</label>
                    <input
                        className={STRUCTURED_FIELD_CLS}
                        value={showStructured ? value.city : ""}
                        placeholder={showStructured ? undefined : labels.structuredPending}
                        autoComplete="off"
                        readOnly
                        tabIndex={-1}
                        aria-disabled="true"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">{labels.postalCode}</label>
                    <input
                        className={STRUCTURED_FIELD_CLS}
                        value={showStructured ? value.postalCode : ""}
                        placeholder={showStructured ? undefined : labels.structuredPending}
                        autoComplete="off"
                        readOnly
                        tabIndex={-1}
                        aria-disabled="true"
                    />
                </div>
            </div>
            <div>
                <label className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">{labels.country}</label>
                <input
                    className={STRUCTURED_FIELD_CLS}
                    value={showStructured ? value.country : ""}
                    placeholder={showStructured ? undefined : labels.structuredPending}
                    autoComplete="off"
                    readOnly
                    tabIndex={-1}
                    aria-disabled="true"
                />
            </div>
            <div>
                <label className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">{labels.note}</label>
                <textarea
                    className={DELIVERY_INPUT_CLS + " min-h-[5rem] resize-y py-2.5 leading-snug"}
                    value={value.note}
                    onChange={e => patch({ note: e.target.value })}
                />
            </div>
        </div>
    )
}
