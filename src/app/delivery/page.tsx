"use client"

import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useStaticPagesLocale } from "@/lib/i18n/useStaticPagesLocale"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"
import { DEFAULT_SHOP_CITY_ID, normalizeStoredShopCityId, type ShopCityId } from "@/lib/i18n/types"
import { isCzechShopCityId } from "@/lib/sushiboss/shopLocations"
import {
    buildCitySearchMapHref,
    getDeliveryMapUrls,
    getDeliveryMapUrlsForRegion,
    type DeliveryMapRegionId,
} from "@/lib/sushiboss/deliveryMapConfig"

type DeliverySection = {
    cityId: ShopCityId
    title: string
    lines: string[]
    /** Google search label for “open on map” on the city card */
    mapQuery?: string
    /** Override map region when it differs from {@link cityId} default */
    mapRegionId?: DeliveryMapRegionId
}

const CITY_STORAGE = "sushiboss_city"

function normalizeCity(raw: string | null): ShopCityId {
    return normalizeStoredShopCityId(raw)
}

const UK_BLACKOUT = [
    "Робота в блекаут: Якщо у клієнта немає світла, у кур'єра є можливість доставити замовлення пішки не вище 5-го поверху. Дякуємо за розуміння.",
]

const RU_BLACKOUT = [
    "Работа при отключении света: если у клиента нет электричества, курьер может доставить заказ пешком не выше 5-го этажа. Спасибо за понимание.",
]

