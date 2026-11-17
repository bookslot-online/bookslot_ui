"use client"

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import { ArrowLeft, Trash2, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { DeliveryAddressFormFields } from "@/components/sushiboss/DeliveryAddressFormFields"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import {
    deliveryAddressFingerprint,
    emptyDeliveryAddressForCity,
    formatDeliveryOneLine,
    hasGeoCoordinates,
    isDeliveryAddressSavable,
    normalizeDeliveryPayload,
    type AddressChoiceRow,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"

export function DeliveryAddressManagerModal({
    open,
    onClose,
    addresses,
    selected,
    title,
    manageLabel,
    editLabel,
    deleteLabel,
    deleteConfirmLabel,
    newAddressLabel,
    primaryCheckboxLabel,
    primaryBadgeLabel,
    requiredErrorLabel,
    searchRequiredErrorLabel,
    saveLabel,
    cancelLabel,
    labels,
    countryBias,
    mapsLanguage,
    shopCityId,
    onSelect,
    onCreate,
    onUpdate,
    onDelete,
}: {
    open: boolean
    onClose: () => void
    addresses: AddressChoiceRow[]
    selected: DeliveryAddressPayload
    title: string
    manageLabel: string
    editLabel: string
    deleteLabel: string
    deleteConfirmLabel: string
    newAddressLabel: string
    primaryCheckboxLabel: string
    primaryBadgeLabel: string
    requiredErrorLabel: string
    searchRequiredErrorLabel: string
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
    shopCityId: string
    onSelect: (value: DeliveryAddressPayload) => void
    onCreate: (value: DeliveryAddressPayload, primary: boolean) => Promise<void>
    onUpdate: (addressId: string, value: DeliveryAddressPayload, primary: boolean) => Promise<void>
    onDelete: (addressId: string) => Promise<void>
}) {
    const [mode, setMode] = useState<"list" | "create" | "edit">("list")
    const [draft, setDraft] = useState<DeliveryAddressPayload>(() => emptyDeliveryAddressForCity(shopCityId))
    const [editingChoiceId, setEditingChoiceId] = useState<string | null>(null)
    const [makePrimary, setMakePrimary] = useState(false)
    const [saving, setSaving] = useState(false)
    const [validationError, setValidationError] = useState<string | null>(null)

    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

    const selectedFp = useMemo(() => deliveryAddressFingerprint(selected), [selected])

    const editingRow = useMemo(
        () => (editingChoiceId ? addresses.find(a => a.choiceId === editingChoiceId) : undefined),
        [addresses, editingChoiceId]
    )

    const isFirstAddressCreate = mode === "create" && addresses.length === 0
    const isEditingPrimary = mode === "edit" && Boolean(editingRow?.primary)
    const primaryCheckboxDisabled = isFirstAddressCreate || isEditingPrimary
    const primaryChecked = primaryCheckboxDisabled || makePrimary

    useEffect(() => {
        if (!open) {
            setMode("list")
            setEditingChoiceId(null)
            setValidationError(null)
            setDeleteConfirmId(null)
        }
    }, [open])

    useEffect(() => {
        if (mode === "create") {
            setMakePrimary(addresses.length === 0)
            setEditingChoiceId(null)
        }
    }, [mode, addresses.length])

    const closeModal = () => {
        if (saving || deletingId) return
        setMode("list")
        setEditingChoiceId(null)
        onClose()
    }

    const confirmDelete = async () => {
        if (!deleteConfirmId) return
        const addressId = deleteConfirmId
        setDeletingId(addressId)
        setValidationError(null)
        try {
            await onDelete(addressId)
            setDeleteConfirmId(null)
            if (editingChoiceId === addressId) {
                setEditingChoiceId(null)
                setMode("list")
            }
        } catch (e: unknown) {
            setValidationError(e instanceof Error ? e.message : deleteLabel)
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <>
        <Dialog open={open} onClose={closeModal} className="relative z-[150]">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <DialogPanel className="flex max-h-[min(92dvh,640px)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-black/10 bg-zinc-100 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]">
                    <div className="flex shrink-0 items-center justify-between border-b border-black/10 px-4 py-3 dark:border-sushiboss-ash/15">
                        <div className="flex items-center gap-2">
                            {mode === "create" || mode === "edit" ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setValidationError(null)
                                        setMode("list")
                                    }}
                                    className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </button>
                            ) : null}
                            <DialogTitle className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                {mode === "create" ? newAddressLabel : mode === "edit" ? editLabel : manageLabel}
                            </DialogTitle>
                        </div>
                        <button
                            type="button"
                            onClick={closeModal}
                            className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust"
                            aria-label={cancelLabel}
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {mode === "list" ? (
                        <div className="flex min-h-0 flex-1 flex-col">
                            <p className="shrink-0 px-4 pt-4 pb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-sushiboss-ash/80">
                                {title}
                            </p>
                            <div className="min-h-0 flex-1 overflow-y-auto px-4 custom-scrollbar">
                                <div className="space-y-2 pb-2">
                                    {addresses.map(a => {
                                        const active = deliveryAddressFingerprint(a.payload) === selectedFp
                                        const persisted = !a.choiceId.startsWith("__")
                                        return (
                                            <div
                                                key={a.choiceId}
                                                className={
                                                    "flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition " +
                                                    (active
                                                        ? "border-sushiboss-chestnut/50 bg-sushiboss-brown/10 dark:border-sushiboss-chestnut/35 dark:bg-sushiboss-brown/15"
                                                        : "border-black/10 dark:border-sushiboss-ash/20")
                                                }
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        onSelect(a.payload)
                                                        closeModal()
                                                    }}
                                                    className="min-w-0 flex-1 text-left"
                                                >
                                                    <span className="block">{formatDeliveryOneLine(a.payload)}</span>
                                                    {a.primary ? (
                                                        <span className="mt-0.5 inline-block text-[11px] font-medium uppercase tracking-wide text-sushiboss-brown dark:text-red-200/90">
                                                            {primaryBadgeLabel}
                                                        </span>
                                                    ) : null}
                                                </button>
                                                <div className="flex shrink-0 items-center gap-1">
                                                    {persisted ? (
                                                        <>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setDraft(normalizeDeliveryPayload(a.payload))
                                                            setEditingChoiceId(a.choiceId)
                                                            setMakePrimary(Boolean(a.primary))
                                                            setValidationError(null)
                                                            setMode("edit")
                                                        }}
                                                        disabled={Boolean(deletingId)}
                                                        className="rounded-lg border border-black/15 px-2 py-1 text-xs font-medium text-zinc-800 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust"
                                                    >
                                                        {editLabel}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteConfirmId(a.choiceId)}
                                                        disabled={Boolean(deletingId)}
                                                        aria-label={deleteLabel}
                                                        className="grid h-8 w-8 place-items-center rounded-lg border border-rose-200/60 text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                        </>
                                                    ) : null}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                            <div className="shrink-0 border-t border-black/10 px-4 py-4 dark:border-sushiboss-ash/15">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDraft(emptyDeliveryAddressForCity(shopCityId))
                                        setMakePrimary(false)
                                        setValidationError(null)
                                        setMode("create")
                                    }}
                                    className="flex h-10 w-full items-center justify-center rounded-xl border border-dashed border-sushiboss-brown/45 text-sm font-medium text-sushiboss-brown transition hover:bg-sushiboss-brown/10 dark:border-red-300/35 dark:text-red-200/95 dark:hover:bg-sushiboss-brown/20"
                                >
                                    {newAddressLabel}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 custom-scrollbar">
                                <DeliveryAddressFormFields
                                    value={draft}
                                    onChange={setDraft}
                                    labels={labels}
                                    countryBias={countryBias}
                                    mapsLanguage={mapsLanguage}
                                />
                                <label
                                    className={
                                        "mt-4 flex items-start gap-3 rounded-xl border border-black/10 p-3 dark:border-sushiboss-ash/20 " +
                                        (primaryCheckboxDisabled ? "opacity-80" : "cursor-pointer")
                                    }
                                >
                                    <input
                                        type="checkbox"
                                        checked={primaryChecked}
                                        disabled={primaryCheckboxDisabled}
                                        onChange={e => setMakePrimary(e.target.checked)}
                                        className="mt-0.5 shrink-0 cursor-pointer"
                                    />
                                    <span className="text-sm text-zinc-800 dark:text-sushiboss-dust">
                                        {primaryCheckboxLabel}
                                    </span>
                                </label>
                                {validationError ? (
                                    <p className="mt-2 text-sm text-rose-600">{validationError}</p>
                                ) : null}
                            </div>
                            <div className="flex shrink-0 flex-col gap-2 border-t border-black/10 p-4 dark:border-sushiboss-ash/15">
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        className="btn-primary flex-1 min-w-[7rem] rounded-2xl py-2.5 disabled:opacity-60"
                                        disabled={saving || Boolean(deletingId)}
                                        onClick={async () => {
                                        const next = normalizeDeliveryPayload(draft)
                                        if (!isDeliveryAddressSavable(next)) {
                                            setValidationError(requiredErrorLabel)
                                            return
                                        }
                                        if (mode === "create" && !hasGeoCoordinates(next)) {
                                            setValidationError(searchRequiredErrorLabel)
                                            return
                                        }
                                        const primary = primaryCheckboxDisabled ? true : makePrimary
                                        setSaving(true)
                                        try {
                                            if (mode === "edit" && editingChoiceId) {
                                                await onUpdate(editingChoiceId, next, primary)
                                            } else {
                                                await onCreate(next, primary)
                                            }
                                            closeModal()
                                        } finally {
                                            setSaving(false)
                                        }
                                    }}
                                >
                                    {saveLabel}
                                </button>
                                <button
                                    type="button"
                                    className="rounded-2xl border border-black/15 px-4 py-2.5 text-sm font-medium text-zinc-800 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust"
                                    onClick={() => {
                                        setValidationError(null)
                                        setMode("list")
                                    }}
                                    disabled={saving || Boolean(deletingId)}
                                >
                                    {cancelLabel}
                                </button>
                                </div>
                                {mode === "edit" && editingChoiceId ? (
                                    <button
                                        type="button"
                                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200/60 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                        disabled={saving || Boolean(deletingId)}
                                        onClick={() => editingChoiceId && setDeleteConfirmId(editingChoiceId)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        {deleteLabel}
                                    </button>
                                ) : null}
                            </div>
                        </>
                    )}
                </DialogPanel>
            </div>
        </Dialog>

        <ConfirmDialog
            open={deleteConfirmId !== null}
            onClose={() => setDeleteConfirmId(null)}
            title={deleteLabel}
            message={deleteConfirmLabel}
            confirmLabel={deleteLabel}
            cancelLabel={cancelLabel}
            onConfirm={() => void confirmDelete()}
            variant="danger"
            disabled={Boolean(deletingId)}
            zIndexClass="z-[150]"
        />
        </>
    )
}
