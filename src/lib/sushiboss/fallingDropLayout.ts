function shuffleInPlace<T>(items: T[]): void {
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[items[i], items[j]] = [items[j], items[i]]
    }
}

/**
 * Splits the viewport into equal horizontal bands and places one drop in each band.
 * Guarantees full-width coverage instead of random clustering.
 */
export function spreadDropPositions(count: number, marginPercent = 2): number[] {
    const span = 100 - marginPercent * 2
    const bandWidth = span / count

    const positions = Array.from({ length: count }, (_, i) => {
        const bandStart = marginPercent + i * bandWidth
        const padding = bandWidth * 0.1
        const innerStart = bandStart + padding
        const innerWidth = bandWidth - padding * 2
        return innerStart + Math.random() * innerWidth
    })

    shuffleInPlace(positions)
    return positions
}

/** Picks icons in shuffled order; avoids placing the same icon on neighboring horizontal slots. */
export function assignDropImages(leftPositions: number[], images: string[]): string[] {
    if (images.length === 0) return []

    const order = leftPositions
        .map((left, index) => ({ left, index }))
        .sort((a, b) => a.left - b.left)

    const deck: string[] = []
    while (deck.length < order.length) {
        const round = [...images]
        shuffleInPlace(round)
        deck.push(...round)
    }

    const assigned = new Array<string>(leftPositions.length)
    let deckCursor = 0

    for (let slot = 0; slot < order.length; slot++) {
        const dropIndex = order[slot]!.index
        let src = deck[deckCursor]!
        deckCursor++

        if (slot > 0) {
            const prevDropIndex = order[slot - 1]!.index
            const prevSrc = assigned[prevDropIndex]
            if (prevSrc === src) {
                for (let j = deckCursor; j < deck.length; j++) {
                    if (deck[j] !== prevSrc) {
                        const replacement = deck[j]!
                        deck[j] = deck[deckCursor - 1]!
                        deck[deckCursor - 1] = replacement
                        src = replacement
                        break
                    }
                }
            }
        }

        assigned[dropIndex] = src
    }

    return assigned
}

/** Stagger start times so drops in nearby columns do not fall in sync. */
export function staggerDropDelay(index: number, count: number, maxSpeed: number): number {
    const slot = index / Math.max(count, 1)
    const wave = slot * maxSpeed
    const jitter = Math.random() * (maxSpeed * 0.35)
    return -(wave + jitter)
}

export { shuffleInPlace }
