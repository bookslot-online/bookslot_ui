import fs from "fs"
import path from "path"

const dir = path.join(process.cwd(), "src/lib/i18n/translations")
const files = fs.readdirSync(dir).filter(
    f => f.endsWith(".ts") && !["shopEn.ts", "footers.ts", "venueI18n.ts", "staticPages.ts"].some(x => f.includes(x))
)

const waitlistKeys = [
    "waitlistTitle",
    "waitlistDescription",
    "waitlistPlaceholder",
    "waitlistSubscribe",
    "waitlistSubscribing",
    "waitlistThankYou",
    "waitlistThankYouDesc",
    "waitlistCheckInbox",
    "waitlistEmailSent",
    "waitlistAlreadySubscribed",
    "waitlistAlreadySubscribedDesc",
    "waitlistEmailRequired",
    "waitlistEmailInvalid",
    "waitlistError",
]

function extractHomeField(block, key) {
    const re = new RegExp(`${key}:\\s*"([^"]*(?:\\\\.[^"]*)*)"`, "m")
    const m = block.match(re)
    return m ? m[0] : null
}

for (const file of files) {
    let src = fs.readFileSync(path.join(dir, file), "utf8")

    const homeMatch = src.match(/home: \{([\s\S]*?)\n    \},/)
    const metaMatch = homeMatch?.[1].match(/metaDescription:\s*"([^"]*(?:\\.[^"]*)*)"/)
    const metaDescription = metaMatch
        ? metaMatch[0]
        : 'metaDescription: "Sushiboss — premium sushi delivery."'

    const waitlistLines = waitlistKeys
        .map(k => (homeMatch ? extractHomeField(homeMatch[1], k) : null))
        .filter(Boolean)

    const featuresMatch = homeMatch?.[1].match(/features:\s*"([^"]*)"/)
    const featuresLine = featuresMatch
        ? featuresMatch[0]
        : 'features: "Menu categories"'

    src = src.replace(/\n    advisor: \{[\s\S]*?\n    \},\n    practice: \{[\s\S]*?\n    \},\n    compliments: \{[\s\S]*?\n    \},/m, "")
    src = src.replace(/\n    premium: \{[\s\S]*?\n    \},/m, "")
    src = src.replace(/\n        subscriptions: \{[\s\S]*?\n        \}\n    \},/m, "\n    },")
    src = src.replace(/nav: \{[\s\S]*?\},/m, "nav: {},")

    const newHome = `home: {
        ${metaDescription},
        ${featuresLine},
        ${waitlistLines.join(",\n        ")},
    },`

    src = src.replace(/home: \{[\s\S]*?\n    \},/m, newHome)

    fs.writeFileSync(path.join(dir, file), src)
    console.log("Updated", file)
}
