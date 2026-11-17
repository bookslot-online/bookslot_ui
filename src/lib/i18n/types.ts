/**
 * i18n Types
 * Type definitions for internationalization
 */

import type { ProductReviewTranslations } from "./translations/shopProductReviews"

export type { ProductReviewTranslations }

export type Locale = "uk" | "ru" | "en" | "de" | "fr" | "es" | "pt-BR" | "cs" | "pl"

/** Word forms for `Intl.PluralRules` (`few` is used by uk/ru/cs/pl). */
export type CountWordForms = {
    one: string
    few: string
    other: string
}

/** Storefront city ids — string in localStorage (`sushiboss_city`). ISO-style: CZ / UA. */
export const SHOP_CITY_IDS = [
    "cz_praha",
    "ua_avantgarda",
    "ua_bila_tserkva",
    "ua_vinnytsia",
    "ua_dnipro",
    "ua_zhytomyr",
    "ua_ivano_frankivsk",
    "ua_izmail",
    "ua_irpin",
    "ua_kyiv",
    "ua_kropyvnytskyi",
    "ua_lutsk",
    "ua_lviv",
    "ua_mykolaiv",
    "ua_odesa",
    "ua_ternopil",
    "ua_kharkiv",
    "ua_khmelnytskyi",
    "ua_chornomorsk",
] as const

export type ShopCityId = (typeof SHOP_CITY_IDS)[number]

export const DEFAULT_SHOP_CITY_ID: ShopCityId = "cz_praha"

/** Short keys and pre-ISO ids still seen in localStorage or bookmarks. */
const STORED_CITY_ALIASES: Record<string, ShopCityId> = {
    praha: "cz_praha",
    cz_praha: "cz_praha",
    /** English slug sometimes used in user.parameters / claims */
    cz_prague: "cz_praha",
    prague: "cz_praha",
    /** Pre-split Prague branch ids stored in older localStorage / Mongo documents. */
    cz_praha_holesovice: "cz_praha",
    cz_praha_vrsovice: "cz_praha",
    kyiv: "ua_kyiv",
    odesa: "ua_odesa",
    lviv: "ua_lviv",
    dnipro: "ua_dnipro",
    kharkiv: "ua_kharkiv",
}

export function isShopCityId(v: string): v is ShopCityId {
    return (SHOP_CITY_IDS as readonly string[]).includes(v)
}

/** Map legacy / short ids to canonical; returns null if the string is not a known storefront city. */
export function tryCanonicalShopCityId(raw: string | null | undefined): ShopCityId | null {
    if (raw == null) return null
    const t = raw.trim()
    if (!t) return null
    if (isShopCityId(t)) return t
    const fromAlias = STORED_CITY_ALIASES[t.toLowerCase()]
    if (fromAlias) return fromAlias
    if (t.startsWith("uk_")) {
        const migrated = `ua_${t.slice(3)}`
        if (isShopCityId(migrated)) return migrated
    }
    return null
}

/** Resolve legacy `praha` / `uk_*` and short slugs to canonical IDs (default storefront when empty). */
export function normalizeStoredShopCityId(raw: string | null): ShopCityId {
    if (raw == null || !raw.trim()) return DEFAULT_SHOP_CITY_ID
    return tryCanonicalShopCityId(raw) ?? DEFAULT_SHOP_CITY_ID
}

export const UKRAINE_SHOP_CITY_IDS = SHOP_CITY_IDS.filter(
    (id): id is Exclude<ShopCityId, "cz_praha"> => id !== "cz_praha"
)

export type ShopPickupPromoTranslations = {
    pageTitle: string
    pageSubtitle: string
    heroBadge: string
    channelPickupActive: string
    channelDeliveryActive: string
    pricePickupLabel: string
    priceDeliveryLabel: string
    footerLead: string
    cartPriceChangedTitle: string
    cartPriceChangedBody: string
    cartPriceChangedHint: string
    cartLinePickupDeal: string
}

export interface ShopCategoryTranslations {
    pickupPromo: string
    sets: string
    fishDogs: string
    rolls99: string
    rolls: string
    sushi: string
    burgers: string
    drinks: string
    extras: string
}


export type LocationHoursProfile = {
    schedule: string[]
    notes: string[]
}

