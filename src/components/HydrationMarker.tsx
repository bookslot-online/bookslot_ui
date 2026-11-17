"use client"

import { useLayoutEffect } from "react"

export function HydrationMarker() {
    // Use useLayoutEffect to mark as hydrated synchronously before paint
    useLayoutEffect(() => {
        // Mark as hydrated immediately - synchronously before browser paint
        document.documentElement.classList.add("hydrated")
    }, [])
    return null
}

