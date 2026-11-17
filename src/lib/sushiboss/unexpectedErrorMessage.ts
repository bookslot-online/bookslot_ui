import type { ShopTranslations } from "@/lib/i18n/types"

export function formatUnexpectedErrorMessage(shop: ShopTranslations, phoneDisplay?: string): string {
    return shop.unexpectedErrorContact.replace("{phone}", phoneDisplay ?? shop.phoneDisplay)
}