export interface ShopTranslations {
    phoneDisplay: string
    location: string
    selectCity: string
    yourCity: string
    sectionUkraine: string
    sectionCzech: string
    addToCart: string
    heroTitle: string
    heroSubtitle: string
    setsSection: string
    cartAria: string
    cartTitle: string
    /** Mobile drawer heading for category list */
    menuCategoriesTitle: string
    /** aria-label for hamburger that opens category drawer */
    menuCategoriesAria: string
    /** Shown under cart title when the cart has items */
    cartReviewPrompt: string
    cartEmpty: string
    /** Short line under empty-cart title */
    cartEmptySubtitle: string
    cartSubtotal: string
    cartTotal: string
    cartCheckout: string
    /** Payment-type section header (above the payment method options). */
    cartPaymentType: string
    cartFulfillmentTitle: string
    cartFulfillmentDelivery: string
    cartFulfillmentDeliveryHint: string
    cartFulfillmentPickup: string
    cartFulfillmentPickupHint: string
    cartFulfillmentWhen: string
    cartFulfillmentAsap: string
    cartFulfillmentAsapHint: string
    cartFulfillmentScheduled: string
    cartFulfillmentScheduledHint: string
    cartFulfillmentDate: string
    cartFulfillmentTime: string
    cartFulfillmentToday: string
    cartFulfillmentTomorrow: string
    cartFulfillmentPickupAt: string
    cartFulfillmentNoSlots: string
    cartFulfillmentSlotRequired: string
    cartFulfillmentReasonTooSoon: string
    cartFulfillmentReasonTooFar: string
    cartFulfillmentReasonOutsideHours: string
    cartFulfillmentReasonNotAligned: string
    cartFulfillmentReasonAddressRequired: string
    cartPayCashPickup: string
    cartPayTerminalPickup: string
    /** Promo code input label */
    cartPromoLabel: string
    /** Promo code input placeholder */
    cartPromoPlaceholder: string
    /** Apply promo code button */
    cartPromoApply: string
    /** Promo applying state */
    cartPromoApplying: string
    /** Remove applied promo code */
    cartPromoRemove: string
    /** Discount line label in the order summary */
    cartPromoDiscount: string
    /** Free-delivery discount description */
    cartPromoFreeDelivery: string
    /** Generic invalid promo message */
    cartPromoInvalid: string
    /** Promo reason: code not found */
    cartPromoReasonNotFound: string
    /** Promo reason: code inactive */
    cartPromoReasonInactive: string
    /** Promo reason: code expired / not yet valid */
    cartPromoReasonExpired: string
    /** Promo reason: order subtotal below the required minimum */
    cartPromoReasonBelowMinSubtotal: string
    /** Promo reason: total usage cap reached */
    cartPromoReasonUsageCapReached: string
    /** Promo reason: this customer already used the code the maximum number of times */
    cartPromoReasonPerCustomerCapReached: string
    cartPromoReasonVenueNotApplicable: string
    /** Empty cart CTA — first visit to menu */
    cartBrowseMenu: string
    cartContinueShopping: string
    cartLoginToPay: string
    cartPayCard: string
    cartPayCash: string
    cartPayTerminal: string
    cartPayCashLockedTooltip: string
    cartPayCashBannedTooltip: string
    cartPayCashOutstandingTooltip: string
    cartPayCashTenderedLabel: string
    cartPayCashTenderedHint: string
    cartPayCashTenderedPlaceholder: string
    cartPayCashTenderedRequired: string
    cartPayCashTenderedTooLow: string
    cartPayCashChangePreview: string
    cartPlacingOrder: string
    cartOrderError: string
    /** Generic failure with locale-specific support phone */
    unexpectedErrorContact: string
    /** After successful Stripe return (`/shop/order-complete`) — card already paid */
    orderCompleteTitle: string
    orderCompleteSubtitle: string
    /** Cash / terminal on delivery — payment not received yet */
    orderCompleteSubtitleCollectOnDelivery: string
    orderCompleteSubtitleCollectOnPickup: string
    orderCompleteBackToShop: string
    orderCompleteMyOrders: string
    /** Label before truncated session id, e.g. "Reference" */
    orderCompleteRefLabel: string
    cartDeliveryTitle: string
    cartDeliverySubtitle: string
    cartSavedAddresses: string
    cartPrimaryAddressCheckbox: string
    cartPrimaryAddressBadge: string
    cartManageAddress: string
    cartEditAddress: string
    cartDeleteAddress: string
    cartDeleteAddressConfirm: string
    cartNewAddress: string
    cartDeliveryRequired: string
    cartDeliverySearchRequired: string
    cartDeliveryFee: string
    cartDueAtDelivery: string
    surchargeBadge: string
    itemDueAtDelivery: string
    /** Historical label when post-payment items are settled (no surcharge outstanding). */
    itemAddedAfterPayment: string
    /** Banner above items when a card surcharge is still due — {count} = added-after-payment lines. */
    itemsAddedAfterPaymentDue: string
    /** Card order: amount already paid online at checkout. */
    orderPaidOnline: string
    /** Amount courier must collect at the door (surcharge or full collect-on-delivery). */
    orderCollectAtDelivery: string
    /** Amount staff must collect at pickup (cash/terminal or card surcharge). */
    orderCollectAtPickup: string
    /** Cash on delivery: change to return when tendered bill exceeds updated total. */
    orderChangeDue: string
    /** Cash tendered bill is lower than the current order total after amendments. */
    cashTenderedInsufficientWarning: string
    /** Card surcharge was collected by courier at delivery. */
    surchargeCollected: string
    cartDeliveryTooltipFree: string
    cartDeliveryTooltipPaid: string
    cartDeliveryTooltipNoFree: string
    cartDeliveryTooltipJkFree: string
    cartDeliveryOutsideZone: string
    cartDeliverySelectAddressForFee: string
    deliveryZoneGreen: string
    deliveryZoneYellow: string
    deliveryZoneGray: string
    deliveryZoneA: string
    deliveryZoneB: string
    deliveryZoneC: string
    deliveryZoneD: string
    cartSuggestionsTitle: string
    ingredientsTitle: string
    setIncluded: {
        chopsticks: string
        sides: string
        rolls: string
        soy: string
        ginger: string
        wasabi: string
        giftPrefix: string
        pcs: CountWordForms
    }
    productReviews: ProductReviewTranslations
    optionGroups: {
        sushi_garnish_set: string
        roll_addons: string
        packaging: string
        other: string
    }
    addExtraShort: string
    extrasNotAvailable: string
    cartRemoveLine: string
    /** Subheading above product grids */
    showcasePopular: string
    /** Discount badge on product image; use `{percent}` placeholder */
    discountPercent: string
    /** “New product” badge on product image (top-right) */
    newProductBadge: string
    /** Label next to discounted current price */
    promoPriceLabel: string
    pickupPromo: ShopPickupPromoTranslations
    /** Quick-filter chip labels for sets/rolls catalog pages; `all` is the “show everything” chip. */
    quickFilters: ShopQuickFilterLabels
    catalogSearch: {
        placeholder: string
        ariaLabel: string
        noResults: string
    }
    catalogSort: {
        label: string
        featured: string
        priceAsc: string
        priceDesc: string
        ratingDesc: string
    }
    categories: ShopCategoryTranslations
    cities: Record<ShopCityId, string>
    /** Shared opening-hours copy for Prague branches (Holešovice + Vršovice). */
    locationHours: {
        pragueBranch: LocationHoursProfile
        ukraineBranch: LocationHoursProfile
    }
    /** Footer contact card labels */
    contactCallCenterLabel: string
    contactStoreLabel: string
    /** City picker — top-level region label */
    regionPrague: string
    findNearbyLabel: string
    findNearbyLoading: string
    findNearbyError: string
    findNearbyDenied: string
}

