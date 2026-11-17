import type { ShopCityId } from "@/lib/i18n/types"
import type { ShopBranch, ShopLocationHoursProfile } from "@/lib/sushiboss/shopBranchTypes"

export const UA_CALL_CENTER = {
    phoneE164: "+380800330646",
    phoneDisplay: "0800-33-06-46",
} as const

export const UA_EMAIL = "marketing.sushiboss@gmail.com"

const UA_HOURS: ShopLocationHoursProfile = "ukraineBranch"

function toUaPhoneE164(phone: string): string {
    const digits = phone.replace(/\D/g, "")
    if (digits.startsWith("380")) return `+${digits}`
    if (digits.startsWith("0")) return `+38${digits}`
    return `+${digits}`
}

type BranchInput = {
    slug: string
    addressLine: string
    phoneDisplay: string
    lat?: number
    lon?: number
}

function uaBranches(cityId: ShopCityId, items: BranchInput[]): ShopBranch[] {
    return items.map(item => {
        const id = items.length === 1 ? cityId : `${cityId}__${item.slug}`
        // Multi-branch addresses look like "District — Street, N"; use the district as the
        // friendly branch name, falling back to the full address for single-branch cities.
        const name = item.addressLine.includes(" — ")
            ? item.addressLine.split(" — ")[0].trim()
            : item.addressLine
        return {
            id,
            cityId,
            name,
            phoneE164: toUaPhoneE164(item.phoneDisplay),
            phoneDisplay: item.phoneDisplay,
            email: UA_EMAIL,
            addressLine: item.addressLine,
            addressShort: item.addressLine,
            openingHoursProfile: UA_HOURS,
            callCenterPhoneE164: UA_CALL_CENTER.phoneE164,
            callCenterPhoneDisplay: UA_CALL_CENTER.phoneDisplay,
            lat: item.lat,
            lon: item.lon,
        }
    })
}

