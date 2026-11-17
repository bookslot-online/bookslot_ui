"use client"

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import { X } from "lucide-react"
import { useEffect, useState } from "react"
import {
    type DeliveryAddressPayload,
    emptyDeliveryAddress,
    normalizeDeliveryPayload,
} from "@/lib/sushiboss/deliveryAddressApi"
import { DeliveryAddressFormFields } from "@/components/sushiboss/DeliveryAddressFormFields"

export function DeliveryAddressModal({
    open,
    onClose,
    initial,
    title,
    saveLabel,
    cancelLabel,
    labels,
    countryBias,
    mapsLanguage,
    onSave,
}: {
    open: boolean
    onClose: () => void
    initial: DeliveryAddressPayload
    title: string
    saveLabel: string
    cancelLabel: string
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
    onSave: (value: DeliveryAddressPayload) => void
}) {
    const [draft, setDraft] = useState<DeliveryAddressPayload>(emptyDeliveryAddress())

    useEffect(() => {
        if (open) {
            setDraft(normalizeDeliveryPayload(initial))
        }
    }, [open, initial])

    return (
        <Dialog open={open} onClose={onClose} className="relative z-[150]">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
            <div className="fixed inset-0 flex items-end justify-center p-0 sm:items-center sm:p-4">
                <DialogPanel className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-black/10 bg-zinc-100 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:rounded-3xl">
                    <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 dark:border-sushiboss-ash/15">
                        <DialogTitle className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust">
                            {title}
                        </DialogTitle>
                        <button
                            type="button"
                            onClick={onClose}
                            className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust"
                            aria-label={cancelLabel}
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
                        <DeliveryAddressFormFields
                            value={draft}
                            onChange={setDraft}
                            labels={labels}
                            countryBias={countryBias}
                            mapsLanguage={mapsLanguage}
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 border-t border-black/10 p-4 dark:border-sushiboss-ash/15">
                        <button
                            type="button"
                            className="btn-primary flex-1 min-w-[7rem] rounded-2xl py-2.5"
                            onClick={() => {
                                onSave(normalizeDeliveryPayload(draft))
                                onClose()
                            }}
                        >
                            {saveLabel}
                        </button>
                        <button
                            type="button"
                            className="rounded-2xl border border-black/15 px-4 py-2.5 text-sm font-medium text-zinc-800 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust"
                            onClick={onClose}
                        >
                            {cancelLabel}
                        </button>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    )
}