export type ShopQuickFilterId =
    | "all"
    | "sets_0_5_kg"
    | "sets_1_kg"
    | "sets_1_5_2_kg"
    | "sets_baked"
    | "rolls_philadelphia"
    | "rolls_california"
    | "rolls_baked"
    | "rolls_tempura"
    | "rolls_maki"
    | "rolls_futomaki"

export type ShopQuickFilterLabels = Record<ShopQuickFilterId, string>

export interface FooterLinkItem {
    label: string
    href: string
}

export interface FooterTranslations {
    tagline: string
    openingHoursLabel: string
    openingHoursValue: string
    legalHeading: string
    linkTerms: string
    linkPrivacy: string
    linkCookies: string
    infoColumnTitle: string
    menuColumnTitle: string
    infoLinks: FooterLinkItem[]
    menuLinks: FooterLinkItem[]
    serveHeading: string
    linkMenu: string
    linkSets: string
    contactHeading: string
    address: string
    contactStreet: string
    contactEmail: string
    promoLine: string
    copyright: string
    socialAria: string
}

/** Staff venue / point-of-sale order console (`/protected/venue`). */
export interface VenueTranslations {
    title: string
    flowDescription: string
    refresh: string
    refreshWithNew: string
    /** e.g. “Queues” / “Черги” — line built with profile order-status labels + counts. */
    queuesHeading: string
    /** Middle queue: PREPARING + READY_FOR_PICKUP bucket (short label). */
    queuesMiddleBucket: string
    tabAll: string
    tabNew: string
    tabInProgress: string
    tabOutForDelivery: string
    /** Done / delivered orders tab, after “out for delivery”. */
    tabDone: string
    dateFilterLabel: string
    dateFilter24Hours: string
    dateFilter7Days: string
    dateFilter30Days: string
    waitingWithDuration: string
    orderCreatedWithDate: string
    selectOrder: string
    orderHeading: string
    timeOpenWithDuration: string
    customerSection: string
    customerLanguageLabel: string
    paymentSection: string
    packingHint: string
    linePackedAria: string
    acceptForPreparation: string
    /** Checkbox label: staff confirms they called the customer before accepting the order. */
    confirmPhoneCallBeforeAccept: string
    /** Tooltip shown when the accept button is disabled because phone confirmation is missing. */
    acceptDisabledPhoneHint: string
    /** Quick call button next to the customer phone number. */
    quickCall: string
    addItemsTitle: string
    addItemsDescription: string
    addItemsSearchPlaceholder: string
    addItemsLoading: string
    addItemsShowAddons: string
    addItemsHideAddons: string
    addItemsAddToOrder: string
    addItemsOpenButton: string
    lineAddonsOpenButton: string
    lineAddonsTitle: string
    lineAddonsNone: string
    lineAddonsAlreadyAdded: string
    lineAddonsRemove: string
    lineAddonsAdd: string
    /** Remove a staff-added unpaid line from an existing order. */
    removeLineButton: string
    assignCourier: string
    selectCourierPlaceholder: string
    noCouriersForLocation: string
    noCourierMatches: string
    assignAndHandOff: string
    /** Checkbox: cashier gave courier change float from till (cash on delivery). */
    confirmCashChangeGivenToCourier: string
    /** Same as above when the change amount is known. */
    confirmCashChangeGivenToCourierWithAmount: string
    /** Tooltip when hand-off is blocked until cash-change confirmation. */
    handOffDisabledCashChangeHint: string
    cancelOrder: string
    cancelOrderDialogTitle: string
    cancelOrderDialogDescription: string
    cancelOrderReasonType: string
    cancelOrderReasonDescription: string
    cancelOrderReasonDescriptionPlaceholder: string
    cancelOrderReasonDescriptionRequired: string
    cancelOrderCustomerAtFault: string
    cancelOrderConfirm: string
    restoreCancellation: string
    restoreCancellationDialogTitle: string
    restoreCancellationDialogDescription: string
    restoreCancellationConfirm: string
    tabCancelled: string
    cancellationDetails: string
    cancellationCustomerAtFault: string
    cancellationExpandDescription: string
    cancellationCollapseDescription: string
    cancellationAt: string
    cancellationBy: string
    restoreToStatusLabel: string
    restoreCourierRequiredHint: string
    cancelReasonLabels: {
        CUSTOMER_REQUEST: string
        OUT_OF_STOCK: string
        ADDRESS_ISSUE: string
        PAYMENT_ISSUE: string
        DUPLICATE_ORDER: string
        OTHER: string
    }
    loadFailed: string
    updateFailed: string
    waitHoursMinutes: string
    waitMinutesSeconds: string
    createOrderButton: string
    createOrderDialogTitle: string
    createOrderDialogDescription: string
    createOrderCustomerSection: string
    createOrderPhone: string
    createOrderPhonePlaceholder: string
    createOrderLookupSearching: string
    createOrderLookupFound: string
    createOrderLookupNotFound: string
    createOrderCreateAccountToggle: string
    createOrderAccountStatusNone: string
    createOrderAccountStatusPhoneOnly: string
    createOrderAccountStatusComplete: string
    createOrderBlockedTitle: string
    createOrderBlockedPaymentIssue: string
    createOrderBlockedDeliveredUnpaid: string
    createOrderBlockedBan: string
    createOrderBlockedOutstanding: string
    createOrderFirstName: string
    createOrderLastName: string
    createOrderDeliverySection: string
    createOrderAddressLine1: string
    createOrderCity: string
    createOrderPostalCode: string
    createOrderNote: string
    createOrderItemsSection: string
    createOrderAddonsLabel: string
    createOrderAddonsHint: string
    createOrderSearchProduct: string
    createOrderSearchProductPlaceholder: string
    createOrderNoProducts: string
    createOrderDeliveryFee: string
    createOrderDeliveryFeeManualHint: string
    createOrderDeliveryFeeUseAuto: string
    createOrderSubtotal: string
    createOrderTotal: string
    createOrderPaymentHint: string
    createOrderPayCash: string
    createOrderPayCashPickup: string
    createOrderPayTerminal: string
    createOrderPayTerminalPickup: string
    createOrderPromoLabel: string
    createOrderPromoPlaceholder: string
    createOrderPromoApply: string
    createOrderPromoApplying: string
    createOrderPromoRemove: string
    createOrderPromoDiscount: string
    createOrderPromoFreeDelivery: string
    createOrderPromoInvalid: string
    createOrderPromoReasonNotFound: string
    createOrderPromoReasonInactive: string
    createOrderPromoReasonExpired: string
    createOrderPromoReasonBelowMinSubtotal: string
    createOrderPromoReasonUsageCapReached: string
    createOrderPromoReasonPerCustomerCapReached: string
    createOrderPromoReasonVenueNotApplicable: string
    promoCodesTitle: string
    promoCodesSubtitle: string
    promoCodesCreate: string
    promoCodesSearch: string
    promoCodesFilterAll: string
    promoCodesFilterActive: string
    promoCodesFilterInactive: string
    promoCodesFilterScheduled: string
    promoCodesFilterExpired: string
    promoCodesFilterExhausted: string
    promoCodesColCode: string
    promoCodesColCity: string
    promoCodesBranchLabel: string
    promoCodesAllBranches: string
    promoCodesColDiscount: string
    promoCodesColStatus: string
    promoCodesColUsage: string
    promoCodesColValidity: string
    promoCodesColMinSubtotal: string
    promoCodesDiscountFixed: string
    promoCodesDiscountPercent: string
    promoCodesDiscountFreeDelivery: string
    promoCodesStatusActive: string
    promoCodesStatusInactive: string
    promoCodesStatusScheduled: string
    promoCodesStatusExpired: string
    promoCodesStatusExhausted: string
    promoCodesUsageUnlimited: string
    promoCodesValidityAlways: string
    promoCodesCodeLabel: string
    promoCodesCodePlaceholder: string
    promoCodesCodeDuplicate: string
    promoCodesErrCodeRequired: string
    promoCodesErrDiscountValuePositive: string
    promoCodesErrDiscountValuePercentRange: string
    promoCodesDiscountTypeLabel: string
    promoCodesDiscountValueLabel: string
    promoCodesValidFrom: string
    promoCodesValidUntil: string
    promoCodesMaxTotalUses: string
    promoCodesMaxPerCustomer: string
    promoCodesMinSubtotal: string
    promoCodesActive: string
    promoCodesSave: string
    promoCodesDelete: string
    promoCodesDeleteConfirm: string
    promoCodesDeleteMessage: string
    promoCodesEmpty: string
    promoCodesLoading: string
    promoCodesError: string
    promoCodesCopy: string
    createOrderCashTenderedLabel: string
    createOrderCashTenderedHint: string
    createOrderCashTenderedRequired: string
    createOrderCashTenderedTooLow: string
    createOrderCashChangePreview: string
    /** Cashier float: amount to hand courier from till */
    cashChangeGiveCourier: string
    /** Courier view: change amount to return to the customer. */
    cashChangeDueCustomer: string
    cashTenderedLabel: string
    createOrderSubmit: string
    createOrderSubmitting: string
    createOrderSuccess: string
    createOrderFailed: string
    createOrderPhoneRequired: string
    createOrderAddressRequired: string
    createOrderItemsRequired: string
    createOrderRemoveLine: string
    createOrderPartySize: string
    createOrderPartySizeHint: string
    createOrderCustomerLanguageHint: string
    partySizeLabel: string
    deliveryAddressSection: string
    pickupLocationSection: string
    createOrderFulfillmentTitle: string
    createOrderFulfillmentDelivery: string
    createOrderFulfillmentDeliveryHint: string
    createOrderFulfillmentPickup: string
    createOrderFulfillmentPickupHint: string
    createOrderWhenTitle: string
    createOrderAsap: string
    createOrderAsapHint: string
    createOrderScheduled: string
    createOrderScheduledHint: string
    createOrderDate: string
    createOrderTime: string
    createOrderToday: string
    createOrderTomorrow: string
    createOrderNoSlots: string
    createOrderSlotRequired: string
    editFulfillmentButton: string
    editFulfillmentTitle: string
    editFulfillmentDescription: string
    editFulfillmentSave: string
    editFulfillmentSaving: string
    editFulfillmentNotEditable: string
    editFulfillmentImpactTitle: string
    editFulfillmentSameTotal: string
    editFulfillmentCollectMore: string
    editFulfillmentCollectCardSurcharge: string
    editFulfillmentRefundCard: string
    editFulfillmentRefundCash: string
    editFulfillmentNewTotal: string
    editFulfillmentPickupFeeZero: string
    markCollected: string
    confirmCashCollectedAtPickup: string
    confirmChangeReturnedAtPickup: string
    confirmChangeReturnedAtPickupWithAmount: string
    cashCreditDueLabel: string
    cashCreditDueHint: string
    cashCreditReturnedCheckbox: string
    cashCreditReturnedDone: string
    confirmCashCreditReturnedHint: string

