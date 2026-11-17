/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: "class",
    content: [
        "./src/app/**/*.{ts,tsx,js,jsx,mdx}",
        "./src/components/**/*.{ts,tsx,js,jsx,mdx}",
        "./src/pages/**/*.{ts,tsx,js,jsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                sushiboss: {
                    onyx: "#0a100d",
                    ash: "#b9baa3",
                    dust: "#d6d5c9",
                    brown: "#a22c29",
                    chestnut: "#902923",
                },
            },
            fontFamily: {
                sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
            },
        },
    },
    plugins: [],
};