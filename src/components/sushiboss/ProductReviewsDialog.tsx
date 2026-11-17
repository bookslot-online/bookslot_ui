"use client"

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import { X } from "lucide-react"
import clsx from "clsx"
import type { Locale } from "@/lib/i18n/types"
import type { ShopProductReviewApi } from "@/lib/sushiboss/shopApi"
import {
    filterAndSortProductReviews,
    formatProductReviewDate,
    type ProductReviewFilters,
    formatReviewRatingAria,
    productReviewLabels,
    toggleProductReviewFilter,
} from "@/lib/sushiboss/productReviews"
import { StarRatingPicker } from "@/components/sushiboss/StarRatingPicker"
import { VerifiedPurchaseBadge } from "@/components/sushiboss/VerifiedPurchaseBadge"

function ProductReviewCard({
    review,
    locale,
    labels,
    myLogin,
    isEditing,
    editAuthor,
    editText,
    editRating,
    onEditAuthorChange,
    onEditTextChange,
    onEditRatingChange,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onDelete,
}: {
    review: ShopProductReviewApi
    locale: Locale
    labels: ReturnType<typeof productReviewLabels>
    myLogin: string | null
    isEditing: boolean
    editAuthor: string
    editText: string
    editRating: number
    onEditAuthorChange: (value: string) => void
    onEditTextChange: (value: string) => void
    onEditRatingChange: (rating: number) => void
    onStartEdit: () => void
    onCancelEdit: () => void
    onSaveEdit: () => void
    onDelete: () => void
}) {
    const canManage = Boolean(myLogin && review.authorLogin === myLogin)

    return (
        <div className="rounded-lg border border-black/10 p-2.5 dark:border-sushiboss-ash/15">
            <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-xs font-medium text-zinc-900 dark:text-sushiboss-dust">
                        {review.authorName}
                    </span>
                    {review.verifiedPurchase ? (
                        <VerifiedPurchaseBadge tooltip={labels.verifiedTooltip} />
                    ) : null}
                </div>
                <span className="shrink-0 text-xs text-amber-500">{"★".repeat(review.rating)}</span>
            </div>
            {isEditing ? (
                <div className="mt-2 space-y-2">
                    <input
                        value={editAuthor}
                        onChange={e => onEditAuthorChange(e.target.value)}
                        placeholder={labels.author}
                        className="w-full rounded-lg border border-black/15 bg-white/90 px-2.5 py-2 text-xs outline-none dark:border-sushiboss-ash/25 dark:bg-[#0f1612]"
                    />
                    <textarea
                        value={editText}
                        onChange={e => onEditTextChange(e.target.value)}
                        rows={3}
                        className="w-full resize-none rounded-lg border border-black/15 bg-white/90 px-2.5 py-2 text-xs outline-none dark:border-sushiboss-ash/25 dark:bg-[#0f1612]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <StarRatingPicker
                            value={editRating}
                            onChange={onEditRatingChange}
                            groupAriaLabel={formatReviewRatingAria(labels.ratingGroupAria, editRating)}
                            starAriaLabel={value =>
                                formatReviewRatingAria(labels.ratingStarAria, value)
                            }
                        />
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={onSaveEdit}
                                className="rounded-lg border border-red-500/50 bg-red-500/15 px-2.5 py-1.5 text-xs font-semibold text-zinc-900 dark:text-sushiboss-dust"
                            >
                                {labels.save}
                            </button>
                            <button
                                type="button"
                                onClick={onCancelEdit}
                                className="rounded-lg border border-black/20 px-2.5 py-1.5 text-xs font-medium dark:border-sushiboss-ash/30"
                            >
                                {labels.cancel}
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-sushiboss-ash">{review.text}</p>
                    <div className="mt-2 flex items-end justify-between gap-2">
                        {canManage ? (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onStartEdit}
                                    className="text-[11px] font-medium text-sushiboss-brown dark:text-red-200"
                                >
                                    {labels.edit}
                                </button>
                                <button
                                    type="button"
                                    onClick={onDelete}
                                    className="text-[11px] font-medium text-rose-600 dark:text-rose-300"
                                >
                                    {labels.delete}
                                </button>
                            </div>
                        ) : (
                            <span />
                        )}
                        <time
                            dateTime={review.createdAt}
                            className="shrink-0 text-[10px] text-zinc-500 dark:text-sushiboss-ash/80"
                        >
                            {formatProductReviewDate(review.createdAt, locale)}
                        </time>
                    </div>
                </>
            )}
        </div>
    )
}