    // --- Cashier shift ---
    shiftTitle: string
    shiftNotStartedHint: string
    shiftActionsBlockedHint: string
    shiftStartButton: string
    shiftEndButton: string
    shiftEndConfirm: string
    shiftEndConfirmPrompt: string
    shiftAddMember: string
    shiftAddMemberPlaceholder: string
    shiftReplaceMember: string
    shiftReplaceTitle: string
    shiftReplaceButton: string
    shiftRemoveMember: string
    shiftRemoveConfirm: string
    shiftRoleCourier: string
    shiftRoleVenue: string
    shiftRoleKitchen: string
    shiftStartedAt: string
    shiftStartedBy: string
    /** e.g. "Shift active: {couriers}, {venue}, {cooks} · since {time}" */
    shiftActiveSummary: string
    shiftActiveCourierWord: CountWordForms
    shiftActiveVenueWord: CountWordForms
    shiftActiveKitchenWord: CountWordForms
    shiftNoStaffSelected: string
    shiftAvailableStaffEmpty: string
    shiftCancel: string
    shiftLoading: string
    shiftError: string
}

export interface Translations {
    common: CommonTranslations
    nav: NavTranslations
    auth: AuthTranslations
    profile: ProfileTranslations
    home: HomeTranslations
    faq: FaqTranslations
    shop: ShopTranslations
    venue: VenueTranslations
    analytics: AnalyticsTranslations
    footer: FooterTranslations
}

