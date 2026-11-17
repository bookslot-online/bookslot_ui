import type { Locale, ShopCityId } from "@/lib/i18n/types"
import { isCzechShopCityId } from "@/lib/sushiboss/shopBranches"

/** Hero / product imagery — local files under /public/images */
export type HeroSlide = { src: string; alt: string; width: number; height: number }

const HERO_PRAGUE_W = 2146
const HERO_PRAGUE_H = 733

const HERO_SLIDES_UA: HeroSlide[] = [
    { src: "/images/hero/ua/hero_ua_careers.jpg", alt: "Приєднуйся до команди SushiBoss", width: 1024, height: 342 },
    { src: "/images/hero/ua/hero_ua_pickup.jpg", alt: "Самовивіз — замовлення на 100 грн менше", width: 1024, height: 334 },
    { src: "/images/hero/ua/hero_ua_burgers.jpg", alt: "Суші бургери від 199 грн", width: 1024, height: 342 },
    { src: "/images/hero/ua/hero_ua_birthday.jpg", alt: "Знижка 10% для іменинників на все меню", width: 1024, height: 340 },
]

const HERO_SLIDES_CZ: HeroSlide[] = [
    { src: "/images/hero/cz/hero_cz_august_set.jpg", alt: "Srpnový set za 699 Kč + rolka Philadelphia jako dárek", width: 2138, height: 736 },
    { src: "/images/hero/cz/hero_cz_free_roll.jpg", alt: "Objednejte si od 899 Kč a získejte rolku zdarma", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/cz/hero_cz_birthday.jpg", alt: "Všem oslavencům darujeme slevu 10 %", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/cz/hero_cz_lazy_roll.jpg", alt: "50 % sleva na druhou rolku Lazy Roll — 2 rolky celkem za 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/cz/hero_cz_burger.jpg", alt: "Sushi burger od 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_EN: HeroSlide[] = [
    { src: "/images/hero/en/hero_en_august_set.jpg", alt: "August set for 699 Kč + a free Philadelphia roll", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/en/hero_en_free_roll.jpg", alt: "Order from 899 Kč and get a free roll", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/en/hero_en_birthday.jpg", alt: "All celebrants get a 10% discount", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/en/hero_en_lazy_roll.jpg", alt: "50% off the second Lazy Roll — 2 rolls for 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/en/hero_en_burger.jpg", alt: "Sushi burger from 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_UK: HeroSlide[] = [
    { src: "/images/hero/uk/hero_uk_august_set.jpg", alt: "Серпневий сет за 699 Kč + рол Філадельфія у подарунок", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/uk/hero_uk_free_roll.jpg", alt: "Замовляйте від 899 Kč і отримайте рол у подарунок", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/uk/hero_uk_birthday.jpg", alt: "Усім іменинникам даруємо знижку 10%", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/uk/hero_uk_lazy_roll.jpg", alt: "−50% на другий рол Lazy Roll — 2 роли разом за 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/uk/hero_uk_burger.jpg", alt: "Суші бургер від 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_RU: HeroSlide[] = [
    { src: "/images/hero/ru/hero_ru_august_set.jpg", alt: "Августовский сет за 699 Kč + ролл Филадельфия в подарок", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/ru/hero_ru_free_roll.jpg", alt: "Закажите от 899 Kč и получите ролл в подарок", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/ru/hero_ru_birthday.jpg", alt: "Всем именинникам дарим скидку 10%", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/ru/hero_ru_lazy_roll.jpg", alt: "−50% на второй ролл Lazy Roll — 2 ролла за 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/ru/hero_ru_burger.jpg", alt: "Суши бургер от 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_PL: HeroSlide[] = [
    { src: "/images/hero/pl/hero_pl_august_set.jpg", alt: "Sierpniowy zestaw za 699 Kč + rolka Philadelphia gratis", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pl/hero_pl_free_roll.jpg", alt: "Zamów od 899 Kč i otrzymaj rolkę gratis", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pl/hero_pl_birthday.jpg", alt: "Wszystkim solenizantom dajemy zniżkę 10%", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pl/hero_pl_lazy_roll.jpg", alt: "−50% na drugą rolkę Lazy Roll — 2 rolki za 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pl/hero_pl_burger.jpg", alt: "Sushi burger od 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_DE: HeroSlide[] = [
    { src: "/images/hero/de/hero_de_august_set.jpg", alt: "August-Set für 699 Kč + Philadelphia-Rolle gratis", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/de/hero_de_free_roll.jpg", alt: "Bestellen Sie ab 899 Kč und erhalten Sie eine Rolle gratis", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/de/hero_de_birthday.jpg", alt: "Allen Geburtstagskindern schenken wir 10 % Rabatt", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/de/hero_de_lazy_roll.jpg", alt: "−50 % Rabatt auf die zweite Lazy-Roll — 2 Rollen für 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/de/hero_de_burger.jpg", alt: "Sushi Burger ab 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_FR: HeroSlide[] = [
    { src: "/images/hero/fr/hero_fr_august_set.jpg", alt: "Set d’août à 699 Kč + un roll Philadelphia offert", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/fr/hero_fr_free_roll.jpg", alt: "Commandez dès 899 Kč et recevez un roll offert", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/fr/hero_fr_birthday.jpg", alt: "Pour votre anniversaire, profitez de −10 %", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/fr/hero_fr_lazy_roll.jpg", alt: "−50 % sur le deuxième Lazy Roll — 2 rolls pour 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/fr/hero_fr_burger.jpg", alt: "Sushi burger à partir de 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_ES: HeroSlide[] = [
    { src: "/images/hero/es/hero_es_august_set.jpg", alt: "Set de agosto por 699 Kč + roll Philadelphia de regalo", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/es/hero_es_free_roll.jpg", alt: "Pídelo desde 899 Kč y llévate un roll de regalo", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/es/hero_es_birthday.jpg", alt: "A todos los cumpleañeros les regalamos un 10% de descuento", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/es/hero_es_lazy_roll.jpg", alt: "−50% de descuento en el segundo Lazy Roll — 2 rolls por 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/es/hero_es_burger.jpg", alt: "Sushi burger desde 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

const HERO_SLIDES_CZ_PT: HeroSlide[] = [
    { src: "/images/hero/pt/hero_pt_august_set.jpg", alt: "Set de agosto por 699 Kč + roll Philadelphia grátis", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pt/hero_pt_free_roll.jpg", alt: "Peça a partir de 899 Kč e receba um roll grátis", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pt/hero_pt_birthday.jpg", alt: "A todos os aniversariantes oferecemos 10% de desconto", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pt/hero_pt_lazy_roll.jpg", alt: "−50% no segundo Lazy Roll — 2 rolls por 269 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
    { src: "/images/hero/pt/hero_pt_burger.jpg", alt: "Sushi burger a partir de 250 Kč", width: HERO_PRAGUE_W, height: HERO_PRAGUE_H },
]

/** Prague promo banners follow UI language; Ukrainian cities keep the UAH set. */
export function getHeroSlides(cityId: ShopCityId, locale: Locale = "en"): HeroSlide[] {
    if (!isCzechShopCityId(cityId)) return HERO_SLIDES_UA
    if (locale === "cs") return HERO_SLIDES_CZ
    if (locale === "uk") return HERO_SLIDES_CZ_UK
    if (locale === "ru") return HERO_SLIDES_CZ_RU
    if (locale === "pl") return HERO_SLIDES_CZ_PL
    if (locale === "de") return HERO_SLIDES_CZ_DE
    if (locale === "fr") return HERO_SLIDES_CZ_FR
    if (locale === "es") return HERO_SLIDES_CZ_ES
    if (locale === "pt-BR") return HERO_SLIDES_CZ_PT
    return HERO_SLIDES_CZ_EN
}

export const PRODUCT_IMAGES = [
    "/images/products/p-01.jpg",
    "/images/products/p-02.jpg",
    "/images/products/p-03.jpg",
    "/images/products/p-04.jpg",
    "/images/products/p-05.jpg",
    "/images/products/p-06.jpg",
] as const

/** Real set photos — filenames in /public/images/products/sets */
export const SET_PRODUCT_IMAGE_PATHS = [
    "/images/products/sets/set_double_fish.png",
    "/images/products/sets/set_philadelphia_1-4_kg.png",
    "/images/products/sets/set_philadelphia_50-50.png",
    "/images/products/sets/horky_hot_set.png",
    "/images/products/sets/set_sushi_sigma.png",
    "/images/products/sets/set_sushi_2kg_happiness.jpg",
    "/images/products/sets/set_ahoj_leto_darek.jpg",
    "/images/products/sets/set_summer_box_15kg_roll_zdarma.jpg",
    "/images/products/sets/set_cervna_13kg.jpg",
    "/images/products/sets/set_velka_parta_2kg.jpg",
] as const

/** Roll photos — filenames in /public/images/products/rolls */
export const ROLL_PRODUCT_IMAGE_PATHS = [
    "/images/products/rolls/roll_philadelphia.jpg",
    "/images/products/rolls/roll_philadelphia_s_uhorem.jpg",
    "/images/products/rolls/roll_avokado_smazeny_losos.jpg",
    "/images/products/rolls/california_roll_v_sezamu.jpg",
    "/images/products/rolls/california_roll_v_masagu.jpg",
    "/images/products/rolls/roll_avokado_s_krevetou.jpg",
    "/images/products/rolls/liny_tempura_roll.jpg",
    "/images/products/rolls/roll_letni.jpg",
    "/images/products/rolls/roll_hot_ayashi.jpg",
    "/images/products/rolls/roll_hot_italiano.jpg",
    "/images/products/rolls/roll_hot_syrova.jpg",
    "/images/products/rolls/roll_kreveta_crunch_mix.jpg",
    "/images/products/rolls/roll_pecena_philadelphia_s_krevetami.jpg",
    "/images/products/rolls/roll_pecena_philadelphia_s_krevetami_229.jpg",
    "/images/products/rolls/roll_philadelphia_s_tunakem_classic.jpg",
    "/images/products/rolls/roll_philadelphia_s_tunakem.jpg",
    "/images/products/rolls/roll_aljasky.jpg",
    "/images/products/rolls/roll_alaska_crunch_mango_cucumber.jpg",
    "/images/products/rolls/roll_futomaki_s_lososem.jpg",
    "/images/products/rolls/roll_kralovna.jpg",
    "/images/products/rolls/roll_futomaki_s_tunakem.jpg",
    "/images/products/rolls/roll_futomaki_s_krevetou_v_tempure_a_mangem.jpg",
    "/images/products/rolls/roll_fila_crunch_s_mangem_a_avokadem.jpg",
    "/images/products/rolls/roll_tunak_v_tempure.jpg",
    "/images/products/rolls/roll_v_okurce_se_smazenym_lososem_a_mangem.jpg",
    "/images/products/rolls/roll_teriyaki_v_tempure.jpg",
    "/images/products/rolls/mini_roll_filo.jpg",
    "/images/products/rolls/mini_roll_letni.jpg",
    "/images/products/rolls/roll_lazy_mango_mix.jpg",
    "/images/products/rolls/roll_alaska_s_krevetou.jpg",
    "/images/products/rolls/roll_philadelphia_classic.jpg",
    "/images/products/rolls/roll_pecena_sopka_s_tunakem.jpg",
    "/images/products/rolls/roll_od_phila_surimy.jpg",
    "/images/products/rolls/roll_lazy_losos.jpg",
    "/images/products/rolls/roll_philadelphia_v_sezamu.jpg",
    "/images/products/rolls/roll_lazy_teriyaki.jpg",
    "/images/products/rolls/roll_philadelphia_lux.jpg",
    "/images/products/rolls/roll_vulkan_white.jpg",
    "/images/products/rolls/roll_vulkan_losos.jpg",
    "/images/products/rolls/roll_dva_syry.jpg",
    "/images/products/rolls/roll_kremova_rolada_teriyaki.jpg",
    "/images/products/rolls/california_roll_v_tempure.jpg",
    "/images/products/rolls/roll_firemni_v_tempure.jpg",
    "/images/products/rolls/roll_boss_v_tempure.jpg",
    "/images/products/rolls/mini_roll_s_avokadem.jpg",
    "/images/products/rolls/mini_roll_se_syrem.jpg",
    "/images/products/rolls/mini_roll_s_uhorem.jpg",
    "/images/products/rolls/mini_roll_s_lososem.jpg",
    "/images/products/rolls/mini_roll_s_okurkou.jpg",
    "/images/products/rolls/mini_roll_s_tunakem.jpg",
    "/images/products/rolls/mini_roll_s_teriyaki.jpg",
] as const

/** Fish-dog photos — /public/images/products/fishDogs (must match real filenames) */
export const FISH_DOG_PRODUCT_IMAGE_PATHS = [
    "/images/products/fishDogs/set_fish_dog.jpg",
    "/images/products/fishDogs/set_mini_fish_dog.jpg",
    "/images/products/fishDogs/fish_dog_s_tunakem.jpg",
    "/images/products/fishDogs/fish_dog_s_krevetou.jpg",
    "/images/products/fishDogs/fish_dog_s_lososem.jpg",
    "/images/products/fishDogs/fish_dog_crunch_mix.jpg",
    "/images/products/fishDogs/fish_dog_kureci_crunch.jpg",
    "/images/products/fishDogs/fish_dog_mini_s_krevetou.jpg",
    "/images/products/fishDogs/fish_dog_mini_s_lososem.jpg",
    "/images/products/fishDogs/fish_dog_mini_s_tunakem.jpg",
] as const

/** Sushi pieces — /public/images/products/sushi */
export const SUSHI_PRODUCT_IMAGE_PATHS = [
    "/images/products/sushi/sushi_s_tunakem.jpg",
    "/images/products/sushi/sushi_s_lososem.jpg",
    "/images/products/sushi/sushi_s_tygri_krevetou.png",
    "/images/products/sushi/sushi_s_uhorem.png",
] as const

/** Sushi burgers — /public/images/products/burgers */
export const BURGER_PRODUCT_IMAGE_PATHS = [
    "/images/products/burgers/sushi_burger_uzene_kure.jpg",
    "/images/products/burgers/sushi_burger_s_lososem.jpg",
    "/images/products/burgers/sushi_burger_s_krevetami.jpg",
] as const

/** Condiments & add-ons — /public/images/products/extras (must match seed filenames) */
export const EXTRA_PRODUCT_IMAGE_PATHS = [
    "/images/products/extras/unagi_souce_20g.jpg",
    "/images/products/extras/sushi_addings_set.jpg",
    "/images/products/extras/sushi_sticks.jpg",
    "/images/products/extras/sushi_zazvar.jpg",
    "/images/products/extras/sushi_wasabi.jpg",
    "/images/products/extras/soy_souce.jpg",
] as const

/** Soft drinks — /public/images/products/drinks (must match seed filenames) */
export const DRINK_PRODUCT_IMAGE_PATHS = [
    "/images/products/drinks/coca-cola-0_33l.png",
    "/images/products/drinks/coca-cola-0_5l.png",
    "/images/products/drinks/coca-cola-zero-0_33l.png",
    "/images/products/drinks/coca-cola-zero-0_5l.png",
    "/images/products/drinks/fanta-0_33l.png",
    "/images/products/drinks/fanta-0_5l.png",
    "/images/products/drinks/sprite-0_33l.png",
    "/images/products/drinks/sprite-0_5l.png",
] as const
