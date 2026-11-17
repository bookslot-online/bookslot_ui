/**
 * Theme Colors
 * Centralized color definitions for the application
 */

export const colors = {
    // Primary gradient colors
    gradient: {
        primary: {
            start: "#ec4899", // fuchsia-500
            end: "#38bdf8", // sky-400
        },
        secondary: {
            start: "#aee8fb",
            end: "#f6a3c8",
        },
    },

    // Background colors
    background: {
        light: {
            base: "#f6f7fb",
            surface: "#ffffff",
            overlay: "rgba(255, 255, 255, 0.78)",
            overlayHover: "rgba(255, 255, 255, 0.92)",
            scrim: "rgba(0, 0, 0, 0.04)",
        },
        dark: {
            base: "#0b0b0c",
            surface: "#0b0b0c",
            overlay: "rgba(255, 255, 255, 0.07)",
            overlayHover: "rgba(255, 255, 255, 0.12)",
            scrim: "rgba(0, 0, 0, 0.28)",
        },
    },

    // Text colors
    text: {
        light: {
            primary: "#0b0b0c",
            secondary: "#3f3f46", // zinc-700
            tertiary: "#6b7280", // gray-500
            placeholder: "#6b7280",
        },
        dark: {
            primary: "#fafafa",
            secondary: "#e5e7eb", // gray-200
            tertiary: "#a1a1aa", // zinc-400
            placeholder: "#a1a1aa",
        },
    },

    // Border colors
    border: {
        light: {
            default: "rgba(0, 0, 0, 0.08)",
            hover: "rgba(0, 0, 0, 0.10)",
            focus: "rgba(0, 0, 0, 0.16)",
        },
        dark: {
            default: "rgba(255, 255, 255, 0.12)",
            hover: "rgba(255, 255, 255, 0.16)",
            focus: "rgba(255, 255, 255, 0.16)",
        },
    },

    // Glass morphism
    glass: {
        light: {
            bg: "rgba(255, 255, 255, 0.78)",
            bgHover: "rgba(255, 255, 255, 0.92)",
            border: "rgba(0, 0, 0, 0.08)",
            shadow: "rgba(0, 0, 0, 0.06)",
        },
        dark: {
            bg: "rgba(255, 255, 255, 0.07)",
            bgHover: "rgba(255, 255, 255, 0.12)",
            border: "rgba(255, 255, 255, 0.12)",
            shadow: "rgba(0, 0, 0, 0.35)",
        },
    },

    // Accent colors
    accent: {
        fuchsia: {
            500: "#ec4899",
            600: "#d946ef",
        },
        sky: {
            400: "#38bdf8",
            500: "#0ea5e9",
            600: "#0284c7",
        },
        emerald: {
            500: "#10b981",
            600: "#059669",
        },
        rose: {
            500: "#f43f5e",
            600: "#e11d48",
        },
        indigo: {
            500: "#6366f1",
            400: "#818cf8",
        },
    },

    // Status colors
    status: {
        success: "#10b981",
        error: "#f43f5e",
        warning: "#f59e0b",
        info: "#3b82f6",
    },

    // Blob colors (for background animations) - based on primary gradient
    blob: {
        light: {
            opacity: 0.45,
            colors: {
                fuchsia: "rgba(236, 72, 153, 0.7)",      // fuchsia-500
                fuchsiaBright: "rgba(251, 113, 193, 0.65)", // lighter fuchsia
                sky: "rgba(56, 189, 248, 0.65)",         // sky-400
                skyBright: "rgba(125, 211, 252, 0.6)",   // lighter sky
                gradient: "rgba(217, 70, 239, 0.6)",      // fuchsia-600 (between)
                gradientBright: "rgba(168, 85, 247, 0.55)", // violet blend
            },
        },
        dark: {
            opacity: 0.55,
            colors: {
                fuchsia: "rgba(236, 72, 153, 0.75)",     // fuchsia-500
                fuchsiaBright: "rgba(251, 113, 193, 0.7)",
                sky: "rgba(56, 189, 248, 0.7)",          // sky-400
                skyBright: "rgba(125, 211, 252, 0.65)",
                gradient: "rgba(217, 70, 239, 0.65)",     // fuchsia-600
                gradientBright: "rgba(168, 85, 247, 0.6)",
            },
        },
    },

    // Breathe overlay colors
    breathe: {
        light: {
            fuchsia: "rgba(236, 72, 153, 0.16)",
            sky: "rgba(56, 189, 248, 0.16)",
            emerald: "rgba(52, 211, 153, 0.14)",
        },
        dark: {
            fuchsia: "rgba(236, 72, 153, 0.22)",
            sky: "rgba(56, 189, 248, 0.22)",
            emerald: "rgba(52, 211, 153, 0.20)",
        },
    },

    // Selection
    selection: {
        bg: "rgba(236, 72, 153, 0.6)",
        text: "#ffffff",
    },

    // Modal overlay
    modal: {
        overlay: "rgba(0, 0, 0, 0.4)",
    },
} as const

export type Colors = typeof colors