/** All Ukrainian storefront branches keyed by {@link ShopBranch.id}. */
export const UA_SHOP_BRANCHES: ShopBranch[] = [
    ...uaBranches("ua_avantgarda", [{ slug: "main", addressLine: "ЖК 7 небо, Торгова, 17", phoneDisplay: "+38 (093) 863-56-25" }]),
    ...uaBranches("ua_bila_tserkva", [{ slug: "main", addressLine: "вул. Соборна, 7Б", phoneDisplay: "+38 (099) 864-03-48" }]),
    ...uaBranches("ua_vinnytsia", [
        { slug: "kotsyubynsky", addressLine: "проспект Коцюбинського, 39", phoneDisplay: "+38 (099) 694-16-53" },
        { slug: "sobornosti", addressLine: "проспект Соборності, 30", phoneDisplay: "+38 (099) 763-52-84" },
    ]),
    ...uaBranches("ua_dnipro", [
        { slug: "pastera", addressLine: "Пастера, 12", phoneDisplay: "+38 (095) 433-32-94" },
        { slug: "kalnyshevskoho", addressLine: "Калнишевського, 33", phoneDisplay: "+38 (066) 024-23-76" },
        { slug: "parusnyi", addressLine: "Провулок Парусний, 7", phoneDisplay: "+38 (095) 084-96-36" },
        { slug: "kotenko", addressLine: "вул. Дениса Котенка, 4", phoneDisplay: "+38 (063) 537-74-35" },
    ]),
    ...uaBranches("ua_zhytomyr", [{ slug: "main", addressLine: "вул. Київська, 60", phoneDisplay: "+38 (097) 653-91-76" }]),
    ...uaBranches("ua_ivano_frankivsk", [
        { slug: "mazepy", addressLine: "вул. Гетьмана Мазепи, 56/1", phoneDisplay: "+38 (066) 494-21-37" },
        { slug: "yevropeiska", addressLine: "вул. Європейська, 1/Вовчинець", phoneDisplay: "+38 (067) 476-00-32" },
    ]),
    ...uaBranches("ua_irpin", [
        { slug: "main", addressLine: "вул. Матвія Донцова (Тургенівська), 50/2", phoneDisplay: "+38 (066) 315-17-65" },
    ]),
    ...uaBranches("ua_izmail", [{ slug: "main", addressLine: "проспект Миру, 196", phoneDisplay: "+38 (093) 541-96-05" }]),
    ...uaBranches("ua_kyiv", [
        { slug: "borshchahivka", addressLine: "П.Борщагівка — Львівська, 1а", phoneDisplay: "+38 (099) 188-34-16" },
        { slug: "poznyaky", addressLine: "Позняки — Здолбунівська, 13", phoneDisplay: "+38 (096) 531-03-95" },
        { slug: "troieshchyna", addressLine: "Троєщина — Закревського, 31", phoneDisplay: "+38 (068) 391-80-95" },
        { slug: "podil", addressLine: "Подільський — Кирилівська, 122/1", phoneDisplay: "+38 (098) 634-19-06" },
        { slug: "holosiiv", addressLine: "Голосіївський — Лятошинського, 18", phoneDisplay: "+38 (098) 068-34-95" },
        { slug: "solomianskyi", addressLine: "Солом'янський — Борщагівська, 152", phoneDisplay: "+38 (063) 975-12-97" },
        { slug: "dniprovsKy", addressLine: "Дніпровський — Сергія Набоки, 7/21", phoneDisplay: "+38 (093) 835-50-23" },
        { slug: "pechersk", addressLine: "Печерський — Михайла Бойчука, 25А", phoneDisplay: "+38 (099) 279-58-44" },
        { slug: "obolon", addressLine: "Оболонський — Левка Лук'яненка, 19", phoneDisplay: "+38 (099) 694-80-44" },
    ]),
    ...uaBranches("ua_kropyvnytskyi", [
        { slug: "main", addressLine: "вул. Кам'янецька, 78", phoneDisplay: "+38 (050) 553-49-25" },
    ]),
    ...uaBranches("ua_lutsk", [{ slug: "main", addressLine: "вул. Івана Кожедуба, 20", phoneDisplay: "+38 (095) 087-62-58" }]),
    ...uaBranches("ua_lviv", [
        { slug: "zelena", addressLine: "вул. Зелена, 28", phoneDisplay: "+38 (093) 756-46-45" },
        { slug: "shevchenka", addressLine: "вул. Шевченка, 44", phoneDisplay: "+38 (099) 358-32-50" },
        { slug: "sykhivska", addressLine: "вул. Сихівська, 22", phoneDisplay: "+38 (093) 967-02-43" },
        { slug: "khmelnytskoho", addressLine: "вул. Богдана Хмельницького, 212", phoneDisplay: "+38 (066) 563-19-38" },
        { slug: "volodymyra", addressLine: "вул. Володимира Великого, 59В", phoneDisplay: "+38 (066) 030-53-94" },
    ]),
    ...uaBranches("ua_mykolaiv", [
        { slug: "centralny", addressLine: "проспект Центральний, 71А", phoneDisplay: "+38 (063) 842-30-47" },
        { slug: "kosmonavtiv", addressLine: "вул. Космонавтів, 53Б", phoneDisplay: "+38 (050) 786-75-62" },
    ]),
    ...uaBranches("ua_odesa", [
        { slug: "viljamsa", addressLine: "Вільямса", phoneDisplay: "+38 (093) 441-80-14" },
        { slug: "varnenska", addressLine: "Варненська", phoneDisplay: "+38 (063) 731-06-76" },
        { slug: "paliya", addressLine: "Семена Палія", phoneDisplay: "+38 (095) 147-15-54" },
        { slug: "kanatna", addressLine: "Канатна", phoneDisplay: "+38 (050) 712-27-93" },
        { slug: "pedagogichna", addressLine: "Педагогічна", phoneDisplay: "+38 (066) 398-17-40" },
    ]),
    ...uaBranches("ua_ternopil", [
        { slug: "ruska", addressLine: "вул. Руська, 49", phoneDisplay: "+38 (050) 182-03-98" },
        { slug: "tarnavskoho", addressLine: "провулок Генерала Тарнавського, 1", phoneDisplay: "+38 (099) 587-69-15" },
    ]),
    ...uaBranches("ua_kharkiv", [{ slug: "main", addressLine: "проспект Науки, 18/9", phoneDisplay: "+38 (063) 642-65-63" }]),
    ...uaBranches("ua_khmelnytskyi", [
        { slug: "main", addressLine: "вул. Марії Лагунової, 2А", phoneDisplay: "+38 (075) 630-98-13" },
    ]),
    ...uaBranches("ua_chornomorsk", [
        { slug: "main", addressLine: "проспект Миру, 18М", phoneDisplay: "+38 (093) 979-87-93" },
    ]),
]