export interface FaqItemTranslations {
    question: string
    answer: string
}

export interface FaqTranslations {
    badgeTitle: string
    backToHome: string
    title: string
    subtitle: string
    items: FaqItemTranslations[]
}

export interface CommonTranslations {
    appName: string
    guest: string
    user: string
    save: string
    cancel: string
    delete: string
    edit: string
    close: string
    send: string
    submit: string
    loading: string
    error: string
    success: string
    confirm: string
    back: string
    next: string
    skip: string
    finish: string
    copy: string
    copied: string
    closeEsc: string
    saveEnter: string
    deleteEnter: string
    startChatEnter: string
    sendEnter: string
    rateLimitExceeded: string
    rateLimitTryAgain: string
    localeChangeRateLimitExceeded: string
    localeChangeRateLimitTryAgain: string
    timeJustNow: string
    timeMinutesAgo: string
    timeHoursAgo: string
    timeDaysAgo: string
    firstName: string
    lastName: string
    emailAddress: string
    faqLink: string
    viewFullscreen: string
    requiredFields: string
}

/** Reserved for future main navigation labels (shop uses CategoryRail). */
export type NavTranslations = Record<string, never>

export interface AuthTranslations {
    login: string
    register: string
    registerDescription: string
    logout: string
    loginField: string
    loginFieldPlaceholder: string
    emailOrLogin: string
    emailOrLoginPlaceholder: string
    password: string
    passwordPlaceholder: string
    forgotPassword: string
    rememberEmail: string
    noAccount: string
    hasAccount: string
    loginSuccess: string
    loginError: string
    invalidCredentials: string
    /** Password / OAuth login rate limit; countdown shown on the submit button like MFA (profile.mfaCredentialLockedButtonWaitTime). */
    loginTooManyAttempts: string
    registrationSuccess: string
    registrationError: string
        continueWith: string
        or: string
        quickLoginDescription: string
        continueWithGoogle: string
        continueWithApple: string
        authorizeToContinue: string
        oauthSuccessMessage: string
    enterEmailOrLogin: string
    enterPassword: string
    min8Chars: string
    capsLockOn: string
    enterEmail: string
    enterLogin: string
    usernameValidation: string
    enterFirstName: string
    enterLastName: string
    firstNamePlaceholder: string
    lastNamePlaceholder: string
    invalidEmail: string
    passwordsDontMatch: string
    addUppercase: string
    addNumber: string
    addSpecialChar: string
    loginTaken: string
    emailTaken: string
    checkingAvailability: string
    available: string
    creating: string
    done: string
    setPasswordTitle: string
    setPasswordDescription: string
    settingPassword: string
    passwordSetupRequired: string
    profileSetup: string
    profileSetupDescription: string
    profileVerificationStepEmail: string
    profileVerificationStepPhone: string
    emailVerificationCodeSent: string
    phone: string
    phoneVerificationTitle: string
    phoneVerificationDescription: string
    phoneVerificationAccountDescription: string
    emailVerificationTitle: string
    emailChangeRequiresVerification: string
    emailVerificationChangeAddress: string
    emailUnchanged: string
    phoneUnchanged: string
    emailVerificationSendFailed: string
    emailVerificationInvalidCode: string
    emailVerificationVerifyFailed: string
    emailVerificationChallengeExpired: string
    emailVerificationCodeExpired: string
    emailVerificationTooManyAttempts: string
    emailVerificationSendRateLimited: string
    emailVerificationAuthRequired: string
    phonePlaceholder: string
    phoneInvalidFormat: string
    phoneVerificationSendCode: string
    phoneVerificationSending: string
    phoneVerificationCodeSent: string
    phoneVerificationSendFailed: string
    phoneVerificationVerifyFailed: string
    phoneVerificationSessionMissing: string
    phoneVerificationVerifying: string
    phoneVerificationResendWait: string
    phoneVerificationChangeNumber: string
    phoneRequired: string
    phoneChangeRequiresVerification: string
    phoneVerificationInvalidCode: string
    phoneVerificationCodeExpired: string
    phoneVerificationTooManyAttempts: string
    phoneVerificationPhoneTaken: string
    phoneVerificationAuthRequired: string
    phoneVerificationResendInline: string
    phoneVerificationResendInlineWait: string
    phoneVerificationChallengeExpired: string
    phoneVerificationSendRateLimited: string
    age: string
    note: string
    agePlaceholder: string
    notePlaceholder: string
    language: string
    locale: string
    timezone: string
    reviewData: string
    forgotPasswordTitle: string
    forgotPasswordDescription: string
    sendResetLink: string
    sending: string
    emailSent: string
    checkEmail: string
    passwordResetSendFailed: string
    passwordResetConfirmFailed: string
    backToLogin: string
    backToLoginShort: string
    useDifferentEmail: string
    completeAccountTitle: string
    completeAccountDescription: string
    completeAccountEmailLabel: string
    completeAccountPasswordLabel: string
    completeAccountVerifyEmail: string
    completeAccountChangeEmail: string
    completeAccountEmailConfirmed: string
    completeAccountSubmit: string
    completeAccountFailed: string
    completeAccountAlreadyComplete: string
    completeAccountInvalidToken: string
    completeAccountSuccess: string
    mfaTitle: string
    mfaStepIndicator: string
    mfaAuthenticatorDescription: string
    mfaTotpOrRecoveryHint: string
    mfaEmailDescription: string
    mfaSmsDescription: string
    mfaEmailSent: string
    mfaSmsSent: string
    mfaCodeLabel: string
    mfaCodePlaceholder: string
    mfaVerify: string
    mfaVerifySuccess: string
    mfaVerifyError: string
    mfaResend: string
    mfaResendFailed: string
    mfaInvalidCode: string
    mfaChallengeExpired: string
    mfaChallengeNotFound: string
    mfaChallengeIdRequired: string
    mfaUserMissing: string
    mfaNotConfigured: string
    mfaSupportUnlockRequired: string
    mfaSetupStepTitle: string
    mfaSetupStepDescription: string
    mfaSetupStepHint: string
    mfaSetupNow: string
    mfaSetupSkip: string
    resetPasswordTitle: string
    resetPasswordDescription: string
    newPassword: string
    confirmPassword: string
    enterNewPassword: string
    repeatNewPassword: string
    createPassword: string
    repeatPassword: string
    passwordChanged: string
    passwordChangedDescription: string
    changePassword: string
    changing: string
    invalidToken: string
    invalidTokenDescription: string
    cancelAccountDeletionTitle: string
    cancelAccountDeletionDescription: string
    cancelAccountDeletionPending: string
    cancelAccountDeletionSuccess: string
    cancelAccountDeletionSuccessDescription: string
    cancelAccountDeletionFailed: string
    cancelAccountDeletionAction: string
    passwordRequirements: string
    backToLoginPage: string
    sessionLimitExceeded: string
    sessionLimitMessage: string
    activeSessions: string
    currentSession: string
    removeSession: string
    removeSessionConfirm: string
    removeSessionWarning: string
    removeSessionCurrentDescription: string
    removeSessionOtherDescription: string
    loggedInAt: string
    lastActivity: string
    dontShowAgain: string
    localDevice: string
    sessionRemoved: string
}

