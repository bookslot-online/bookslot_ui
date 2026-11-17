/**
 * Least-recently-used map with a fixed capacity (same idea as Apache Commons LRUMap).
 */
export class LRUMap<K, V> extends Map<K, V> {
    private readonly maxSize: number

    constructor(maxSize: number) {
        super()
        this.maxSize = maxSize
    }

    override get(key: K): V | undefined {
        const value = super.get(key)
        if (value !== undefined) {
            super.delete(key)
            super.set(key, value)
        }
        return value
    }

    override set(key: K, value: V): this {
        if (super.has(key)) {
            super.delete(key)
        } else if (this.size >= this.maxSize) {
            const oldestKey = super.keys().next().value
            if (oldestKey !== undefined) {
                super.delete(oldestKey)
            }
        }
        super.set(key, value)
        return this
    }
}