export function ProductReviewsDialog({
    open,
    onClose,
    reviews,
    locale,
    filters,
    onFiltersChange,
    myLogin,
    editingReviewId,
    editAuthor,
    editText,
    editRating,
    onEditAuthorChange,
    onEditTextChange,
    onEditRatingChange,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onDeleteReview,
}: {
    open: boolean
    onClose: () => void
    reviews: ShopProductReviewApi[]
    locale: Locale
    filters: ProductReviewFilters
    onFiltersChange: (filters: ProductReviewFilters) => void
    myLogin: string | null
    editingReviewId: string | null
    editAuthor: string
    editText: string
    editRating: number
    onEditAuthorChange: (value: string) => void
    onEditTextChange: (value: string) => void
    onEditRatingChange: (rating: number) => void
    onStartEdit: (review: ShopProductReviewApi) => void
    onCancelEdit: () => void
    onSaveEdit: (reviewId: string) => void
    onDeleteReview: (reviewId: string) => void
}) {
    const labels = productReviewLabels(locale)
    const visibleReviews = filterAndSortProductReviews(reviews, filters)
    const filterOptions: { id: keyof ProductReviewFilters; label: string }[] = [
        { id: "newest", label: labels.sortNewest },
        { id: "best", label: labels.sortBest },
        { id: "worst", label: labels.sortWorst },
        { id: "verifiedOnly", label: labels.filterVerified },
    ]

    return (
        <Dialog open={open} onClose={onClose} className="relative z-[150]">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
            <div className="fixed inset-0 flex items-end justify-center p-0 sm:items-center sm:p-4">
                <DialogPanel className="flex max-h-[min(88dvh,calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px)))] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-black/10 bg-zinc-100 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:rounded-3xl">
                    <div className="flex items-center justify-between gap-3 border-b border-black/10 px-4 py-3 dark:border-sushiboss-ash/15 sm:px-5">
                        <DialogTitle className="text-base font-semibold text-zinc-900 dark:text-sushiboss-dust">
                            {labels.dialogTitle} ({reviews.length})
                        </DialogTitle>
                        <button
                            type="button"
                            onClick={onClose}
                            className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust"
                            aria-label="Close"
                        >
                            <X size={16} />
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2 border-b border-black/10 px-4 py-3 dark:border-sushiboss-ash/15 sm:px-5">
                        {filterOptions.map(option => (
                            <button
                                key={option.id}
                                type="button"
                                onClick={() => onFiltersChange(toggleProductReviewFilter(filters, option.id))}
                                className={clsx(
                                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                                    filters[option.id]
                                        ? "border-red-500/60 bg-red-500/15 text-zinc-900 dark:text-sushiboss-dust"
                                        : "border-black/15 text-zinc-600 dark:border-sushiboss-ash/20 dark:text-sushiboss-ash"
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                    <div className="custom-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3 sm:px-5">
                        {reviews.length < 1 ? (
                            <p className="py-6 text-center text-sm text-zinc-500 dark:text-sushiboss-ash">
                                {labels.noReviews}
                            </p>
                        ) : visibleReviews.length < 1 ? (
                            <p className="py-6 text-center text-sm text-zinc-500 dark:text-sushiboss-ash">
                                {labels.noMatchingReviews}
                            </p>
                        ) : (
                            visibleReviews.map(review => (
                                <ProductReviewCard
                                    key={review.id}
                                    review={review}
                                    locale={locale}
                                    labels={labels}
                                    myLogin={myLogin}
                                    isEditing={editingReviewId === review.id}
                                    editAuthor={editAuthor}
                                    editText={editText}
                                    editRating={editRating}
                                    onEditAuthorChange={onEditAuthorChange}
                                    onEditTextChange={onEditTextChange}
                                    onEditRatingChange={onEditRatingChange}
                                    onStartEdit={() => onStartEdit(review)}
                                    onCancelEdit={onCancelEdit}
                                    onSaveEdit={() => onSaveEdit(review.id)}
                                    onDelete={() => onDeleteReview(review.id)}
                                />
                            ))
                        )}
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    )
}