export interface ProfileTranslations {
    cart: string
    account: string
    /** Tab / menu: shop order history */
    myOrders: string
    security: string
    billing: string
    usage: string
    achievements: string
    forAdministrators: string
    courierPanel: string
    venuePanel: string
    promoCodes: string
    analyticsPanel: string
    apiKeysTitle: string
    apiKeysCreate: string
    apiKeysDescription: string
    apiKeysEmpty: string
    apiKeysCreatedPrefix: string
    apiKeysCopyTitle: string
    apiKeysRevoke: string
    apiKeysDefaultServerKey: string
    apiKeysDefaultNewKey: string
    system: string
    /** Theme picker label (light / dark / system) */
    theme: string
    dark: string
    light: string
    register: string
    userInformation: string
    loading: string
    firstName: string
    lastName: string
    emailAddress: string
    phoneNumber: string
    addPhone: string
    changePhone: string
    addEmail: string
    changeEmail: string
    defaultOrganization: string
    subscriptionDetailsError: string
    errorLoadingSubscription: string
    tryAgain: string
    changePlan: string
    cancelSubscription: string
    confirmCancelSubscription: string
    cancelSubscriptionNote: string
    resumeSubscription: string
    notSureCancelSubscription: string
    subscriptionCancelled: string
    cancelFailed: string
    subscriptionReactivated: string
    subscriptionReactivateFailed: string
    cancelAtPeriodEndNote: string
    billingIntervalMonthly: string
    billingIntervalYearly: string
    saved: string
    saving: string
    saveFailed: string
    failedToLoadUser: string
    profileTitle: string
    profileDescription: string
    deliveryInformation: string
    deliveryPrimaryDescription: string
    deliveryLine1: string
    deliveryLine2: string
    deliveryCity: string
    deliveryPostalCode: string
    deliveryCountry: string
    deliveryNote: string
    deliverySearchAddress: string
    deliverySearchPlaceholder: string
    deliverySearchHint: string
    deliveryMapsError: string
    deliveryAddressStructuredPending: string
    deliverySaved: string
    deliverySaveFailed: string
    deliveryLoadFailed: string
    mfaTitle: string
    mfaDescription: string
    mfaPreferredMethod: string
    enableMFA: string
    mfaDisable: string
    mfaStatusEnabled: string
    mfaStatusDisabled: string
    mfaAuthenticatorLabel: string
    mfaAuthenticatorHint: string
    mfaEmailLabel: string
    mfaEmailHint: string
    mfaEmailSent: string
    mfaSmsSent: string
    mfaSmsLabel: string
    mfaSmsHint: string
    mfaSmsUnavailable: string
    mfaSmsPhoneRequired: string
    mfaSetupAuthenticatorTitle: string
    mfaSetupAuthenticatorHint: string
    mfaSetupSecretLabel: string
    mfaSetupEmailTitle: string
    mfaSetupEmailHint: string
    mfaSetupSmsTitle: string
    mfaSetupSmsHint: string
    mfaCodeLabel: string
    mfaCodePlaceholder: string
    mfaVerifyCode: string
    mfaResendCode: string
    mfaEnabledSuccess: string
    mfaDisabledSuccess: string
    mfaInvalidCode: string
    mfaCredentialLockedMessage: string
    mfaCredentialLockedButtonWait: string
    /** e.g. "15:00" — use {time} for m:ss countdown on the confirm button */
    mfaCredentialLockedButtonWaitTime: string
    mfaRecoveryCodesSaveHint: string
    mfaRecoveryCodesCopyAll: string
    mfaRecoveryCodesDone: string
    mfaRecoveryCodesGenerated: string
    mfaRecoveryCodesRegenerated: string
    mfaRecoveryCodesCopied: string
    mfaRecoveryRegenerateAction: string
    mfaRecoveryRegenerateTitle: string
    mfaRecoveryRegenerateHint: string
    mfaRecoveryRegenerateSubmit: string
    mfaSetupFailed: string
    mfaDisableTitle: string
    mfaDisableHint: string
    mfaDisableHintTotp: string
    mfaDisableTotpPlaceholder: string
    logOutAllTitle: string
    logOutAllDescription: string
    logOutAllButton: string
    activeSessionsTitle: string
    activeSessionsDescription: string
    noActiveSessions: string
    removeThisSession: string
    sessionRemoved: string
    localDevice: string
    unknownLocation: string
    /** Shop orders list (account → my orders) */
    ordersEmpty: string
    ordersLoadError: string
    ordersPlacedAt: string
    /** Table column headers (my orders) */
    ordersColTime: string
    ordersColPlace: string
    ordersColPayType: string
    ordersColPayStatus: string
    ordersCity: string
    ordersPayment: string
    ordersFulfillment: string
    ordersTotal: string
    ordersItems: string
    /** Courier note shown as a section header in order history */
    ordersCourierNote: string
    ordersCashTendered: string
    /** Assigned courier login when set */
    ordersCourier: string
    ordersPayCard: string
    ordersPayCash: string
    ordersPayCashPickup: string
    ordersPayTerminal: string
    ordersPayTerminalPickup: string
    ordersPayUnpaid: string
    ordersPayPaid: string
    ordersPayFailed: string
    ordersPayRefunded: string
    ordersFulfillmentNew: string
    ordersFulfillmentPreparing: string
    ordersFulfillmentReady: string
    ordersFulfillmentOut: string
    ordersFulfillmentDelivered: string
    ordersFulfillmentCancelled: string
    ordersChannelDelivery: string
    ordersChannelPickup: string
    ordersFulfillmentSection: string
    ordersDesiredReadyAt: string
    ordersReadyAt: string
    ordersAsap: string
    ordersPickupLocation: string
    courierTitle: string
    courierAssignedCourier: string
    courierFlowDescription: string
    courierRefresh: string
    courierActiveDeliveries: string
    courierNoActiveDeliveries: string
    courierSelectOrder: string
    courierCurrentOrder: string
    courierSortLabel: string
    courierSortByCreated: string
    courierSortByHanded: string
    courierDateCreated: string
    courierDateHandedToDelivery: string
    courierCashCollected: string
    courierTerminalCollected: string
    /** Card order amended after payment — courier collected the extra amount. */
    courierSurchargeCollected: string
    /** Checkbox when cash change must be returned to the customer. */
    courierChangeGivenToCustomer: string
    /** Same with amount; use {amount}. */
    courierChangeGivenToCustomerWithAmount: string
    courierConfirmDelivery: string
    courierConfirmDeliveryDisabledHint: string
    courierConfirmDeliveryDisabledChangeHint: string
    courierCashConfirmationRequired: string
    courierPaymentConfirmationRequired: string
    courierChangeConfirmationRequired: string
    courierLoadFailed: string
    courierUpdateFailed: string
    securitySubNavMfa: string
    securitySubNavFeedback: string
    feedbackTitle: string
    feedbackDescription: string
    feedbackAuthorLabel: string
    feedbackCategoryLabel: string
    feedbackCategoryWebsite: string
    feedbackCategoryStaff: string
    feedbackCategoryOrder: string
    feedbackCategoryOther: string
    feedbackSubjectLabel: string
    feedbackSubjectPlaceholder: string
    feedbackMessageLabel: string
    feedbackMessagePlaceholder: string
    feedbackMessageTooShort: string
    feedbackOrderLabel: string
    feedbackOrderOptional: string
    feedbackOrderPlaceholder: string
    feedbackScreenshotsLabel: string
    feedbackScreenshotsHint: string
    feedbackScreenshotsInvalidFormat: string
    feedbackScreenshotsTooLarge: string
    feedbackScreenshotsLimitReached: string
    feedbackScreenshotsAdd: string
    feedbackScreenshotsRemove: string
    feedbackSubmit: string
    feedbackSubmitting: string
    feedbackSubmitSuccess: string
    feedbackSubmitFailed: string
    feedbackMyReports: string
    feedbackMyReportsEmpty: string
    feedbackAdminEmpty: string
    feedbackStatusOpen: string
    feedbackStatusInProgress: string
    feedbackStatusResolved: string
    feedbackStatusDismissed: string
    feedbackAdminTitle: string
    feedbackAdminDescription: string
    feedbackAdminFilterAll: string
    feedbackAdminNotesLabel: string
    feedbackAdminNotesPlaceholder: string
    feedbackAdminMarkInProgress: string
    feedbackAdminMarkResolved: string
    feedbackAdminMarkDismissed: string
    feedbackAdminUpdateSuccess: string
    feedbackAdminUpdateFailed: string
    feedbackAdminLoadFailed: string
    feedbackSubmittedAt: string
    feedbackUpdatedAt: string
    feedbackResolvedAt: string
    feedbackBranchLabel: string
    feedbackCustomerStatusOpen: string
    feedbackCustomerStatusInProgress: string
    feedbackCustomerStatusResolved: string
    feedbackCustomerStatusDismissed: string
    feedbackOrderIdLabel: string
    feedbackCopyOrderId: string
    feedbackCopyOrderIdFailed: string
    feedbackAdminSaveNotes: string
    feedbackAdminNotesSaved: string
    feedbackViewDetails: string
    feedbackCollapse: string
    feedbackLightboxPrev: string
    feedbackLightboxNext: string
    feedbackScreenshotLoadFailed: string
    deleteAccountTitle: string
    deleteAccountDescription: string
    deleteAccountButton: string
    deleteAccountConfirmTitle: string
    deleteAccountConfirmMessage: string
    deleting: string
    paymentMethod: string
    updatePaymentMethod: string
    addPaymentMethod: string
    backupPaymentMethod: string
    addUpdateBackup: string
    backupPaymentDescription: string
    manageBillingTitle: string
    manageBillingDescription: string
    manageBillingAction: string
    manageBillingDetails: string
    invoiceAddress: string
    company: string
    attention: string
    address: string
    city: string
    country: string
    vatId: string
    saveDetails: string
    recentTransactions: string
    lastCharges: string
    download: string
    paid: string
    refunded: string
    transactionMonthly: string
    transactionYearly: string
    transactionCancellationPrefix: string
    transactionPurchasePrefix: string
    cancelledPlanFallback: string
    subscriptionFallback: string
    noPaymentMethod: string
    noInvoices: string
    expiresOn: string
    nameOnCard: string
    chooseYourPlan: string
    selectPerfectPlan: string
    mostPopular: string
    downgradeNotAllowed: string
    save: string
    continueToPayment: string
    processing: string
    month: string
    year: string
    perMonth: string
    perYear: string
    creditsPerPeriod: string
    currentPlan: string
    paymentSuccessful: string
    paymentSuccessfulDescription: string
    verifyingPayment: string
    verifyingPaymentDescription: string
    verificationFailed: string
    verificationFailedDescription: string
    goToAccount: string
    refund: {
        creditsUsed: string
        creditsRemaining: string
        stripeFeeNonRefundable: string
        refundAmount: string
        notEligible: string
        eligibleInfo: string
        ineligibleInfo: string
        confirmAndRequest: string
    }
}

