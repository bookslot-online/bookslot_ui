"use client"
import React from "react"

export default function Range({
                                  value,
                                  onChange,
                                  min,
                                  max
                              }: {
    value: number
    onChange: (v: number) => void
    min: number
    max: number
}) {
    return (
        <input
            className="range"
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(+e.target.value)}
        />
    )
}