const UK_SECTIONS: DeliverySection[] = [
    { cityId: "ua_bila_tserkva", title: "Біла Церква", mapQuery: "Біла Церква", lines: ["Прийом замовлень: доставка 10:00–21:30, самовиніс до 21:45", "Зона А: мін. 199 грн + 60 грн, від 499 грн безкоштовно", "Зона Б: мін. 300 грн + 70 грн, від 500 грн безкоштовно", "Зона С: мін. 699 грн + 150 грн, від 1000 грн безкоштовно"] },
    { cityId: "ua_vinnytsia", title: "Вінниця", mapQuery: "Вінниця", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: мін. 250 грн + 60 грн, від 500 грн безкоштовно", "Зона Б: мін. 399 грн + 70 грн, від 700 грн безкоштовно", "Зона С: мін. 800 грн + 150 грн, від 1300 грн безкоштовно (онлайн оплата)", "Зона D: мін. 1000 грн + 250 грн, від 1700 грн безкоштовно (онлайн оплата)", "Режим служба доставки: А 399+80 / від 799; Б 499+80 / від 899; С 799+200"] },
    { cityId: "ua_dnipro", title: "Дніпро", mapQuery: "Дніпро", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: мін. 399 грн + 60 грн, від 599 грн безкоштовно", "Зона Б: мін. 499 грн + 70 грн, від 699 грн безкоштовно", "Зона С: мін. 799 грн + 150 грн, від 1500 грн безкоштовно", "Зона D: мін. 799 грн + 200 грн, від 1700 грн безкоштовно", "Режим служба доставки: А 399+80 / від 699; Б 699+100 / від 799"] },
    { cityId: "ua_zhytomyr", title: "Житомир", mapQuery: "Житомир", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: від 500 грн безкоштовно, менше +60 грн", "Зона Б: від 1000 грн безкоштовно або 100 грн доставка", "Зона С: мін. 899 грн + 150 грн, від 1699 грн безкоштовно"] },
    { cityId: "ua_avantgarda", title: "ЖК 7небо / ЖК Артвіль", mapQuery: "ЖК 7 Небо Одеса", lines: ["Прийом замовлень: доставка 10:00–21:30, самовиніс до 21:45", "Зона А ЖК: безкоштовна доставка, без мінімального замовлення", "Далі: від 399 грн + 50 грн, від 499 грн безкоштовно", "Зона Б: 399 + 65, від 599 безкоштовно", "Зона С: 499 + 100, від 799 безкоштовно"] },
    { cityId: "ua_ivano_frankivsk", title: "Івано-Франківськ", mapQuery: "Івано-Франківськ", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 399 + 60, від 500 безкоштовно", "Зона Б: 400 + 70, від 600 безкоштовно", "Зона С: 600 + 150, від 1300 безкоштовно (повна оплата)", "Режим служба доставки: А 399+80 / від 799; Б 499+80 / від 899; С 799+200"] },
    { cityId: "ua_irpin", title: "Ірпінь / Гостомель / Буча", mapQuery: "Ірпінь", lines: ["Прийом замовлень: доставка 10:00–21:30, самовиніс до 21:45", "Зона А: 200 + 50, від 549 безкоштовно", "Зона Б: 400 + 70, від 800 безкоштовно", "Зона С: 800 + 150, від 1300 безкоштовно (повна передплата)", "Зона D: 999 + 200, від 1500 + 150 (повна передплата)"] },
    { cityId: "ua_izmail", title: "Ізмаїл", mapQuery: "Ізмаїл", lines: ["Прийом замовлень: доставка 10:00–21:30, самовиніс до 21:45", "Зона А: від 400 безкоштовно, менше +60", "Зона Б: 500 + 70 або від 800 безкоштовно"] },
    { cityId: "ua_kyiv", title: "Київ", mapQuery: "Київ", lines: ["Правий берег: доставка 10:00–21:00, самовиніс до 21:30", "Лівий берег: доставка 10:00–21:30, самовиніс до 21:45", "Зона А: 399 + 70, від 699 безкоштовно", "Зона Б: 499 + 70, від 899 безкоштовно", "Зона С: від 899 + 150, від 1999 безкоштовно (повна передплата)", "Зона D: від 1000 + 200, від 2000 безкоштовно (повна передплата)", "Режим служба доставки: А 499+70 / від 799; Б 499+130 / від 1099; С 899+200"] },
    { cityId: "ua_kropyvnytskyi", title: "Кропивницький", mapQuery: "Кропивницький", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 199 + 60, від 499 безкоштовно", "Зона Б: 499 + 60, від 699 безкоштовно", "Зона С: 799 + 150, від 1199 безкоштовно (повна оплата)", "Режим служба доставки: А 399+80 / від 799; Б 499+80 / від 899; С 799+200"] },
    { cityId: "ua_lutsk", title: "Луцьк", mapQuery: "Луцьк", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 299 + 60, від 500 безкоштовно", "Зона Б: 599 + 60, від 799 безкоштовно", "Режим служба доставки: А 399+80 / від 799; Б 499+80 / від 899; С 799+200"] },
    { cityId: "ua_lviv", title: "Львів", mapQuery: "Львів", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 499 + 80, від 699 безкоштовно", "Зона Б: 499 + 80, від 799 безкоштовно", "Зона С: від 799 + 150, від 1500 безкоштовно (повна передплата)", "Режим служба доставки: А 499+80 / від 799; Б 499+80 / від 899; С 799+200"] },
    { cityId: "ua_odesa", title: "Одеса", mapQuery: "Одеса", lines: ["Прийом замовлень: доставка 10:00–21:30, самовиніс до 21:45", "Зона А: 399 + 50, від 499 безкоштовно", "Зона Б: 399 + 65, від 599 безкоштовно", "Селище Котовського: 399 + 65, від 799 безкоштовно", "Зона С: 399 + 89, від 799 безкоштовно (повна передплата)", "Усатове / Нерубайське: 499 + 150 (повна передплата)", "Дачне: 1000 + 200 (повна передплата)"] },
    { cityId: "ua_mykolaiv", title: "Миколаїв", mapQuery: "Миколаїв", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 249 + 70, від 499 безкоштовно", "Зона Б: 399 + 70, від 599 безкоштовно", "Зона С: 599 + 200, від 1000 безкоштовно (повна оплата)"] },
    { cityId: "ua_ternopil", title: "Тернопіль", mapQuery: "Тернопіль", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 399 + 60, від 599 безкоштовно", "Зона Б: 599 + 100, від 1000 безкоштовно"] },
    { cityId: "ua_chornomorsk", title: "Чорноморськ", mapQuery: "Чорноморськ", lines: ["Прийом замовлень: доставка 10:00–21:30, самовиніс до 21:45", "Зона А: від 300 безкоштовно, менше +60", "Зона Б: 600 + 120, від 1000 безкоштовно", "Зона С: 600 + 120 або від 1000 безкоштовно (уточнюйте у оператора)"] },
    { cityId: "ua_kharkiv", title: "Харків", mapQuery: "Харків", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 249 + 50, від 499 безкоштовно", "Зона Б: 399 + 50, від 699 безкоштовно (з 20:00 повна передплата)", "Зона С: 599 + 140, від 999 безкоштовно (з 19:30 повна передплата)", "Зона D: 1000 + 200, від 1500 безкоштовно (повна передплата)", "Режим служба доставки: А 399+60 / від 599; Б 499+80 / від 799; С 699+150 / від 1099; D 1000+250 / від 1700"] },
    { cityId: "ua_khmelnytskyi", title: "Хмельницький", mapQuery: "Хмельницький", lines: ["Прийом замовлень: доставка 10:00–21:00, самовиніс до 21:30", "Зона А: 200 + 50, від 500 безкоштовно", "Зона Б: 300 + 80, від 650 безкоштовно", "Режим служба доставки: А 399+80 / від 799; Б 499+80 / від 899; С 799+200"] },
]

const RU_SECTIONS: DeliverySection[] = [
    { cityId: "ua_bila_tserkva", title: "Белая Церковь", mapQuery: "Белая Церковь", lines: ["Приём заказов: доставка 10:00–21:30, самовывоз до 21:45", "Зона А: 199 + 60, от 499 бесплатно", "Зона Б: 300 + 70, от 500 бесплатно", "Зона С: 699 + 150, от 1000 бесплатно"] },
    { cityId: "ua_vinnytsia", title: "Винница", mapQuery: "Винница", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 250 + 50, от 500 бесплатно", "Зона Б: 500 + 70, от 700 бесплатно", "Зона С: 800 + 150, от 1300 бесплатно (онлайн)", "Зона D: 1000 + 250, от 1700 бесплатно (онлайн)"] },
    { cityId: "ua_dnipro", title: "Днепр", mapQuery: "Днепр", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 399 + 50, от 599 бесплатно", "Зона Б: 399 + 65, от 699 бесплатно", "Зона С: 799 + 150, от 1500 бесплатно", "Зона D: 799 + 200, от 1700 бесплатно"] },
    { cityId: "ua_zhytomyr", title: "Житомир", mapQuery: "Житомир", lines: ["Зона А: от 500 бесплатно, меньше +60", "Зона Б: от 1000 бесплатно или +100", "Зона С: 899 + 150, от 1699 бесплатно"] },
    { cityId: "ua_avantgarda", title: "ЖК 7небо / ЖК Артвиль", mapQuery: "ЖК 7 Небо Одесса", lines: ["Приём заказов: доставка 10:00–21:30, самовывоз до 21:45", "Зона А ЖК: бесплатная доставка без минимального заказа", "Далее: от 399 + 50, от 499 бесплатно", "Зона Б: 399 + 65, от 599 бесплатно", "Зона С: 499 + 100, от 799 бесплатно"] },
    { cityId: "ua_izmail", title: "Измаил", mapQuery: "Измаил", lines: ["Приём заказов: доставка 10:00–21:30, самовывоз до 21:45", "Зона А: от 400 бесплатно, меньше +60", "Зона Б: 500 + 70 или от 800 бесплатно"] },
    { cityId: "ua_ivano_frankivsk", title: "Ивано-Франковск", mapQuery: "Ивано-Франковск", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 250 + 60, от 500 бесплатно", "Зона Б: 400 + 60, от 600 бесплатно", "Зона С: 600 + 150, от 1300 бесплатно (полная оплата)"] },
    { cityId: "ua_irpin", title: "Ирпень / Гостомель / Буча", mapQuery: "Ирпень", lines: ["Приём заказов: доставка 10:00–21:30, самовывоз до 21:45", "Зона А: 200 + 50, от 549 бесплатно", "Зона Б: 400 + 70, от 800 бесплатно", "Зона С: 800 + 150, от 1300 бесплатно (полная предоплата)", "Зона D: 999 + 200, от 1500 + 150 (полная предоплата)"] },
    { cityId: "ua_kyiv", title: "Киев", mapQuery: "Киев", lines: ["Правый берег: доставка 10:00–21:00", "Левый берег: доставка 10:00–21:30", "Зона А: 399 + 70, от 699 бесплатно", "Зона Б: 399 + 70, от 899 бесплатно", "Зона С: от 899 + 150, от 1999 бесплатно", "Зона D: от 1000 + 200, от 2000 бесплатно"] },
    { cityId: "ua_kropyvnytskyi", title: "Кропивницкий", mapQuery: "Кропивницкий", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 199 + 60, от 499 бесплатно", "Зона Б: 499 + 60, от 699 бесплатно", "Зона С: 799 + 150, от 1199 бесплатно (полная оплата)"] },
    { cityId: "ua_lutsk", title: "Луцк", mapQuery: "Луцк", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 299 + 50, от 500 бесплатно", "Зона Б: 599 + 60, от 799 бесплатно"] },
    { cityId: "ua_lviv", title: "Львов", mapQuery: "Львов", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 399 + 80, от 699 бесплатно", "Зона Б: 499 + 80, от 799 бесплатно", "Зона С: от 799 + 150, от 1500 бесплатно (полная предоплата)"] },
    { cityId: "ua_mykolaiv", title: "Николаев", mapQuery: "Николаев", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 249 + 70, от 499 бесплатно", "Зона Б: 399 + 70, от 599 бесплатно", "Зона С: 599 + 200, от 1000 бесплатно (полная оплата)"] },
    { cityId: "ua_odesa", title: "Одесса", mapQuery: "Одесса", lines: ["Зона А: 399 + 50, от 499 бесплатно", "Зона Б: 399 + 65, от 599 бесплатно", "Котовского: 399 + 65, от 799 бесплатно", "Зона С: 399 + 89, от 799 бесплатно (полная предоплата)"] },
    { cityId: "ua_ternopil", title: "Тернополь", mapQuery: "Тернополь", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 399 + 60, от 599 бесплатно", "Зона Б: 599 + 100, от 1000 бесплатно"] },
    { cityId: "ua_chornomorsk", title: "Черноморск", mapQuery: "Черноморск Одесская область", lines: ["Приём заказов: доставка 10:00–21:30, самовывоз до 21:45", "Зона А: от 300 бесплатно, меньше +60", "Зона Б: 600 + 120, от 1000 бесплатно", "Зона С: 600 + 120 или от 1000 бесплатно (уточняйте у оператора)"] },
    { cityId: "ua_kharkiv", title: "Харьков", mapQuery: "Харьков", lines: ["Зона А: 249 + 50, от 499 бесплатно", "Зона Б: 399 + 50, от 699 бесплатно", "Зона С: от 599 + 140, от 999 бесплатно", "Зона D: 1000 + 200, от 1500 бесплатно"] },
    { cityId: "ua_khmelnytskyi", title: "Хмельницкий", mapQuery: "Хмельницкий", lines: ["Приём заказов: доставка 10:00–21:00, самовывоз до 21:30", "Зона А: 200 + 50, от 500 бесплатно", "Зона Б: 300 + 80, от 650 бесплатно"] },
]

const CS_SECTIONS: DeliverySection[] = [
    {
        cityId: "cz_praha",
        title: "Praha – zóny doručení",
        mapQuery: "Praha",
        lines: [
            "Zelená zóna (cca 4 km): min. 400 Kč, doprava 50 Kč (400–599 Kč), zdarma od 600 Kč",
            "Žlutá zóna (cca 6 km): min. 500 Kč, doprava 50 Kč (500–999 Kč), zdarma od 1000 Kč",
            "Šedá zóna (cca 10 km): min. 600 Kč, doprava 100 Kč (600–898 Kč), 50 Kč (899–1499 Kč), zdarma od 1500 Kč",
            "Čas doručení závisí na vzdálenosti a vytíženosti kuchyně. Ve špičce může být doručení delší.",
        ],
    },
]

const RU_PRAHA_SECTIONS: DeliverySection[] = [
    {
        cityId: "cz_praha",
        title: "Прага — зоны доставки",
        mapQuery: "Praha",
        lines: [
            "Зелёная зона (радиус ~4 км): мин. 400 Kč, доставка 50 Kč (400–599 Kč), бесплатно от 600 Kč",
            "Жёлтая зона (радиус ~6 км): мин. 500 Kč, доставка 50 Kč (500–999 Kč), бесплатно от 1000 Kč",
            "Серая зона (радиус ~10 км): мин. 600 Kč, доставка 100 Kč (600–898 Kč), 50 Kč (899–1499 Kč), бесплатно от 1500 Kč",
            "Время доставки зависит от расстояния и загруженности кухни. В пик доставка может быть дольше.",
        ],
    },
]

const UK_PRAHA_SECTIONS: DeliverySection[] = [
    {
        cityId: "cz_praha",
        title: "Прага — зони доставки",
        mapQuery: "Praha",
        lines: [
            "Зелена зона (радіус ~4 км): мін. 400 Kč, доставка 50 Kč (400–599 Kč), безкоштовно від 600 Kč",
            "Жовта зона (радіус ~6 км): мін. 500 Kč, доставка 50 Kč (500–999 Kč), безкоштовно від 1000 Kč",
            "Сіра зона (радіус ~10 км): мін. 600 Kč, доставка 100 Kč (600–898 Kč), 50 Kč (899–1499 Kč), безкоштовно від 1500 Kč",
            "Час доставки залежить від відстані та завантаженості кухні. У пік доставка може бути довшою.",
        ],
    },
]

export default function DeliveryPage() {
    const t = useTranslation()
    const [category, setCategory] = useState<CategoryId>("sets")
    const [cityId, setCityId] = useState<ShopCityId>(DEFAULT_SHOP_CITY_ID)
    const locale = useStaticPagesLocale()

    useEffect(() => {
        const syncCity = () => {
            try {
                setCityId(normalizeCity(localStorage.getItem(CITY_STORAGE)))
            } catch {
                setCityId(DEFAULT_SHOP_CITY_ID)
            }
        }
        syncCity()
        window.addEventListener("sushiboss:city-changed", syncCity)
        return () => window.removeEventListener("sushiboss:city-changed", syncCity)
    }, [])

    const copy = useMemo(() => {
        const isUkraineLocation = !isCzechShopCityId(cityId)
        const reorderSelectedFirst = (list: DeliverySection[]) => {
            const idx = list.findIndex(s => s.cityId === cityId)
            if (idx <= 0) return list
            return [list[idx], ...list.slice(0, idx), ...list.slice(idx + 1)]
        }

        if (!isUkraineLocation) {
            if (locale === "uk") {
                return {
                    badge: "Умови доставки",
                    title: "Умови доставки у Празі",
                    subtitle:
                        "Доставляємо свіжі суші та роли швидко і з турботою про кожного клієнта. Ознайомтеся з умовами доставки за зонами.",
                    mapTitle: "Карта зон доставки",
                    mapOpenAllLabel: "Відкрити повну мапу",
                    mapOpenCityLabel: "Відкрити на мапі",
                    blackout: [] as string[],
                    sections: UK_PRAHA_SECTIONS,
                }
            }
            if (locale === "ru") {
                return {
                    badge: "Условия доставки",
                    title: "Условия доставки в Праге",
                    subtitle:
                        "Доставляем свежие суши и роллы быстро и с заботой о каждом клиенте. Ознакомьтесь с условиями доставки по зонам.",
                    mapTitle: "Карта зон доставки",
                    mapOpenAllLabel: "Открыть полную карту",
                    mapOpenCityLabel: "Открыть на карте",
                    blackout: [] as string[],
                    sections: RU_PRAHA_SECTIONS,
                }
            }
            return {
                badge: "Dodací podmínky",
                title: "Podmínky doručení",
                subtitle:
                    "Doručujeme čerstvé sushi a rolky rychle a s péčí o každého zákazníka. Seznamte se s podmínkami doručení podle zón.",
                mapTitle: "Mapa doručovacích zón",
                mapOpenAllLabel: "Otevřít celou mapu",
                mapOpenCityLabel: "Otevřít na mapě",
                blackout: [] as string[],
                sections: CS_SECTIONS,
            }
        }

        if (locale === "uk") {
            return {
                badge: "Умови доставки",
                title: "Доставка по містах",
                subtitle: "Актуальні зони, мінімальні суми замовлення та вартість доставки.",
                mapTitle: "Карта зон доставки",
                mapOpenAllLabel: "Відкрити повну мапу",
                mapOpenCityLabel: "Відкрити на мапі",
                blackout: UK_BLACKOUT,
                sections: reorderSelectedFirst(UK_SECTIONS),
            }
        }

        if (locale === "ru") {
            return {
                badge: "Условия доставки",
                title: "Доставка по городам",
                subtitle: "Актуальные зоны, минимальные суммы заказа и стоимость доставки.",
                mapTitle: "Карта зон доставки",
                mapOpenAllLabel: "Открыть полную карту",
                mapOpenCityLabel: "Открыть на карте",
                blackout: RU_BLACKOUT,
                sections: reorderSelectedFirst(RU_SECTIONS),
            }
        }

        return {
            badge: "Условия доставки",
            title: "Доставка по городам",
            subtitle: "Актуальные зоны, минимальные суммы заказа и стоимость доставки.",
            mapTitle: "Карта зон доставки",
            mapOpenAllLabel: "Открыть полную карту",
            mapOpenCityLabel: "Открыть на карте",
            blackout: RU_BLACKOUT,
            sections: reorderSelectedFirst(RU_SECTIONS),
        }
    }, [cityId, locale])

    const deliveryMap = useMemo(() => getDeliveryMapUrls(cityId), [cityId])

    const sectionMapHref = (section: DeliverySection) => {
        if (section.mapQuery) return buildCitySearchMapHref(section.mapQuery)
        const urls = section.mapRegionId
            ? getDeliveryMapUrlsForRegion(section.mapRegionId)
            : getDeliveryMapUrls(section.cityId)
        return urls.publicUrl
    }

    return (
        <div className="relative flex min-h-full w-full flex-1 flex-col">
            <CategoryRail
                mode="desktop"
                categories={t.shop.categories}
                active={category}
                onChange={setCategory}
                linkHrefFor={id => `/shop/${id}`}
            />
            <div className="relative z-10 flex w-full flex-1 flex-col">
                <div className="flex min-h-0 flex-1 flex-col md:flex-row md:items-start">
                    <div className="hidden shrink-0 border-black/10 dark:border-sushiboss-ash/10 md:block md:w-[4.5rem]" aria-hidden />
                    <div className="relative min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
                        <div className="border-b border-black/10 pb-3 dark:border-sushiboss-ash/10 md:hidden">
                            <CategoryRail
                                mode="mobile"
                                categories={t.shop.categories}
                                active={category}
                                onChange={setCategory}
                                linkHrefFor={id => `/shop/${id}`}
                            />
                        </div>

                        <div
                            className="pointer-events-none absolute inset-0 opacity-[0.13] dark:opacity-[0.22]"
                            style={{
                                backgroundImage: 'url("/images/bg/cloud_type2.png"), url("/images/bg/cloud_type2.png")',
                                backgroundRepeat: "no-repeat, no-repeat",
                                backgroundPosition: "16% 20%, 85% 75%",
                                backgroundSize: "300px auto, 360px auto",
                            }}
                            aria-hidden
                        />

                        <section className="relative mx-auto max-w-6xl rounded-3xl border border-black/10 bg-white/65 p-5 shadow-[0_24px_80px_-34px_rgba(0,0,0,0.35)] backdrop-blur-xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]/75 dark:shadow-[0_32px_100px_-42px_rgba(0,0,0,0.85)] sm:p-7">
                            <p className="inline-flex rounded-full border border-sushiboss-brown/40 bg-sushiboss-brown/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sushiboss-brown dark:text-red-200/90">
                                {copy.badge}
                            </p>
                            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-4xl">
                                {copy.title}
                            </h1>
                            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash">{copy.subtitle}</p>

                            {copy.blackout.length > 0 ? (
                                <div className="mt-6 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100">
                                    {copy.blackout.map((l) => (
                                        <p key={l}>{l}</p>
                                    ))}
                                </div>
                            ) : null}

                            <article className="mt-6 rounded-2xl border border-black/10 bg-zinc-100/75 p-3 shadow-sm dark:border-sushiboss-ash/20 dark:bg-[#0d1410]">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <h2 className="text-base font-semibold text-zinc-900 dark:text-sushiboss-dust">{copy.mapTitle}</h2>
                                    <a
                                        href={deliveryMap.publicUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rounded-full border border-sushiboss-brown/40 bg-sushiboss-brown/10 px-3 py-1 text-xs font-semibold text-sushiboss-brown transition hover:bg-sushiboss-brown/20 dark:text-red-200"
                                    >
                                        {copy.mapOpenAllLabel}
                                    </a>
                                </div>
                                <div className="overflow-hidden rounded-xl border border-black/10 dark:border-sushiboss-ash/15">
                                    <iframe
                                        key={deliveryMap.embedUrl}
                                        title={copy.mapOpenAllLabel}
                                        src={deliveryMap.embedUrl}
                                        className="h-[360px] w-full md:h-[420px]"
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                    />
                                </div>
                            </article>

                            <div className="mt-6 grid gap-4">
                                {copy.sections.map((section) => (
                                    <article key={section.title} className="rounded-2xl border border-black/10 bg-zinc-100/75 p-4 shadow-sm dark:border-sushiboss-ash/20 dark:bg-[#0d1410]">
                                        <div className="flex items-center justify-between gap-3">
                                            <h2 className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust">{section.title}</h2>
                                            <a
                                                href={sectionMapHref(section)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="shrink-0 rounded-full border border-black/15 px-3 py-1 text-xs font-semibold text-zinc-700 transition hover:bg-black/5 dark:border-sushiboss-ash/25 dark:text-sushiboss-ash dark:hover:bg-white/5"
                                            >
                                                {copy.mapOpenCityLabel}
                                            </a>
                                        </div>
                                        <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">
                                            {section.lines.map((line) => (
                                                <li key={line}>{line}</li>
                                            ))}
                                        </ul>
                                    </article>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}

