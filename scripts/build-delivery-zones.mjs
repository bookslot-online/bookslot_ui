/**
 * Downloads Sushiboss delivery zone KML and writes compact polygon JSON.
 * Run: node scripts/build-delivery-zones.mjs
 */
import fs from "fs"
import path from "path"
import { execSync } from "child_process"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MAP_MID = "1T3OpHXFXNa4Hd6EX9oIDAQGKdLEiU14"
const OUT = path.join(__dirname, "../src/data/delivery-zone-polygons.json")
const TMP_ZIP = "/tmp/sushiboss-zones.kml"
const TMP_KML = "/tmp/sushiboss-doc.kml"

const CITY_PATTERNS = [
    [/praha|прага/i, "cz_praha_holesovice"],
    [/бц|кожедуба|біла|белая|bila/i, "ua_bila_tserkva"],
    [/вінниц|винниц/i, "ua_vinnytsia"],
    [/дніпр|днепр/i, "ua_dnipro"],
    [/житомир/i, "ua_zhytomyr"],
    [/7\s*небо|торгова\s*17|авантгард|артвіль/i, "ua_avantgarda"],
    [/івано|іф\d|ivan|франків/i, "ua_ivano_frankivsk"],
    [/ірпін|irpin|гостомель|буча/i, "ua_irpin"],
    [/ізмаіл|измаил/i, "ua_izmail"],
    [
        /київ|kiev|kyiv|киев|закревського|здолбунівськ|кирилівськ|бойчука|бажова|борщагівськ|петропавлівськ/i,
        "ua_kyiv",
    ],
    [/кропивниц/i, "ua_kropyvnytskyi"],
    [/луцьк|луцк/i, "ua_lutsk"],
    [/львів|львов|lviv|шевченка,\s*44/i, "ua_lviv"],
    [/миколаїв|николаев|космонавтів/i, "ua_mykolaiv"],
    [/одес|odesa|канатна|варненськ|палія\s*108|педагогічна|вільямса/i, "ua_odesa"],
    [/терноп|руська\s*49/i, "ua_ternopil"],
    [/чорноморск|чорноморськ/i, "ua_chornomorsk"],
    [/харк|kharkiv|науки\s*18/i, "ua_kharkiv"],
    [/хмельниц/i, "ua_khmelnytskyi"],
]

function detectCity(name) {
    for (const [re, id] of CITY_PATTERNS) {
        if (re.test(name)) return id
    }
    return null
}

/** Cyrillic + Latin zone letters from Google My Maps placemark names. */
const ZONE_LETTER_TO_ID = {
    A: "A",
    a: "A",
    "\u0410": "A", // А
    "\u0430": "A", // а
    B: "B",
    b: "B",
    "\u0411": "B", // Б
    "\u0431": "B", // б
    "\u0412": "B", // В (yellow zone label in CZ map)
    "\u0432": "B",
    C: "C",
    c: "C",
    "\u0421": "C", // С — grey zone (was missing before)
    "\u0441": "C", // с
    "\u0413": "G", // Г
    "\u0433": "G",
    D: "D",
    d: "D",
    "\u0414": "D", // Д
    "\u0434": "D",
}

function parseZone(name) {
    const m = name.match(/[Зз]она[\s-]*([A-Za-z\u0410-\u044F])/i)
    if (!m) return null
    return ZONE_LETTER_TO_ID[m[1]] ?? null
}

function main() {
    execSync(`curl -sL -o "${TMP_ZIP}" "https://www.google.com/maps/d/kml?mid=${MAP_MID}"`)
    execSync(`unzip -p "${TMP_ZIP}" doc.kml > "${TMP_KML}"`)
    const xml = fs.readFileSync(TMP_KML, "utf8")
    const placemarkRe = /<Placemark>([\s\S]*?)<\/Placemark>/g
    const features = []
    let match
    while ((match = placemarkRe.exec(xml))) {
        const block = match[1]
        if (!block.includes("<Polygon>")) continue
        const nameM = block.match(/<name>([^<]*)<\/name>/)
        if (!nameM) continue
        const name = nameM[1].trim()
        const coordsM = block.match(/<coordinates>([\s\S]*?)<\/coordinates>/)
        if (!coordsM) continue
        const ring = coordsM[1]
            .trim()
            .split(/\s+/)
            .map(tok => {
                const [lng, lat] = tok.split(",").map(Number)
                return [lng, lat]
            })
            .filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]))
        if (ring.length < 3) continue
        const cityId = detectCity(name)
        const zoneId = parseZone(name)
        if (!cityId || !zoneId) continue
        features.push({ cityId, zoneId, name, ring })
    }
    fs.mkdirSync(path.dirname(OUT), { recursive: true })
    fs.writeFileSync(OUT, JSON.stringify({ version: 1, generatedAt: new Date().toISOString(), features }))
    console.log(`Wrote ${features.length} polygons to ${OUT}`)
}

main()
