"use client"

import { useEffect, useState } from "react"

/** True after the first client paint — use to skip SSR markup that extensions often mutate. */
export function useClientMounted(): boolean {
    const [mounted, setMounted] = useState(false)
    useEffect(() => {
        setMounted(true)
    }, [])
    return mounted
}