/** Shop analytics dashboard (`/protected/analytics`). */
export interface AnalyticsTranslations {
    title: string
    subtitle: string
    refresh: string
    presetToday: string
    preset7d: string
    preset30d: string
    preset90d: string
    rangeFrom: string
    rangeTo: string
    staffFilterLabel: string
    /** "All staff" option in the staff filter. */
    staffAll: string
    staffPlaceholder: string
    roleKitchen: string
    roleCourier: string
    roleAdmin: string
    roleAnalyst: string
    roleSuperadmin: string
    roleVenue: string
    /** Summary cards */
    revenueCard: string
    deliveredOrdersCard: string
    preparedOrdersCard: string
    preparedDishesRevenueCard: string
    avgOrderValueCard: string
    cancelledOrdersCard: string
    /** Kitchen (venue/cashier) role metrics */
    kitchenHeading: string
    kitchenHint: string
    ordersAccepted: string
    ordersMarkedReady: string
    /** Average add-ons sold per accepted order by this staff member. */
    avgAddonsPerOrder: string
    /** Kitchen cook (KITCHEN role) performance metrics — attributed via shift tenure. */
    cookHeading: string
    cookHint: string
    /** Short label for the cook's average preparation time metric. */
    avgPrepTimeLabel: string
    /** Courier role metrics */
    courierHeading: string
    courierHint: string
    ordersAssigned: string
    ordersDelivered: string
    deliveredRevenue: string
    /** Status transition timing */
    transitionsHeading: string
    transitionsHint: string
    transitionNewToPreparing: string
    transitionPreparingToReady: string
    transitionReadyToOut: string
    transitionOutToDelivered: string
    /** Short label for the courier's average delivery time metric. */
    avgDeliveryTimeLabel: string
    /** Short label for the cashier's average order acceptance time metric. */
    avgAcceptanceTimeLabel: string
    /** Sample count suffix; use {count} placeholder. */
    samples: string
    /** Charts */
    revenueByDayHeading: string
    /** Revenue-by-day chart title shown when scoped to a courier. */
    courierRevenueByDayHeading: string
    /** Avg delivery-time-by-day chart title when scoped to a courier. */
    courierAvgDeliveryByDayHeading: string
    /** Avg prep-time-by-day chart title when scoped to kitchen staff. */
    cookAvgPrepByDayHeading: string
    /** Prepared-value-by-day chart title when scoped to kitchen staff. */
    cookPreparedValueByDayHeading: string
    /** Delivered-value-by-day chart title when scoped to a courier. */
    courierDeliveredValueByDayHeading: string
    /** Avg order-processing-time-by-day chart title when scoped to venue/cashier. */
    venueAvgProcessingByDayHeading: string
    /** Processed-value-by-day chart title when scoped to venue/cashier. */
    venueProcessedValueByDayHeading: string
    ordersByDayHeading: string
    /** Order channels — global analytics only */
    websiteOrdersHeading: string
    websiteOrdersHint: string
    venueQuickOrdersHeading: string
    venueQuickOrdersHint: string
    ordersCreatedCount: string
    channelTotalRevenue: string
    channelDeliveredCount: string
    revenueAxisLabel: string
    ordersAxisLabel: string
    /** Staff leaderboard */
    leaderboardHeading: string
    leaderboardHint: string
    leaderboardVenueSection: string
    leaderboardKitchenSection: string
    leaderboardCourierSection: string
    /** Placeholder shown until a category is picked in the leaderboard dropdown. */
    leaderboardPickCategoryHint: string
    /** Short label for the leaderboard category dropdown. */
    leaderboardCategoryLabel: string
    colName: string
    colRole: string
    colAccepted: string
    colReady: string
    colAssigned: string
    colDelivered: string
    colRevenue: string
    colAvgDelivery: string
    /** Average prep time column on the kitchen leaderboard. */
    colAvgPrep: string
    colCancelled: string
    colPostCreationAddons: string
    /** States */
    noData: string
    noDataHint: string
    loadFailed: string
    /** Duration formatting; {s}/{m}/{h} are placeholders. */
    durationSeconds: string
    durationMinutes: string
    durationMinutesSeconds: string
    durationHours: string
    durationHoursMinutes: string
    /** Scoped banner; {name} is the selected staff display name. */
    scopedBanner: string
    clearStaff: string
}

export interface HomeTranslations {
    metaDescription: string
    features: string
}