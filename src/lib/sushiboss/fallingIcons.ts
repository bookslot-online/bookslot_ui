import fs from "node:fs"
import path from "node:path"

const FALLING_ICONS_DIR = path.join(process.cwd(), "public/images/falling-icons")
const FALLING_ICON_PATTERN = /^icon-(\d+)\.png$/i
const PUBLIC_PREFIX = "/images/falling-icons"

function iconIndex(filename: string): number | null {
    const match = FALLING_ICON_PATTERN.exec(filename)
    return match ? Number.parseInt(match[1], 10) : null
}

/** PNG icons from public/images/falling-icons (icon-1.png, icon-01.png, …). Server-only. */
export function getFallingIconPaths(): string[] {
    if (!fs.existsSync(FALLING_ICONS_DIR)) {
        return []
    }

    return fs
        .readdirSync(FALLING_ICONS_DIR)
        .filter((name) => iconIndex(name) !== null)
        .sort((a, b) => (iconIndex(a) ?? 0) - (iconIndex(b) ?? 0))
        .map((name) => `${PUBLIC_PREFIX}/${name}`)
}
