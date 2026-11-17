/** Legacy https://praha.sushiboss.cz/rolly-za-99-kc-c207/ listing order. */
export const ROLLS_PROMO_99_PRODUCT_IDS: readonly string[] = [
    "roll_teriyakiAssorti",
    "roll_filaMasagoTeriyaki",
    "roll_hotRolopad",
    "roll_californiaCucumberSalmon",
    "roll_mangoTeriyaki",
    "roll_teriyakiTamagoKrab",
    "roll_filadrama",
    "roll_lazyFishDuo",
    "roll_lazyLosos",
    "roll_lazyTeriyaki",
    "roll_teriyakiMangoTempura",
] as const

export const ROLLS_PROMO_99_FILTER = "rolls_promo_99" as const

export function sortByRollsPromo99Order<T extends { id: string }>(items: T[]): T[] {
    const rank = new Map(ROLLS_PROMO_99_PRODUCT_IDS.map((id, i) => [id, i]))
    return [...items].sort((a, b) => {
        const ai = rank.get(a.id) ?? 999
        const bi = rank.get(b.id) ?? 999
        if (ai !== bi) return ai - bi
        return a.id.localeCompare(b.id)
    })
}
