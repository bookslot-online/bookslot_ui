import type { Locale } from "../types"
import { publicOfferByLocale, type PublicOfferCopy } from "./publicOfferContent"

type Section = { heading: string; paragraphs?: string[]; items?: string[] }
type Benefit = { title: string; text: string }

type AboutCopy = {
    badge: string
    title: string
    p1: string
    p2: string
    cityTitle: string
    citySubtitle: string
}

type ProductUseCopy = { badge: string; title: string; paragraphs: string[] }
type ShelfLifeCopy = { badge: string; title: string; paragraphs: string[] }
type CaloriesCopy = { badge: string; title: string; paragraphs: string[] }
type PrivacyCopy = { badge: string; title: string; subtitle: string; sections: Section[] }
type PaymentCopy = {
    badge: string
    title: string
    intro: string
    available: string
    cash: string
    card: string
    stripe: string
    legal: string
    contactLead: string
}
type FranchiseCopy = {
    pageTitle: string
    intro: string[]
    whatYouGetTitle: string
    whatYouGetItems: string[]
    managerNote: string
    aboutTitle: string
    aboutBody: string[]
    benefitsTitle: string
    benefits: Benefit[]
    phasesTitle: string
    phases: string[]
    formTitle: string
    formDescription: string
    fields: { name: string; phone: string; submit: string }
}

type StaticPages = {
    about: AboutCopy
    productUse: ProductUseCopy
    shelfLife: ShelfLifeCopy
    publicOffer: PublicOfferCopy
    calories: CaloriesCopy
    privacy: PrivacyCopy
    payment: PaymentCopy
    franchise: FranchiseCopy
}

const enBase: StaticPages = {
    about: {
        badge: "Who we are?",
        title: "SUSHIBOSS is a modern sushi delivery brand",
        p1: "SUSHIBOSS brings a new level of quality and taste to Prague. We are not just another sushi restaurant - we create an experience you remember.",
        p2: "Every day we work with fresh ingredients, follow trends, and continuously improve our menu. We care about details - from fish selection to the final presentation of each set.",
        cityTitle: "SUSHIBOSS Prague",
        citySubtitle: "Fresh sushi, modern interior, and fast delivery. Order and enjoy it like a BOSS.",
    },
    productUse: {
        badge: "Responsibility",
        title: "Product responsibility & usage recommendations",
        paragraphs: [
            "We inform you that the Czech Ministry of Health does not recommend that children consume products containing raw fish, seafood, and other potentially allergenic ingredients without prior heat treatment.",
            "The management of the establishment is not liable for any adverse health effects in children that may result from consuming our products.",
            "The decision whether children eat our dishes rests entirely with the purchaser (parents or legal guardians). Before ordering, we recommend reviewing product composition and individual health conditions.",
        ],
    },
    shelfLife: {
        badge: "Shelf life",
        title: "Product shelf life",
        paragraphs: [
            "Applies to: shelf life and consumption time limits.",
            "Our dishes are prepared exclusively to order and delivered fresh.",
            "Recommended consumption time: within 3 hours after preparation.",
            "When stored in a refrigerator (at +2 ... +6 C), no longer than 12 hours.",
            "At +8 C and above, consume within 2 hours.",
            "The preparation time of your order is shown on your receipt.",
            "Please use it as guidance when determining a safe consumption window.",
            "We do not recommend consuming products after the stated period or reheating dishes with thermally unprocessed fish.",
            "The company is not responsible for product quality after the recommended consumption period.",
        ],
    },
    publicOffer: publicOfferByLocale.en,
    calories: {
        badge: "Information",
        title: "Calorie information for dishes",
        paragraphs: [
            "The website is currently updating the section with details about calories, nutritional value, and dish composition.",
            "We understand how important complete information is for customers who track their diet or have individual dietary needs, so we are already implementing this feature.",
            "The Nutrition section is currently under technical development, and calorie information for each item will be available on our website soon in the appropriate format.",
            "Until then, you can always contact us directly - we will provide approximate information about specific ingredients upon request.",
            "Thank you for your understanding and trust.",
        ],
    },
    privacy: {
        badge: "Legal",
        title: "Privacy policy",
        subtitle: "Personal data processing (GDPR)",
        sections: [
            {
                heading: "1. General provisions",
                paragraphs: [
                    "This document describes the principles of personal data processing in accordance with Regulation (EU) 2016/679 of the European Parliament and of the Council (GDPR) and related legal regulations of the Czech Republic. These rules apply to all personal data processed by the website operator (the Controller).",
                    "The Controller places maximum emphasis on protecting users' privacy and personal data and ensures processing in accordance with applicable law.",
                ],
            },
            {
                heading: "2. Terms used",
                items: [
                    "Personal data - any information relating to an identified or identifiable natural person.",
                    "Processing - any operation or set of operations performed on personal data, whether automated or manual.",
                    "User - any natural person who visits the Controller's website.",
                    "Controller - the entity determining the purposes and means of personal data processing.",
                ],
            },
        ],
    },
    payment: {
        badge: "Order payment",
        title: "Payment methods",
        intro: "We care about your comfort, so we offer convenient and transparent payment methods. You can choose the best option while placing your order.",
        available: "The following payment methods are currently available:",
        cash: "Cash payment in Czech crowns to the courier upon delivery.",
        card: "Card payment via courier terminal (Visa/MasterCard, Apple Pay, Google Pay).",
        stripe: "Secure online payment via Stripe during checkout.",
        legal: "All payments are processed in CZK according to Czech law. A receipt is provided with each order.",
        contactLead: "Questions about payment? Our manager will help:",
    },
    franchise: {
        pageTitle: "Buy a SushiBos franchise",
        intro: [
            "Launch your own sushi delivery business with a brand that trains, supports, and helps you achieve results.",
            "We do not just sell franchises - we help you go from launch to stable operations.",
            "You get team training, startup solutions, and support throughout key stages.",
        ],
        whatYouGetTitle: "What you get",
        whatYouGetItems: [
            "training and support from SushiBos team",
            "help with launch and process setup",
            "clear business model",
            "hands-on support toward measurable results",
            "investment payback perspective in a reasonable period",
        ],
        managerNote: "Ask our business manager for details about terms, launch process, and partnership.",
        aboutTitle: "About the company",
        aboutBody: [
            "SUSHIBOSS is a unique business format built on personal experience and lessons learned.",
            "The company has over 5 years of practical experience launching food concepts in multiple formats.",
        ],
        benefitsTitle: "SushiBoss franchise benefits",
        benefits: [],
        phasesTitle: "Opening stages",
        phases: [],
        formTitle: "Learn more and fill in the form",
        formDescription: "Leave your contact details and our managers will explain franchise options in detail.",
        fields: { name: "Name", phone: "Phone", submit: "Open questionnaire" },
    },
}

const csPages: StaticPages = {
    ...enBase,
    about: {
        badge: "Kdo jsme?",
        title: "SUSHIBOSS je moderni znacka rozvozu sushi",
        p1: "SUSHIBOSS je moderni znacka rozvozu sushi, ktera prinasi do Prahy novou uroven kvality a chuti. Nejsme jen dalsi sushi restaurace - tvorime zazitek, ktery si zapamatujes.",
        p2: "Kazdy den pracujeme s cerstvymi surovinami, sledujeme trendy a neustale zlepsujeme nase menu. Dbame na detaily - od vyberu ryb az po finalni prezentaci kazdeho setu.",
        cityTitle: "SUSHIBOSS Praha",
        citySubtitle: "Cerstve sushi, moderni interier a rychle doruceni. Objednej si a vychutnej si jako BOSS.",
    },
    productUse: {
        badge: "Odpovědnost a doporučení",
        title: "Odpovědnost a doporučení pro používání produktu",
        paragraphs: [
            "Upozorňujeme, že Ministerstvo zdravotnictví nedoporučuje dětem konzumovat výrobky obsahující syrové ryby, mořské plody a další potenciálně alergenní složky bez předchozí tepelné úpravy.",
            "Vedení podniku nenese odpovědnost za případné negativní zdravotní důsledky u dětí, které mohou vzniknout konzumací našich výrobků.",
            "Rozhodnutí o konzumaci našich pokrmů dětmi je zcela na kupujícím (rodičích nebo zákonných zástupcích). Doporučujeme před objednáním prostudovat složení výrobků a zohlednit individuální zdravotní stav.",
        ],
    },
    shelfLife: {
        badge: "Doba spotřeby",
        title: "Doba spotřeby produktu",
        paragraphs: [
            "Platí: trvanlivost a data spotřeby.",
            "Naše pokrmy jsou připravovány výhradně na objednávku a dodávány čerstvé.",
            "Optimální doba spotřeby: do 3 hodin od přípravy.",
            "Při skladování v chladničce (při teplotě +2 ... +6 °C) - ne déle než 12 hodin.",
            "Při teplotě +8 °C a vyšší - spotřebujte nejpozději do 2 hodin.",
            "Doba přípravy vaší objednávky je uvedena na vašem účtence.",
            "Používejte ji prosím jako vodítko při určování bezpečné doby spotřeby.",
            "Nedoporučujeme konzumovat produkt po uplynutí stanovené doby ani ohřívat pokrmy s tepelně neupravenými rybami.",
            "Společnost nenese odpovědnost za kvalitu produktů po doporučené době spotřeby.",
        ],
    },
    publicOffer: publicOfferByLocale.cs,
    calories: {
        badge: "Informace",
        title: "Informace o kalorickém obsahu pokrmů",
        paragraphs: [
            "Webové stránky aktuálně aktualizují sekci s podrobnostmi o kaloriích, nutriční hodnotě a složení pokrmů.",
            "Chápeme důležitost poskytování úplných informací zákazníkům, kteří sledují svůj jídelníček nebo mají individuální dietní potřeby, proto již pracujeme na implementaci této funkce.",
            "V současné době probíhá technický vývoj sekce Nutriční hodnota a v blízké budoucnosti budou informace o kalorickém obsahu každé housky k dispozici na našich webových stránkách v příslušném formátu.",
            "Do té doby nás můžete vždy kontaktovat přímo - poskytneme vám přibližné informace o konkrétních složkách na žádost.",
            "Děkujeme za pochopení a důvěru.",
        ],
    },
    privacy: {
        badge: "Právní informace",
        title: "Zásady ochrany osobních údajů",
        subtitle: "Zpracování osobních údajů (GDPR)",
        sections: [
            {
                heading: "1. Obecná ustanovení",
                paragraphs: [
                    "Tento dokument popisuje zásady zpracování osobních údajů v souladu s Nařízením Evropského parlamentu a Rady (EU) 2016/679 (GDPR) a souvisejícími právními předpisy České republiky. Tyto zásady se vztahují na všechny osobní údaje zpracovávané provozovatelem webových stránek (dále jen „Správce“).",
                    "Správce klade maximální důraz na ochranu soukromí a osobních údajů uživatelů a zajišťuje jejich zpracování v souladu s platnými právními předpisy.",
                ],
            },
            {
                heading: "2. Používané pojmy",
                items: [
                    "Osobní údaje – veškeré informace o identifikované nebo identifikovatelné fyzické osobě.",
                    "Zpracování – jakákoli operace nebo soubor operací s osobními údaji, ať už automatizovaně nebo manuálně.",
                    "Uživatel – každá fyzická osoba, která navštíví webové stránky Správce.",
                    "Správce – subjekt, který určuje účely a prostředky zpracování osobních údajů.",
                ],
            },
            {
                heading: "3. Rozsah zpracovávaných osobních údajů",
                paragraphs: ["Správce může zpracovávat zejména následující osobní údaje:"],
                items: ["jméno a příjmení,", "e-mailovou adresu,", "telefonní číslo,", "doručovací adresu,", "technické údaje (IP adresa, cookies, údaje o zařízení a prohlížeči)."],
            },
            {
                heading: "4. Účely zpracování osobních údajů",
                paragraphs: ["Osobní údaje jsou zpracovávány za účelem:"],
                items: ["vyřízení objednávek a poskytování služeb,", "komunikace se zákazníky,", "zasílání obchodních sdělení (se souhlasem uživatele),", "zlepšování kvality webových stránek a služeb,", "plnění zákonných povinností."],
            },
            {
                heading: "5. Právní základ zpracování",
                paragraphs: ["Zpracování osobních údajů probíhá na základě:"],
                items: ["plnění smlouvy,", "souhlasu subjektu údajů,", "plnění právních povinností Správce,", "oprávněného zájmu Správce."],
            },
            {
                heading: "6. Doba uchovávání údajů",
                paragraphs: ["Osobní údaje jsou uchovávány pouze po dobu nezbytně nutnou k naplnění účelu jejich zpracování nebo po dobu stanovenou právními předpisy."],
            },
            {
                heading: "7. Práva subjektu údajů",
                paragraphs: ["Uživatel má právo:"],
                items: ["na přístup ke svým osobním údajům,", "na opravu nebo výmaz osobních údajů,", "na omezení zpracování,", "vznést námitku proti zpracování,", "na přenositelnost údajů,", "odvolat souhlas se zpracováním."],
            },
            { heading: "8. Cookies", paragraphs: ["Webové stránky používají soubory cookies za účelem zajištění správné funkčnosti, analýzy návštěvnosti a zlepšování služeb. Uživatel může používání cookies upravit ve svém prohlížeči."] },
            { heading: "9. Bezpečnost plateb", paragraphs: ["Online platby jsou realizovány prostřednictvím zabezpečených platebních bran. Údaje o platebních kartách nejsou ukládány na serverech Správce a jsou přenášeny výhradně v šifrované podobě v souladu s bezpečnostními standardy platebních institucí."] },
            {
                heading: "10. Závěrečná ustanovení",
                paragraphs: [
                    "Tyto zásady mohou být průběžně aktualizovány. Aktuální verze je vždy dostupná na webových stránkách Správce.",
                    "V případě dotazů týkajících se ochrany osobních údajů může uživatel kontaktovat Správce prostřednictvím kontaktních údajů uvedených na webu.",
                ],
            },
        ],
    },
    payment: {
        badge: "Platba objednavky",
        title: "Platba objednavky",
        intro: "Zalezi nam na vasem pohodli, proto nabizime pohodlne a transparentni zpusoby platby. Ten nejvhodnejsi si muzete vybrat primo pri vytvareni objednavky.",
        available: "Aktualne jsou k dispozici nasledujici zpusoby platby:",
        cash: "Platba v hotovosti: platba probiha v hotovosti v narodni mene (ceska koruna - Kc) primo kuryrovi pri prevzeti objednavky.",
        card: "Platba bankovni kartou (Terminal): nasi kuryri jsou vybaveni mobilnimi POS terminaly.",
        stripe: "Online platba pres Stripe pri vytvareni objednavky.",
        legal: "V souladu s legislativou Ceske republiky: veskere platby probihaji vyhradne v ceskych korunach.",
        contactLead: "Mate dotazy ohledne platby? Nas manazer vam rad pomuze na telefonnim cisle:",
    },
    franchise: {
        pageTitle: "Koupit franšízu SushiBos",
        intro: [
            "Spusťte vlastní rozvoz sushi společně se značkou, která vás naučí, podpoří a pomůže dosáhnout výsledků.",
            "Nejen prodáváme franšízu - pomáháme vám projít cestu od spuštění po stabilní provoz.",
            "Získáte podporu, školení týmu, hotová řešení pro start a doprovod ve všech klíčových fázích.",
        ],
        whatYouGetTitle: "Co získáte",
        whatYouGetItems: [
            "školení a podpora od týmu SushiBos",
            "pomoc při spuštění a organizaci procesů",
            "srozumitelný obchodní model",
            "doprovod k reálnému výsledku",
            "perspektivu návratnosti investic v rozumném čase",
        ],
        managerNote: "Podrobnosti o podmínkách, spuštění a spolupráci si vyžádejte u obchodního manažera.",
        aboutTitle: "O společnosti",
        aboutBody: [
            "SUSHIBOSS je unikátní formát podnikání vytvořený na základě osobních zkušeností a chyb.",
            "Naše společnost má již více než 5 let úspěšné zkušenosti s vytvářením gastronomických provozů různých formátů - od 18 m2 do 450 m2.",
            "Perfektně rozumíme tomu, jaký formát je vhodný pro konkrétní lokalitu.",
            "HLAVNÍ VLASTNOST NAŠICH PRODEJEN: NÍZKÁ CENA A VYSOKÁ KVALITA!",
            "Byli jsme první, kdo zpřístupnil velké a chutné japonské rolky každému. To bylo možné díky velkým objemům prodeje a přímým dodávkám surovin.",
        ],
        benefitsTitle: "Výhody franšízy SushiBoss",
        benefits: [
            { title: "Odolnost podnikání vůči krizím", text: "dokázali jsme otevřít podnikání během pandemie. Od začátku omezení bylo otevřeno 22 ziskových provozů" },
            { title: "Nízká výše investice", text: "návratnost investic v rozumném čase od 8 měsíců" },
            { title: "Víme, jak přilákat zákazníky do VAŠEHO SushiBoss", text: "známe vše o marketingu v této oblasti a víme, jak mají fungovat reklamní nástroje pro maximální efektivitu" },
            { title: "Rychlé tempo rozšiřování", text: "značka se proměnila v síť za méně než 2 roky." },
            { title: "Obchodní model ověřený na Ukrajině", text: "provozovny formátu Take Away jsou populární po celém světě. Sushi s sebou je na Ukrajině obzvlášť populární" },
        ],
        phasesTitle: "Fáze otevření",
        phases: [
            "Podpis smlouvy o obchodní koncesi",
            "Výběr prostoru pro zahájení rekonstrukce",
            "Návrh designu a rekonstrukce prostoru",
            "Výběr a školení manažera provozu",
            "Příprava výjezdového týmu a otevření",
            "Podpora ve všech otázkách až do dosažení",
        ],
        formTitle: "Zjistěte více a vyplňte dotazník",
        formDescription: "Zanechte své kontaktní údaje a naši manažeři vám podrobněji vysvětlí možnosti koupě franšízy.",
        fields: { name: "Jméno", phone: "Telefon", submit: "Odeslat dotazník" },
    },
}

const ukPages: StaticPages = {
    ...enBase,
    about: {
        badge: "Хто ми?",
        title: "SUSHIBOSS — сучасний бренд доставки суші",
        p1: "SUSHIBOSS — сучасний бренд доставки суші, який привозить у Прагу новий рівень якості та смаку. Ми не просто ще один суші-ресторан — ми створюємо досвід, який запам'ятовується.",
        p2: "Щодня працюємо зі свіжими інгредієнтами, стежимо за трендами та постійно вдосконалюємо меню. Приділяємо увагу деталям — від вибору риби до фінальної подачі кожного сету.",
        cityTitle: "SUSHIBOSS Praha",
        citySubtitle: "Свіжі суші, сучасний інтер'єр і швидка доставка. Замовляй і смакуй як BOSS.",
    },
    productUse: {
        badge: "Відповідальність і рекомендації",
        title: "Відповідальність і рекомендації щодо продукту",
        paragraphs: [
            "Звертаємо увагу: Міністерство охорони здоров’я Чехії не рекомендує дітям споживати продукти з сирої риби, морепродуктів та інших потенційно алергенних інгредієнтів без попередньої термічної обробки.",
            "Керівництво закладу не несе відповідальності за можливі негативні наслідки для здоров’я дітей, що можуть виникнути через споживання наших продуктів.",
            "Рішення щодо того, чи дітям споживати наші страви, повністю за покупцем (батьками або законними представниками). Перед замовленням радимо ознайомитися зі складом продуктів і врахувати індивідуальний стан здоров’я.",
        ],
    },
    payment: {
        badge: "Оплата замовлення",
        title: "Способи оплати",
        intro: "Нам важливо, щоб вам було зручно, тому пропонуємо зручні та прозорі способи оплати. Найкращий варіант можна обрати під час оформлення замовлення.",
        available: "Наразі доступні такі способи оплати:",
        cash: "Готівка в чеських кронах кур’єру при отриманні замовлення.",
        card: "Оплата карткою через термінал кур’єра (Visa/Mastercard, Apple Pay, Google Pay).",
        stripe: "Безпечна онлайн-оплата через Stripe під час оформлення на сайті.",
        legal: "Усі платежі проводяться в CZK відповідно до законодавства Чехії. До кожного замовлення надається чек.",
        contactLead: "Питання щодо оплати? Наш менеджер допоможе:",
    },
    shelfLife: {
        badge: "Термін придатності",
        title: "Термін придатності продукту",
        paragraphs: [
            "Стосується: терміну придатності та меж безпечного споживання.",
            "Наші страви готуються виключно на замовлення та доставляються свіжими.",
            "Рекомендований час споживання: протягом 3 годин після приготування.",
            "При зберіганні в холодильнику (температура +2 … +6 °C) — не довше 12 годин.",
            "При температурі +8 °C і вище — споживайте не пізніше ніж за 2 години.",
            "Час приготування вашого замовлення зазначено в чеку.",
            "Використовуйте його як орієнтир для безпечного споживання.",
            "Не рекомендуємо споживати продукт після зазначеного терміну або розігрівати страви з термічно необробленою рибою.",
            "Компанія не несе відповідальності за якість продуктів після рекомендованого терміну споживання.",
        ],
    },
    publicOffer: publicOfferByLocale.uk,
    calories: {
        badge: "Інформація",
        title: "Інформація про калорійність страв",
        paragraphs: [
            "Сайт зараз оновлює розділ із даними про калорійність, харчову цінність та склад страв.",
            "Ми розуміємо, наскільки важлива повна інформація для клієнтів, які стежать за раціоном або мають особливі дієтичні потреби, тому вже впроваджуємо цю функцію.",
            "Триває технічна розробка розділу «Харчова цінність»; незабаром калорійність кожної позиції буде доступна на сайті у відповідному форматі.",
            "До того часу ви завжди можете зв’язатися з нами напряму — за запитом надамо приблизну інформацію про склад конкретних інгредієнтів.",
            "Дякуємо за розуміння та довіру.",
        ],
    },
    privacy: {
        badge: "Правова інформація",
        title: "Політика конфіденційності",
        subtitle: "Обробка персональних даних (GDPR)",
        sections: [
            {
                heading: "1. Загальні положення",
                paragraphs: [
                    "Цей документ описує принципи обробки персональних даних відповідно до Регламенту (ЄС) 2016/679 (GDPR) та пов’язаного законодавства Чеської Республіки. Правила застосовуються до всіх персональних даних, які обробляє оператор веб-сайту (Контролер).",
                    "Контролер приділяє максимальну увагу захисту приватності та персональних даних користувачів і забезпечує обробку відповідно до чинного законодавства.",
                ],
            },
            {
                heading: "2. Вживані терміни",
                items: [
                    "Персональні дані — будь-яка інформація про ідентифіковану або таку, що може бути ідентифікована, фізичну особу.",
                    "Обробка — будь-яка операція або сукупність операцій із персональними даними, автоматизовано чи вручну.",
                    "Користувач — будь-яка фізична особа, яка відвідує веб-сайт Контролера.",
                    "Контролер — суб’єкт, який визначає цілі та засоби обробки персональних даних.",
                ],
            },
            {
                heading: "3. Обсяг оброблюваних персональних даних",
                paragraphs: ["Контролер може обробляти зокрема такі персональні дані:"],
                items: [
                    "ім’я та прізвище;",
                    "адреса електронної пошти;",
                    "номер телефону;",
                    "адреса доставки;",
                    "технічні дані (IP-адреса, cookies, дані про пристрій і браузер).",
                ],
            },
            {
                heading: "4. Цілі обробки персональних даних",
                paragraphs: ["Персональні дані обробляються з метою:"],
                items: [
                    "оброблення замовлень і надання послуг;",
                    "комунікації з клієнтами;",
                    "надсилання комерційних повідомлень (за згодою користувача);",
                    "покращення якості веб-сайту та послуг;",
                    "виконання законних зобов’язань.",
                ],
            },
            {
                heading: "5. Правова підстава обробки",
                paragraphs: ["Обробка персональних даних здійснюється на підставі:"],
                items: [
                    "виконання договору;",
                    "згоди суб’єкта даних;",
                    "виконання законних зобов’язань Контролера;",
                    "законного інтересу Контролера.",
                ],
            },
            {
                heading: "6. Строк зберігання даних",
                paragraphs: [
                    "Персональні дані зберігаються лише стільки, скільки необхідно для досягнення мети обробки або протягом строку, встановленого законом.",
                ],
            },
            {
                heading: "7. Права суб’єкта даних",
                paragraphs: ["Користувач має право:"],
                items: [
                    "на доступ до своїх персональних даних;",
                    "на виправлення або видалення персональних даних;",
                    "на обмеження обробки;",
                    "заперечити проти обробки;",
                    "на перенесення даних;",
                    "відкликати згоду на обробку.",
                ],
            },
            {
                heading: "8. Cookies",
                paragraphs: [
                    "Веб-сайт використовує файли cookies для забезпечення коректної роботи, аналізу відвідуваності та покращення послуг. Користувач може налаштувати cookies у своєму браузері.",
                ],
            },
            {
                heading: "9. Безпека платежів",
                paragraphs: [
                    "Онлайн-платежі здійснюються через захищені платіжні шлюзи. Дані платіжних карток не зберігаються на серверах Контролера і передаються лише в зашифрованому вигляді відповідно до стандартів безпеки платіжних установ.",
                ],
            },
            {
                heading: "10. Заключні положення",
                paragraphs: [
                    "Цю політику може бути періодично оновлено. Актуальна версія завжди доступна на веб-сайті Контролера.",
                    "З питань щодо захисту персональних даних користувач може зв’язатися з Контролером через контактні дані, зазначені на сайті.",
                ],
            },
        ],
    },
    franchise: {
        pageTitle: "Купити франшизу SushiBoss",
        intro: [
            "Запустіть власну доставку суші разом із брендом, який навчить, підтримає та допоможе досягти результату.",
            "Ми не просто продаємо франшизу — супроводжуємо вас від запуску до стабільної роботи.",
            "Ви отримуєте підтримку, навчання команди, готові рішення для старту та супровід на всіх ключових етапах.",
        ],
        whatYouGetTitle: "Що ви отримуєте",
        whatYouGetItems: [
            "навчання та підтримку від команди SushiBoss",
            "допомогу з запуском і організацією процесів",
            "зрозумілу бізнес-модель",
            "супровід до реального результату",
            "перспективу окупності інвестицій у розумний термін",
        ],
        managerNote: "Деталі щодо умов, запуску та співпраці — у комерційного менеджера.",
        aboutTitle: "Про компанію",
        aboutBody: [
            "SUSHIBOSS — унікальний формат бізнесу, створений на основі власного досвіду та помилок.",
            "Компанія має понад 5 років успішного досвіду запуску гастрономічних закладів різних форматів — від 18 до 450 м².",
            "Ми добре розуміємо, який формат підходить для конкретної локації.",
            "ГОЛОВНА РИСА НАШИХ ЗАКЛАДІВ: НИЗЬКА ЦІНА ТА ВИСОКА ЯКІСТЬ!",
            "Ми першими зробили великі й смачні японські роли доступними для кожного — завдяки великим обсягам продажів і прямим поставкам інгредієнтів.",
        ],
        benefitsTitle: "Переваги франшизи SushiBoss",
        benefits: [
            {
                title: "Стійкість бізнесу до криз",
                text: "ми змогли відкрити бізнес під час пандемії; з початку обмежень працювало 22 прибуткові точки",
            },
            {
                title: "Низький обсяг інвестицій",
                text: "окупність інвестицій у розумний термін — від 8 місяців",
            },
            {
                title: "Знаємо, як залучити клієнтів у ВАШ SushiBoss",
                text: "розуміємо маркетинг у цій ніші та ефективне використання рекламних інструментів",
            },
            {
                title: "Швидке масштабування",
                text: "бренд перетворився на мережу менш ніж за 2 роки",
            },
            {
                title: "Бізнес-модель, перевірена в Україні",
                text: "формат take away популярний у світі; суші з собою особливо популярні в Україні",
            },
        ],
        phasesTitle: "Етапи відкриття",
        phases: [
            "Підписання договору комерційної концесії",
            "Вибір приміщення для реконструкції",
            "Дизайн-проєкт і реконструкція",
            "Підбір і навчання менеджера закладу",
            "Підготовка виїзної команди та відкриття",
            "Підтримка з усіх питань до досягнення результату",
        ],
        formTitle: "Дізнайтеся більше та заповніть анкету",
        formDescription: "Залиште контактні дані — наші менеджери детально розкажуть про можливості франшизи.",
        fields: { name: "Ім’я", phone: "Телефон", submit: "Надіслати анкету" },
    },
}

const ruPages: StaticPages = {
    ...enBase,
    publicOffer: publicOfferByLocale.ru,
    about: {
        badge: "Кто мы?",
        title: "SUSHIBOSS — современный бренд доставки суши",
        p1: "SUSHIBOSS — современный бренд доставки суши, который приносит в Прагу новый уровень качества и вкуса. Мы не просто ещё один суши-ресторан — мы создаём опыт, который запоминается.",
        p2: "Каждый день мы работаем со свежими ингредиентами, следим за трендами и постоянно улучшаем меню. Внимательны к деталям — от выбора рыбы до финальной подачи каждого сета.",
        cityTitle: "SUSHIBOSS Praha",
        citySubtitle: "Свежие суши, современный интерьер и быстрая доставка. Заказывай и наслаждайся как BOSS.",
    },
    productUse: {
        badge: "Ответственность и рекомендации",
        title: "Ответственность и рекомендации по использованию продукта",
        paragraphs: [
            "Обращаем внимание: Министерство здравоохранения Чехии не рекомендует детям употреблять продукты с сырой рыбой, морепродуктами и другими потенциально аллергенными ингредиентами без предварительной термической обработки.",
            "Руководство заведения не несёт ответственности за возможные негативные последствия для здоровья детей, которые могут возникнуть при употреблении наших продуктов.",
            "Решение о том, будут ли дети есть наши блюда, полностью на покупателе (родителях или законных представителях). Перед заказом рекомендуем изучить состав продуктов и учесть индивидуальное состояние здоровья.",
        ],
    },
    payment: {
        badge: "Оплата заказа",
        title: "Способы оплаты",
        intro: "Нам важно, чтобы вам было удобно, поэтому предлагаем удобные и прозрачные способы оплаты. Лучший вариант можно выбрать при оформлении заказа.",
        available: "Сейчас доступны следующие способы оплаты:",
        cash: "Наличные в чешских кронах курьеру при получении заказа.",
        card: "Оплата картой через терминал курьера (Visa/Mastercard, Apple Pay, Google Pay).",
        stripe: "Безопасная онлайн-оплата через Stripe при оформлении на сайте.",
        legal: "Все платежи проводятся в CZK в соответствии с законодательством Чехии. К каждому заказу предоставляется чек.",
        contactLead: "Вопросы по оплате? Наш менеджер поможет:",
    },
    shelfLife: {
        badge: "Срок годности",
        title: "Срок годности продукта",
        paragraphs: [
            "Касается: срока годности и границ безопасного употребления.",
            "Наши блюда готовятся исключительно на заказ и доставляются свежими.",
            "Рекомендуемое время употребления: в течение 3 часов после приготовления.",
            "При хранении в холодильнике (температура +2 … +6 °C) — не дольше 12 часов.",
            "При температуре +8 °C и выше — употребляйте не позднее чем через 2 часа.",
            "Время приготовления вашего заказа указано в чеке.",
            "Используйте его как ориентир для безопасного употребления.",
            "Не рекомендуем употреблять продукт после указанного срока или разогревать блюда с термически необработанной рыбой.",
            "Компания не несёт ответственности за качество продуктов после рекомендованного срока употребления.",
        ],
    },
    calories: {
        badge: "Информация",
        title: "Информация о калорийности блюд",
        paragraphs: [
            "Сайт сейчас обновляет раздел с данными о калорийности, пищевой ценности и составе блюд.",
            "Мы понимаем, насколько важна полная информация для клиентов, которые следят за рационом или имеют особые диетические потребности, поэтому уже внедряем эту функцию.",
            "Идёт техническая разработка раздела «Пищевая ценность»; вскоре калорийность каждой позиции будет доступна на сайте в соответствующем формате.",
            "До тех пор вы всегда можете связаться с нами напрямую — по запросу предоставим приблизительную информацию о составе конкретных ингредиентов.",
            "Спасибо за понимание и доверие.",
        ],
    },
    privacy: {
        badge: "Правовая информация",
        title: "Политика конфиденциальности",
        subtitle: "Обработка персональных данных (GDPR)",
        sections: [
            {
                heading: "1. Общие положения",
                paragraphs: [
                    "Этот документ описывает принципы обработки персональных данных в соответствии с Регламентом (ЕС) 2016/679 (GDPR) и связанным законодательством Чешской Республики. Правила применяются ко всем персональным данным, которые обрабатывает оператор веб-сайта (Контроллер).",
                    "Контроллер уделяет максимальное внимание защите частной жизни и персональных данных пользователей и обеспечивает обработку в соответствии с действующим законодательством.",
                ],
            },
            {
                heading: "2. Используемые термины",
                items: [
                    "Персональные данные — любая информация, относящаяся к идентифицированному или идентифицируемому физическому лицу.",
                    "Обработка — любая операция или совокупность операций с персональными данными, автоматизированно или вручную.",
                    "Пользователь — любое физическое лицо, которое посещает веб-сайт Контроллера.",
                    "Контроллер — субъект, который определяет цели и средства обработки персональных данных.",
                ],
            },
            {
                heading: "3. Объём обрабатываемых персональных данных",
                paragraphs: ["Контроллер может обрабатывать, в частности, следующие персональные данные:"],
                items: [
                    "имя и фамилия;",
                    "адрес электронной почты;",
                    "номер телефона;",
                    "адрес доставки;",
                    "технические данные (IP-адрес, cookies, данные об устройстве и браузере).",
                ],
            },
            {
                heading: "4. Цели обработки персональных данных",
                paragraphs: ["Персональные данные обрабатываются с целью:"],
                items: [
                    "обработки заказов и предоставления услуг;",
                    "коммуникации с клиентами;",
                    "отправки коммерческих сообщений (с согласия пользователя);",
                    "улучшения качества веб-сайта и услуг;",
                    "выполнения законных обязательств.",
                ],
            },
            {
                heading: "5. Правовое основание обработки",
                paragraphs: ["Обработка персональных данных осуществляется на основании:"],
                items: [
                    "исполнения договора;",
                    "согласия субъекта данных;",
                    "выполнения законных обязательств Контроллера;",
                    "законного интереса Контроллера.",
                ],
            },
            {
                heading: "6. Срок хранения данных",
                paragraphs: [
                    "Персональные данные хранятся только столько, сколько необходимо для достижения цели обработки или в течение срока, установленного законом.",
                ],
            },
            {
                heading: "7. Права субъекта данных",
                paragraphs: ["Пользователь имеет право:"],
                items: [
                    "на доступ к своим персональным данным;",
                    "на исправление или удаление персональных данных;",
                    "на ограничение обработки;",
                    "возразить против обработки;",
                    "на перенос данных;",
                    "отозвать согласие на обработку.",
                ],
            },
            {
                heading: "8. Cookies",
                paragraphs: [
                    "Веб-сайт использует файлы cookies для обеспечения корректной работы, анализа посещаемости и улучшения услуг. Пользователь может настроить cookies в своём браузере.",
                ],
            },
            {
                heading: "9. Безопасность платежей",
                paragraphs: [
                    "Онлайн-платежи осуществляются через защищённые платёжные шлюзы. Данные платёжных карт не хранятся на серверах Контроллера и передаются только в зашифрованном виде в соответствии со стандартами безопасности платёжных учреждений.",
                ],
            },
            {
                heading: "10. Заключительные положения",
                paragraphs: [
                    "Эта политика может периодически обновляться. Актуальная версия всегда доступна на веб-сайте Контроллера.",
                    "По вопросам защиты персональных данных пользователь может связаться с Контроллером через контактные данные, указанные на сайте.",
                ],
            },
        ],
    },
    franchise: {
        pageTitle: "Купить франшизу SushiBoss",
        intro: [
            "Запустите собственную доставку суши вместе с брендом, который научит, поддержит и поможет достичь результата.",
            "Мы не просто продаём франшизу — сопровождаем вас от запуска до стабильной работы.",
            "Вы получаете поддержку, обучение команды, готовые решения для старта и сопровождение на всех ключевых этапах.",
        ],
        whatYouGetTitle: "Что вы получаете",
        whatYouGetItems: [
            "обучение и поддержку от команды SushiBoss",
            "помощь с запуском и организацией процессов",
            "понятную бизнес-модель",
            "сопровождение до реального результата",
            "перспективу окупаемости инвестиций в разумный срок",
        ],
        managerNote: "Подробности условий, запуска и сотрудничества — у коммерческого менеджера.",
        aboutTitle: "О компании",
        aboutBody: [
            "SUSHIBOSS — уникальный формат бизнеса, созданный на основе собственного опыта и ошибок.",
            "Компания имеет более 5 лет успешного опыта запуска гастрономических заведений разных форматов — от 18 до 450 м².",
            "Мы хорошо понимаем, какой формат подходит для конкретной локации.",
            "ГЛАВНАЯ ЧЕРТА НАШИХ ЗАВЕДЕНИЙ: НИЗКАЯ ЦЕНА И ВЫСОКОЕ КАЧЕСТВО!",
            "Мы первыми сделали большие и вкусные японские роллы доступными для каждого — благодаря большим объёмам продаж и прямым поставкам ингредиентов.",
        ],
        benefitsTitle: "Преимущества франшизы SushiBoss",
        benefits: [
            {
                title: "Устойчивость бизнеса к кризисам",
                text: "мы смогли открыть бизнес во время пандемии; с начала ограничений работало 22 прибыльных точки",
            },
            {
                title: "Низкий объём инвестиций",
                text: "окупаемость инвестиций в разумный срок — от 8 месяцев",
            },
            {
                title: "Знаем, как привлечь клиентов в ВАШ SushiBoss",
                text: "понимаем маркетинг в этой нише и эффективное использование рекламных инструментов",
            },
            {
                title: "Быстрое масштабирование",
                text: "бренд превратился в сеть менее чем за 2 года",
            },
            {
                title: "Бизнес-модель, проверенная в Украине",
                text: "формат take away популярен в мире; суши с собой особенно популярны в Украине",
            },
        ],
        phasesTitle: "Этапы открытия",
        phases: [
            "Подписание договора коммерческой концессии",
            "Выбор помещения для реконструкции",
            "Дизайн-проект и реконструкция",
            "Подбор и обучение менеджера заведения",
            "Подготовка выездной команды и открытие",
            "Поддержка по всем вопросам до достижения результата",
        ],
        formTitle: "Узнайте больше и заполните анкету",
        formDescription: "Оставьте контактные данные — наши менеджеры подробно расскажут о возможностях франшизы.",
        fields: { name: "Имя", phone: "Телефон", submit: "Отправить анкету" },
    },
}

const dePages: StaticPages = {
    ...enBase,
    about: {
        badge: "Wer sind wir?",
        title: "SUSHIBOSS ist eine moderne Sushi-Liefermarke",
        p1: "SUSHIBOSS bringt Prag ein neues Niveau von Qualitat und Geschmack. Wir sind nicht nur ein weiteres Sushi-Restaurant - wir schaffen ein Erlebnis, das in Erinnerung bleibt.",
        p2: "Jeden Tag arbeiten wir mit frischen Zutaten, verfolgen Trends und verbessern unser Menu standig. Wir achten auf Details - von der Fischauswahl bis zur finalen Prasentation jedes Sets.",
        cityTitle: "SUSHIBOSS Prag",
        citySubtitle: "Frisches Sushi, modernes Interieur und schnelle Lieferung. Bestellen und wie ein BOSS genieBen.",
    },
    productUse: {
        badge: "Verantwortung",
        title: "Produktverantwortung und Nutzungsempfehlungen",
        paragraphs: [
            "Das tschechische Gesundheitsministerium empfiehlt nicht, dass Kinder Produkte mit rohem Fisch, Meeresfruchten oder anderen potenziell allergenen Zutaten ohne vorherige Erhitzung konsumieren.",
            "Die Leitung des Betriebs haftet nicht fur mogliche gesundheitliche Folgen bei Kindern, die durch den Verzehr unserer Produkte entstehen konnen.",
            "Die Entscheidung uber den Verzehr unserer Gerichte durch Kinder liegt vollstandig beim Kaufer (Eltern oder Erziehungsberechtigten). Vor der Bestellung empfehlen wir, die Zusammensetzung und individuelle Gesundheitsaspekte zu prufen.",
        ],
    },
    shelfLife: {
        badge: "Haltbarkeit",
        title: "Haltbarkeit der Produkte",
        paragraphs: [
            "Gilt fur: Haltbarkeit und Verzehrfristen.",
            "Unsere Gerichte werden ausschlieBlich auf Bestellung frisch zubereitet.",
            "Empfohlene Verzehrzeit: innerhalb von 3 Stunden nach Zubereitung.",
            "Bei Lagerung im Kuhlschrank (+2 ... +6 C): maximal 12 Stunden.",
            "Bei +8 C oder hoher: innerhalb von 2 Stunden verzehren.",
            "Die Zubereitungszeit Ihrer Bestellung steht auf dem Beleg.",
            "Nutzen Sie diese Zeit als Orientierung fur den sicheren Verzehr.",
            "Wir empfehlen nicht, Produkte nach Ablauf der Frist zu verzehren oder Gerichte mit nicht thermisch verarbeitetem Fisch erneut zu erhitzen.",
            "Das Unternehmen ubernimmt keine Verantwortung fur die Produktqualitat nach Ablauf der empfohlenen Verzehrzeit.",
        ],
    },
    publicOffer: publicOfferByLocale.de,
    calories: {
        badge: "Information",
        title: "Kalorieninformationen zu Gerichten",
        paragraphs: [
            "Wir aktualisieren derzeit den Bereich mit Angaben zu Kalorien, Nahrwerten und Zusammensetzung.",
            "Diese Informationen sind fur Kunden mit Ernahrungszielen oder besonderen Bedurfnissen wichtig, daher implementieren wir die Funktion bereits.",
            "Der Bereich befindet sich in technischer Entwicklung; die Kalorienangaben pro Position werden in Kurze auf der Website verfugbar sein.",
            "Bis dahin konnen Sie uns direkt kontaktieren - wir geben auf Anfrage ungefahre Angaben zu einzelnen Zutaten.",
            "Danke fur Ihr Verstandnis und Ihr Vertrauen.",
        ],
    },
    privacy: {
        badge: "Rechtliches",
        title: "Datenschutzerklarung",
        subtitle: "Verarbeitung personenbezogener Daten (DSGVO)",
        sections: [
            {
                heading: "1. Allgemeine Bestimmungen",
                paragraphs: [
                    "Dieses Dokument beschreibt die Grundsatze der Datenverarbeitung gemaB Verordnung (EU) 2016/679 (DSGVO) und den einschlagigen Rechtsvorschriften der Tschechischen Republik.",
                    "Der Verantwortliche legt groBten Wert auf den Schutz der Privatsphare und verarbeitet Daten im Einklang mit geltendem Recht.",
                ],
            },
            {
                heading: "2. Verwendete Begriffe",
                items: [
                    "Personenbezogene Daten - alle Informationen zu einer identifizierten oder identifizierbaren naturlichen Person.",
                    "Verarbeitung - jeder mit oder ohne Hilfe automatisierter Verfahren ausgefuhrte Vorgang im Zusammenhang mit personenbezogenen Daten.",
                    "Nutzer - jede naturliche Person, die die Website besucht.",
                    "Verantwortlicher - die Stelle, die uber Zwecke und Mittel der Verarbeitung entscheidet.",
                ],
            },
        ],
    },
    payment: {
        badge: "Bestellzahlung",
        title: "Zahlungsarten",
        intro: "Wir bieten bequeme und transparente Zahlungsarten, damit Sie beim Bestellen die beste Option wahlen konnen.",
        available: "Aktuell verfugbare Zahlungsarten:",
        cash: "Barzahlung in tschechischen Kronen an den Kurier bei Lieferung.",
        card: "Kartenzahlung uber Kurierterminal (Visa/MasterCard, Apple Pay, Google Pay).",
        stripe: "Sichere Online-Zahlung uber Stripe beim Checkout.",
        legal: "Alle Zahlungen werden in CZK gemaB tschechischem Recht verarbeitet. Zu jeder Bestellung wird ein Beleg ausgestellt.",
        contactLead: "Fragen zur Zahlung? Unser Manager hilft Ihnen gerne:",
    },
    franchise: {
        pageTitle: "Eine SushiBos-Franchise kaufen",
        intro: [
            "Starten Sie Ihr eigenes Sushi-Liefergeschaft mit einer Marke, die schult, begleitet und Ergebnisse liefert.",
            "Wir verkaufen nicht nur eine Franchise - wir helfen Ihnen vom Start bis zum stabilen Betrieb.",
            "Sie erhalten Teamtraining, Startlosungen und Unterstutzung in allen Schlusselphasen.",
        ],
        whatYouGetTitle: "Was Sie erhalten",
        whatYouGetItems: [
            "Schulung und Unterstutzung durch das SushiBos-Team",
            "Hilfe beim Start und bei der Prozessorganisation",
            "Ein klares Geschaftsmodell",
            "Praktische Begleitung zu messbaren Ergebnissen",
            "Perspektive auf Amortisation in angemessener Zeit",
        ],
        managerNote: "Fragen Sie unseren Business Manager nach Details zu Bedingungen, Startprozess und Partnerschaft.",
        aboutTitle: "Uber das Unternehmen",
        aboutBody: [
            "SUSHIBOSS ist ein einzigartiges Geschaftsformat, basierend auf personlicher Erfahrung und Lernkurve.",
            "Das Unternehmen hat uber 5 Jahre praktische Erfahrung mit dem Start von Food-Konzepten in verschiedenen Formaten.",
        ],
        benefitsTitle: "Vorteile der SushiBoss-Franchise",
        benefits: [],
        phasesTitle: "Eroffnungsphasen",
        phases: [],
        formTitle: "Mehr erfahren und Formular ausfullen",
        formDescription: "Hinterlassen Sie Ihre Kontaktdaten, und unsere Manager erklaren die Franchise-Optionen im Detail.",
        fields: { name: "Name", phone: "Telefon", submit: "Fragebogen offnen" },
    },
}

const frPages: StaticPages = {
    ...enBase,
    about: {
        badge: "Qui sommes-nous ?",
        title: "SUSHIBOSS est une marque moderne de livraison de sushi",
        p1: "SUSHIBOSS apporte a Prague un nouveau niveau de qualite et de gout. Nous ne sommes pas seulement un autre restaurant de sushi - nous creons une experience memorable.",
        p2: "Chaque jour, nous travaillons avec des ingredients frais, suivons les tendances et ameliorons constamment notre menu. Nous soignons les details - du choix du poisson a la presentation finale de chaque set.",
        cityTitle: "SUSHIBOSS Prague",
        citySubtitle: "Sushi frais, interieur moderne et livraison rapide. Commandez et savourez comme un BOSS.",
    },
    productUse: {
        badge: "Responsabilite",
        title: "Responsabilite produit et recommandations d'utilisation",
        paragraphs: [
            "Le ministere tcheque de la Sante ne recommande pas que les enfants consomment des produits contenant du poisson cru, des fruits de mer ou d'autres ingredients potentiellement allergenes sans traitement thermique prealable.",
            "La direction de l'etablissement n'est pas responsable des effets negatifs possibles sur la sante des enfants lies a la consommation de nos produits.",
            "La decision d'autoriser les enfants a consommer nos plats revient entierement a l'acheteur (parents ou representants legaux). Avant de commander, veuillez verifier la composition et les conditions de sante individuelles.",
        ],
    },
    shelfLife: {
        badge: "Duree de conservation",
        title: "Duree de conservation des produits",
        paragraphs: [
            "S'applique a la duree de conservation et aux delais de consommation.",
            "Nos plats sont prepares uniquement a la commande et livres frais.",
            "Temps de consommation recommande : dans les 3 heures suivant la preparation.",
            "En refrigerateur (+2 ... +6 C) : pas plus de 12 heures.",
            "A +8 C et plus : consommer dans les 2 heures.",
            "L'heure de preparation de votre commande figure sur le recu.",
            "Merci de l'utiliser comme repere pour une consommation en toute securite.",
            "Nous ne recommandons pas de consommer les produits apres le delai indique ni de rechauffer les plats avec du poisson non traite thermiquement.",
            "L'entreprise n'est pas responsable de la qualite des produits apres la periode de consommation recommandee.",
        ],
    },
    publicOffer: publicOfferByLocale.fr,
    calories: {
        badge: "Information",
        title: "Informations caloriques des plats",
        paragraphs: [
            "Le site met actuellement a jour la section avec les details sur les calories, les valeurs nutritionnelles et la composition.",
            "Nous savons que ces informations sont importantes pour les clients qui suivent leur alimentation ou ont des besoins specifiques.",
            "La section est en cours de developpement technique ; les calories de chaque article seront bientot disponibles sur le site.",
            "D'ici la, vous pouvez toujours nous contacter ; nous fournirons des informations approximatives sur les ingredients sur demande.",
            "Merci pour votre confiance.",
        ],
    },
    privacy: {
        badge: "Juridique",
        title: "Politique de confidentialite",
        subtitle: "Traitement des donnees personnelles (RGPD)",
        sections: [
            {
                heading: "1. Dispositions generales",
                paragraphs: [
                    "Ce document decrit les principes de traitement des donnees conformement au Reglement (UE) 2016/679 (RGPD) et a la legislation tcheque applicable.",
                    "Le Responsable accorde une attention maximale a la protection de la vie privee et traite les donnees conformement au droit en vigueur.",
                ],
            },
            {
                heading: "2. Termes utilises",
                items: [
                    "Donnees personnelles - toute information relative a une personne physique identifiee ou identifiable.",
                    "Traitement - toute operation effectuee sur des donnees personnelles, automatisee ou non.",
                    "Utilisateur - toute personne physique visitant le site du Responsable.",
                    "Responsable - l'entite qui determine les finalites et moyens du traitement.",
                ],
            },
        ],
    },
    payment: {
        badge: "Paiement de commande",
        title: "Modes de paiement",
        intro: "Nous proposons des modes de paiement pratiques et transparents afin que vous choisissiez l'option la plus adaptee.",
        available: "Modes de paiement actuellement disponibles :",
        cash: "Paiement en especes en couronnes tcheques au livreur a la livraison.",
        card: "Paiement par carte via terminal du livreur (Visa/MasterCard, Apple Pay, Google Pay).",
        stripe: "Paiement en ligne securise via Stripe lors de la validation.",
        legal: "Tous les paiements sont traites en CZK conformement au droit tcheque. Un recu est fourni avec chaque commande.",
        contactLead: "Une question sur le paiement ? Notre responsable vous aidera :",
    },
    franchise: {
        pageTitle: "Acheter une franchise SushiBos",
        intro: [
            "Lancez votre propre livraison de sushi avec une marque qui forme, accompagne et aide a obtenir des resultats.",
            "Nous ne vendons pas seulement des franchises - nous vous aidons du lancement a l'exploitation stable.",
            "Vous obtenez formation, solutions de demarrage et accompagnement a chaque etape cle.",
        ],
        whatYouGetTitle: "Ce que vous obtenez",
        whatYouGetItems: [
            "formation et support de l'equipe SushiBos",
            "aide au lancement et a l'organisation des processus",
            "modele economique clair",
            "accompagnement vers des resultats mesurables",
            "perspective de retour sur investissement dans un delai raisonnable",
        ],
        managerNote: "Demandez a notre responsable commercial les details sur les conditions, le lancement et le partenariat.",
        aboutTitle: "A propos de l'entreprise",
        aboutBody: [
            "SUSHIBOSS est un format d'entreprise unique base sur l'experience personnelle et les apprentissages.",
            "L'entreprise possede plus de 5 ans d'experience pratique dans le lancement de concepts food sous differents formats.",
        ],
        benefitsTitle: "Avantages de la franchise SushiBoss",
        benefits: [],
        phasesTitle: "Etapes d'ouverture",
        phases: [],
        formTitle: "En savoir plus et remplir le formulaire",
        formDescription: "Laissez vos coordonnees et nos responsables vous expliqueront les options de franchise en detail.",
        fields: { name: "Nom", phone: "Telephone", submit: "Ouvrir le questionnaire" },
    },
}

const esPages: StaticPages = {
    ...enBase,
    about: {
        badge: "Quienes somos?",
        title: "SUSHIBOSS es una marca moderna de delivery de sushi",
        p1: "SUSHIBOSS lleva a Praga un nuevo nivel de calidad y sabor. No somos solo otro restaurante de sushi: creamos una experiencia que se recuerda.",
        p2: "Cada dia trabajamos con ingredientes frescos, seguimos tendencias y mejoramos constantemente el menu. Cuidamos cada detalle, desde la seleccion del pescado hasta la presentacion final de cada set.",
        cityTitle: "SUSHIBOSS Praga",
        citySubtitle: "Sushi fresco, interior moderno y entrega rapida. Pide y disfruta como un BOSS.",
    },
    productUse: {
        badge: "Responsabilidad",
        title: "Responsabilidad del producto y recomendaciones de uso",
        paragraphs: [
            "El Ministerio de Salud de Chequia no recomienda que los ninos consuman productos con pescado crudo, mariscos u otros ingredientes potencialmente alergicos sin tratamiento termico previo.",
            "La administracion del establecimiento no se responsabiliza por posibles efectos negativos en la salud de menores derivados del consumo de nuestros productos.",
            "La decision de que los menores consuman nuestros platos corresponde totalmente al comprador (padres o tutores). Antes de pedir, recomendamos revisar la composicion y el estado de salud individual.",
        ],
    },
    shelfLife: {
        badge: "Vida util",
        title: "Vida util del producto",
        paragraphs: [
            "Aplica a plazos de vida util y consumo.",
            "Nuestros platos se preparan unicamente bajo pedido y se entregan frescos.",
            "Tiempo recomendado de consumo: dentro de 3 horas tras la preparacion.",
            "En refrigeracion (+2 ... +6 C): no mas de 12 horas.",
            "A +8 C o mas: consumir en 2 horas.",
            "La hora de preparacion de tu pedido figura en el recibo.",
            "Usala como referencia para un consumo seguro.",
            "No recomendamos consumir productos despues del plazo indicado ni recalentar platos con pescado sin tratamiento termico.",
            "La empresa no se responsabiliza por la calidad del producto despues del periodo recomendado.",
        ],
    },
    publicOffer: publicOfferByLocale.es,
    calories: {
        badge: "Informacion",
        title: "Informacion calorica de los platos",
        paragraphs: [
            "El sitio web esta actualizando la seccion con datos sobre calorias, valor nutricional y composicion.",
            "Sabemos lo importante que es esta informacion para clientes que controlan su alimentacion o tienen necesidades dieteticas especificas.",
            "La seccion se encuentra en desarrollo tecnico; la informacion calorica por articulo estara disponible pronto.",
            "Mientras tanto, puedes contactarnos y te daremos informacion aproximada sobre ingredientes especificos.",
            "Gracias por tu confianza.",
        ],
    },
    privacy: {
        badge: "Legal",
        title: "Politica de privacidad",
        subtitle: "Tratamiento de datos personales (GDPR)",
        sections: [
            {
                heading: "1. Disposiciones generales",
                paragraphs: [
                    "Este documento describe los principios de tratamiento de datos segun el Reglamento (UE) 2016/679 (GDPR) y la normativa aplicable de la Republica Checa.",
                    "El Responsable da maxima prioridad a la proteccion de la privacidad y procesa los datos conforme a la ley vigente.",
                ],
            },
            {
                heading: "2. Terminos utilizados",
                items: [
                    "Datos personales - cualquier informacion sobre una persona fisica identificada o identificable.",
                    "Tratamiento - cualquier operacion sobre datos personales, automatizada o manual.",
                    "Usuario - cualquier persona fisica que visita el sitio web del Responsable.",
                    "Responsable - entidad que determina los fines y medios del tratamiento.",
                ],
            },
        ],
    },
    payment: {
        badge: "Pago del pedido",
        title: "Metodos de pago",
        intro: "Nos importa tu comodidad, por eso ofrecemos metodos de pago comodos y transparentes.",
        available: "Metodos de pago disponibles actualmente:",
        cash: "Pago en efectivo en coronas checas al repartidor al momento de la entrega.",
        card: "Pago con tarjeta mediante terminal del repartidor (Visa/MasterCard, Apple Pay, Google Pay).",
        stripe: "Pago online seguro a traves de Stripe durante el checkout.",
        legal: "Todos los pagos se procesan en CZK segun la legislacion checa. Se entrega recibo con cada pedido.",
        contactLead: "Tienes preguntas sobre el pago? Nuestro manager te ayudara:",
    },
    franchise: {
        pageTitle: "Comprar una franquicia de SushiBos",
        intro: [
            "Lanza tu propio delivery de sushi con una marca que te forma, acompana y te ayuda a lograr resultados.",
            "No solo vendemos franquicias: te ayudamos desde el lanzamiento hasta una operacion estable.",
            "Obtienes formacion de equipo, soluciones de inicio y soporte en cada fase clave.",
        ],
        whatYouGetTitle: "Que recibes",
        whatYouGetItems: [
            "formacion y soporte del equipo SushiBos",
            "ayuda para el lanzamiento y la organizacion de procesos",
            "modelo de negocio claro",
            "acompanamiento practico hacia resultados medibles",
            "perspectiva de retorno de inversion en un plazo razonable",
        ],
        managerNote: "Consulta con nuestro manager de negocio para conocer detalles de condiciones, lanzamiento y partnership.",
        aboutTitle: "Sobre la empresa",
        aboutBody: [
            "SUSHIBOSS es un formato de negocio unico, basado en experiencia real y lecciones aprendidas.",
            "La empresa cuenta con mas de 5 anos de experiencia practica lanzando conceptos gastronomicos en varios formatos.",
        ],
        benefitsTitle: "Beneficios de la franquicia SushiBoss",
        benefits: [],
        phasesTitle: "Fases de apertura",
        phases: [],
        formTitle: "Saber mas y completar el formulario",
        formDescription: "Deja tus datos de contacto y nuestros managers te explicaran en detalle las opciones de franquicia.",
        fields: { name: "Nombre", phone: "Telefono", submit: "Abrir cuestionario" },
    },
}

const itPages: StaticPages = {
    ...enBase,
    about: {
        badge: "Chi siamo?",
        title: "SUSHIBOSS e un brand moderno di consegna sushi",
        p1: "SUSHIBOSS porta a Praga un nuovo livello di qualita e gusto. Non siamo solo un altro ristorante sushi: creiamo un'esperienza memorabile.",
        p2: "Ogni giorno lavoriamo con ingredienti freschi, seguiamo i trend e miglioriamo continuamente il menu. Curiamo i dettagli, dalla scelta del pesce alla presentazione finale di ogni set.",
        cityTitle: "SUSHIBOSS Praga",
        citySubtitle: "Sushi fresco, interni moderni e consegna veloce. Ordina e gusta da vero BOSS.",
    },
    productUse: {
        badge: "Responsabilita",
        title: "Responsabilita del prodotto e raccomandazioni d'uso",
        paragraphs: [
            "Il Ministero della Salute ceco non raccomanda che i bambini consumino prodotti con pesce crudo, frutti di mare o altri ingredienti potenzialmente allergenici senza previo trattamento termico.",
            "La direzione del locale non e responsabile di eventuali effetti negativi sulla salute dei minori derivanti dal consumo dei nostri prodotti.",
            "La decisione sul consumo dei nostri piatti da parte dei minori spetta interamente all'acquirente (genitori o tutori legali). Prima dell'ordine, consigliamo di verificare composizione e condizioni individuali di salute.",
        ],
    },
    shelfLife: {
        badge: "Conservazione",
        title: "Durata di conservazione dei prodotti",
        paragraphs: [
            "Si applica a durata di conservazione e limiti di consumo.",
            "I nostri piatti sono preparati esclusivamente su ordinazione e consegnati freschi.",
            "Tempo di consumo consigliato: entro 3 ore dalla preparazione.",
            "In frigorifero (+2 ... +6 C): non oltre 12 ore.",
            "A +8 C e oltre: consumare entro 2 ore.",
            "L'orario di preparazione e indicato sullo scontrino.",
            "Usalo come riferimento per una finestra di consumo sicura.",
            "Non consigliamo di consumare i prodotti oltre il periodo indicato ne di riscaldare piatti con pesce non trattato termicamente.",
            "L'azienda non e responsabile della qualita del prodotto oltre il periodo consigliato.",
        ],
    },
    publicOffer: publicOfferByLocale.en,
    calories: {
        badge: "Informazione",
        title: "Informazioni caloriche dei piatti",
        paragraphs: [
            "Il sito sta aggiornando la sezione con dettagli su calorie, valori nutrizionali e composizione.",
            "Comprendiamo quanto queste informazioni siano importanti per chi segue una dieta o ha esigenze alimentari specifiche.",
            "La sezione e in sviluppo tecnico; le informazioni caloriche per ciascun prodotto saranno disponibili presto.",
            "Nel frattempo puoi contattarci direttamente: forniremo informazioni indicative sugli ingredienti su richiesta.",
            "Grazie per la fiducia.",
        ],
    },
    privacy: {
        badge: "Legale",
        title: "Informativa sulla privacy",
        subtitle: "Trattamento dei dati personali (GDPR)",
        sections: [
            {
                heading: "1. Disposizioni generali",
                paragraphs: [
                    "Questo documento descrive i principi di trattamento dei dati personali ai sensi del Regolamento (UE) 2016/679 (GDPR) e della normativa ceca applicabile.",
                    "Il Titolare attribuisce massima importanza alla tutela della privacy e tratta i dati in conformita alla legge vigente.",
                ],
            },
            {
                heading: "2. Termini utilizzati",
                items: [
                    "Dati personali - qualsiasi informazione relativa a una persona fisica identificata o identificabile.",
                    "Trattamento - qualsiasi operazione su dati personali, automatizzata o manuale.",
                    "Utente - qualsiasi persona fisica che visita il sito del Titolare.",
                    "Titolare - soggetto che determina finalita e mezzi del trattamento.",
                ],
            },
        ],
    },
    payment: {
        badge: "Pagamento ordine",
        title: "Metodi di pagamento",
        intro: "Offriamo metodi di pagamento comodi e trasparenti, cosi puoi scegliere la soluzione migliore durante l'ordine.",
        available: "Metodi di pagamento attualmente disponibili:",
        cash: "Pagamento in contanti in corone ceche al corriere alla consegna.",
        card: "Pagamento con carta tramite terminale del corriere (Visa/MasterCard, Apple Pay, Google Pay).",
        stripe: "Pagamento online sicuro tramite Stripe al checkout.",
        legal: "Tutti i pagamenti sono elaborati in CZK secondo la legge ceca. Viene rilasciata ricevuta per ogni ordine.",
        contactLead: "Domande sui pagamenti? Il nostro manager ti aiutera:",
    },
    franchise: {
        pageTitle: "Acquista una franchigia SushiBos",
        intro: [
            "Avvia la tua attivita di consegna sushi con un brand che forma, supporta e aiuta a raggiungere risultati.",
            "Non vendiamo solo franchigie: ti accompagniamo dal lancio alla gestione stabile.",
            "Ricevi formazione del team, soluzioni di avvio e supporto in ogni fase chiave.",
        ],
        whatYouGetTitle: "Cosa ottieni",
        whatYouGetItems: [
            "formazione e supporto dal team SushiBos",
            "aiuto nell'avvio e nell'organizzazione dei processi",
            "modello di business chiaro",
            "supporto pratico verso risultati misurabili",
            "prospettiva di rientro dell'investimento in tempi ragionevoli",
        ],
        managerNote: "Chiedi al nostro business manager i dettagli su condizioni, avvio e partnership.",
        aboutTitle: "Informazioni sull'azienda",
        aboutBody: [
            "SUSHIBOSS e un formato di business unico, costruito su esperienza reale e lezioni apprese.",
            "L'azienda ha oltre 5 anni di esperienza pratica nel lancio di concept food in diversi formati.",
        ],
        benefitsTitle: "Vantaggi della franchigia SushiBoss",
        benefits: [],
        phasesTitle: "Fasi di apertura",
        phases: [],
        formTitle: "Scopri di piu e compila il modulo",
        formDescription: "Lascia i tuoi contatti e i nostri manager ti spiegheranno in dettaglio le opzioni di franchigia.",
        fields: { name: "Nome", phone: "Telefono", submit: "Apri questionario" },
    },
}

const ptBrPages: StaticPages = {
    ...enBase,
    about: {
        badge: "Quem somos?",
        title: "SUSHIBOSS e uma marca moderna de delivery de sushi",
        p1: "A SUSHIBOSS traz para Praga um novo nivel de qualidade e sabor. Nao somos apenas mais um restaurante de sushi: criamos uma experiencia que fica na memoria.",
        p2: "Todos os dias trabalhamos com ingredientes frescos, acompanhamos tendencias e melhoramos continuamente o cardapio. Cuidamos dos detalhes, da escolha do peixe a apresentacao final de cada combo.",
        cityTitle: "SUSHIBOSS Praga",
        citySubtitle: "Sushi fresco, interior moderno e entrega rapida. Peça e aproveite como um BOSS.",
    },
    productUse: {
        badge: "Responsabilidade",
        title: "Responsabilidade do produto e recomendacoes de uso",
        paragraphs: [
            "O Ministerio da Saude da Republica Tcheca nao recomenda que criancas consumam produtos com peixe cru, frutos do mar e outros ingredientes potencialmente alergicos sem tratamento termico previo.",
            "A administracao do estabelecimento nao se responsabiliza por possiveis efeitos negativos a saude de criancas decorrentes do consumo dos nossos produtos.",
            "A decisao sobre o consumo dos nossos pratos por criancas cabe totalmente ao comprador (pais ou responsaveis legais). Antes de pedir, recomendamos verificar composicao e condicoes individuais de saude.",
        ],
    },
    shelfLife: {
        badge: "Validade",
        title: "Prazo de validade dos produtos",
        paragraphs: [
            "Aplica-se a validade e limites de consumo.",
            "Nossos pratos sao preparados somente sob pedido e entregues frescos.",
            "Tempo recomendado de consumo: em ate 3 horas apos o preparo.",
            "Em refrigeracao (+2 ... +6 C): no maximo 12 horas.",
            "A +8 C ou mais: consumir em ate 2 horas.",
            "O horario de preparo do pedido aparece no comprovante.",
            "Use essa informacao como referencia para consumo seguro.",
            "Nao recomendamos consumir produtos apos o prazo indicado nem reaquecer pratos com peixe sem tratamento termico.",
            "A empresa nao se responsabiliza pela qualidade dos produtos apos o periodo recomendado de consumo.",
        ],
    },
    publicOffer: publicOfferByLocale["pt-BR"],
    calories: {
        badge: "Informacao",
        title: "Informacoes de calorias dos pratos",
        paragraphs: [
            "O site esta atualizando a secao com detalhes de calorias, valor nutricional e composicao dos pratos.",
            "Sabemos como essas informacoes sao importantes para clientes que acompanham a alimentacao ou possuem necessidades especificas.",
            "A secao esta em desenvolvimento tecnico; as calorias por item estarao disponiveis em breve no site.",
            "Ate la, voce pode falar conosco diretamente: forneceremos informacoes aproximadas sobre ingredientes sob solicitacao.",
            "Obrigado pela confianca.",
        ],
    },
    privacy: {
        badge: "Legal",
        title: "Politica de privacidade",
        subtitle: "Tratamento de dados pessoais (GDPR)",
        sections: [
            {
                heading: "1. Disposicoes gerais",
                paragraphs: [
                    "Este documento descreve os principios de tratamento de dados pessoais de acordo com o Regulamento (UE) 2016/679 (GDPR) e a legislacao aplicavel da Republica Tcheca.",
                    "O Controlador da maxima prioridade a protecao da privacidade e trata os dados em conformidade com a legislacao vigente.",
                ],
            },
            {
                heading: "2. Termos utilizados",
                items: [
                    "Dados pessoais - qualquer informacao sobre pessoa fisica identificada ou identificavel.",
                    "Tratamento - qualquer operacao com dados pessoais, automatizada ou manual.",
                    "Usuario - qualquer pessoa fisica que visita o site do Controlador.",
                    "Controlador - entidade que define finalidades e meios do tratamento.",
                ],
            },
        ],
    },
    payment: {
        badge: "Pagamento do pedido",
        title: "Metodos de pagamento",
        intro: "Oferecemos metodos de pagamento praticos e transparentes para que voce escolha a melhor opcao ao finalizar o pedido.",
        available: "Metodos de pagamento disponiveis no momento:",
        cash: "Pagamento em dinheiro em coroas tchecas ao entregador no ato da entrega.",
        card: "Pagamento com cartao via terminal do entregador (Visa/MasterCard, Apple Pay, Google Pay).",
        stripe: "Pagamento online seguro via Stripe no checkout.",
        legal: "Todos os pagamentos sao processados em CZK conforme a legislacao tcheca. Um comprovante e fornecido em cada pedido.",
        contactLead: "Dvidas sobre pagamento? Nosso gerente ajuda voce:",
    },
    franchise: {
        pageTitle: "Comprar uma franquia SushiBos",
        intro: [
            "Lance seu proprio delivery de sushi com uma marca que treina, apoia e ajuda voce a gerar resultados.",
            "Nao vendemos apenas franquias: ajudamos da abertura ate uma operacao estavel.",
            "Voce recebe treinamento de equipe, solucoes de inicio e suporte em todas as etapas chave.",
        ],
        whatYouGetTitle: "O que voce recebe",
        whatYouGetItems: [
            "treinamento e suporte da equipe SushiBos",
            "ajuda no lancamento e na organizacao dos processos",
            "modelo de negocio claro",
            "apoio pratico para atingir resultados mensuraveis",
            "perspectiva de retorno do investimento em prazo razoavel",
        ],
        managerNote: "Fale com nosso gerente comercial para detalhes sobre condicoes, abertura e parceria.",
        aboutTitle: "Sobre a empresa",
        aboutBody: [
            "A SUSHIBOSS e um formato de negocio unico, construido sobre experiencia real e aprendizados.",
            "A empresa tem mais de 5 anos de experiencia pratica no lancamento de conceitos gastronomicos em varios formatos.",
        ],
        benefitsTitle: "Beneficios da franquia SushiBoss",
        benefits: [],
        phasesTitle: "Etapas de abertura",
        phases: [],
        formTitle: "Saiba mais e preencha o formulario",
        formDescription: "Deixe seus dados de contato e nossos gerentes explicarao em detalhes as opcoes de franquia.",
        fields: { name: "Nome", phone: "Telefone", submit: "Abrir formulario" },
    },
}

const plPages: StaticPages = {
    ...enBase,
    about: {
        badge: "Kim jesteśmy?",
        title: "SUSHIBOSS — nowoczesna marka dostawy sushi",
        p1: "SUSHIBOSS wprowadza do Pragi nowy poziom jakości i smaku. Nie jesteśmy kolejną restauracją sushi — tworzymy doświadczenie, które zapada w pamięć.",
        p2: "Codziennie pracujemy ze świeżymi składnikami, śledzimy trendy i stale ulepszamy menu. Dbamy o detale — od wyboru ryby po finalną prezentację każdego setu.",
        cityTitle: "SUSHIBOSS Praga",
        citySubtitle: "Świeże sushi, nowoczesne wnętrze i szybka dostawa. Zamów i ciesz się jak BOSS.",
    },
    productUse: {
        badge: "Odpowiedzialność i zalecenia",
        title: "Odpowiedzialność i zalecenia dotyczące użytkowania produktu",
        paragraphs: [
            "Informujemy, że czeskie Ministerstwo Zdrowia nie zaleca dzieciom spożywania produktów zawierających surową rybę, owoce morza i inne potencjalnie alergiczne składniki bez uprzedniej obróbki termicznej.",
            "Kierownictwo lokalu nie ponosi odpowiedzialności za ewentualne negatywne skutki zdrowotne u dzieci wynikające ze spożycia naszych produktów.",
            "Decyzja, czy dzieci będą jeść nasze dania, należy w pełni do kupującego (rodziców lub opiekunów prawnych). Przed zamówieniem zalecamy zapoznanie się ze składem produktów i uwzględnienie indywidualnego stanu zdrowia.",
        ],
    },
    shelfLife: {
        badge: "Termin przydatności",
        title: "Termin przydatności produktu",
        paragraphs: [
            "Dotyczy: terminu przydatności i limitów czasu spożycia.",
            "Nasze dania przygotowujemy wyłącznie na zamówienie i dostarczamy świeże.",
            "Zalecany czas spożycia: w ciągu 3 godzin od przygotowania.",
            "Przy przechowywaniu w lodówce (+2 ... +6 °C) — nie dłużej niż 12 godzin.",
            "Przy +8 °C i wyżej — spożyj w ciągu 2 godzin.",
            "Czas przygotowania Twojego zamówienia widnieje na paragonie.",
            "Traktuj to jako wskazówkę przy ustalaniu bezpiecznego okna spożycia.",
            "Nie zalecamy spożywania produktu po upływie wskazanego terminu ani podgrzewania dań z rybą bez obróbki termicznej.",
            "Firma nie odpowiada za jakość produktów po upływie zalecanego okresu spożycia.",
        ],
    },
    publicOffer: publicOfferByLocale.pl,
    calories: {
        badge: "Informacja",
        title: "Informacje o kaloryczności dań",
        paragraphs: [
            "Strona aktualizuje sekcję z danymi o kaloriach, wartości odżywczej i składzie dań.",
            "Rozumiemy, jak ważna jest pełna informacja dla klientów śledzących dietę lub mających szczególne potrzeby, dlatego już wdrażamy tę funkcję.",
            "Trwa techniczny rozwój sekcji „Wartość odżywcza”; wkrótce kaloryczność każdej pozycji będzie dostępna na stronie w odpowiednim formacie.",
            "Do tego czasu możesz skontaktować się z nami bezpośrednio — na życzenie podamy przybliżone informacje o konkretnych składnikach.",
            "Dziękujemy za wyrozumiałość i zaufanie.",
        ],
    },
    privacy: {
        badge: "Informacje prawne",
        title: "Polityka prywatności",
        subtitle: "Przetwarzanie danych osobowych (RODO/GDPR)",
        sections: [
            {
                heading: "1. Postanowienia ogólne",
                paragraphs: [
                    "Niniejszy dokument opisuje zasady przetwarzania danych osobowych zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO) oraz powiązanymi przepisami prawa Czechy. Zasady te dotyczą wszystkich danych osobowych przetwarzanych przez operatora strony (Administratora).",
                    "Administrator przykłada maksymalną wagę do ochrony prywatności i danych osobowych użytkowników oraz zapewnia przetwarzanie zgodnie z obowiązującym prawem.",
                ],
            },
            {
                heading: "2. Używane pojęcia",
                items: [
                    "Dane osobowe — wszelkie informacje o zidentyfikowanej lub możliwej do zidentyfikowania osobie fizycznej.",
                    "Przetwarzanie — każda operacja lub zbiór operacji wykonywanych na danych osobowych, automatycznie lub ręcznie.",
                    "Użytkownik — każda osoba fizyczna odwiedzająca stronę Administratora.",
                    "Administrator — podmiot określający cele i środki przetwarzania danych osobowych.",
                ],
            },
            {
                heading: "3. Zakres przetwarzanych danych osobowych",
                paragraphs: ["Administrator może przetwarzać w szczególności następujące dane osobowe:"],
                items: [
                    "imię i nazwisko;",
                    "adres e-mail;",
                    "numer telefonu;",
                    "adres dostawy;",
                    "dane techniczne (adres IP, pliki cookie, dane o urządzeniu i przeglądarce).",
                ],
            },
            {
                heading: "4. Cele przetwarzania danych osobowych",
                paragraphs: ["Dane osobowe są przetwarzane w celu:"],
                items: [
                    "obsługi zamówień i świadczenia usług;",
                    "komunikacji z klientami;",
                    "wysyłania komunikacji handlowych (za zgodą użytkownika);",
                    "poprawy jakości strony i usług;",
                    "wywiązania się z obowiązków prawnych.",
                ],
            },
            {
                heading: "5. Podstawa prawna przetwarzania",
                paragraphs: ["Przetwarzanie danych osobowych odbywa się na podstawie:"],
                items: [
                    "wykonania umowy;",
                    "zgody osoby, której dane dotyczą;",
                    "wywiązania się z obowiązków prawnych Administratora;",
                    "prawnie uzasadnionego interesu Administratora.",
                ],
            },
            {
                heading: "6. Czas przechowywania danych",
                paragraphs: [
                    "Dane osobowe są przechowywane tylko tak długo, jak to konieczne do osiągnięcia celu przetwarzania, lub przez okres określony prawem.",
                ],
            },
            {
                heading: "7. Prawa osoby, której dane dotyczą",
                paragraphs: ["Użytkownik ma prawo:"],
                items: [
                    "dostępu do swoich danych osobowych;",
                    "sprostowania lub usunięcia danych;",
                    "ograniczenia przetwarzania;",
                    "wniesienia sprzeciwu wobec przetwarzania;",
                    "przenoszenia danych;",
                    "wycofania zgody na przetwarzanie.",
                ],
            },
            {
                heading: "8. Pliki cookie",
                paragraphs: [
                    "Strona używa plików cookie w celu zapewnienia poprawnego działania, analizy ruchu i ulepszania usług. Użytkownik może zarządzać plikami cookie w swojej przeglądarce.",
                ],
            },
            {
                heading: "9. Bezpieczeństwo płatności",
                paragraphs: [
                    "Płatności online są realizowane przez zabezpieczone bramki płatnicze. Dane kart płatniczych nie są przechowywane na serwerach Administratora i są przesyłane wyłącznie w formie zaszyfrowanej, zgodnie ze standardami bezpieczeństwa instytucji płatniczych.",
                ],
            },
            {
                heading: "10. Postanowienia końcowe",
                paragraphs: [
                    "Niniejsza polityka może być okresowo aktualizowana. Aktualna wersja jest zawsze dostępna na stronie Administratora.",
                    "W sprawach dotyczących ochrony danych osobowych użytkownik może kontaktować się z Administratorem przez dane kontaktowe podane na stronie.",
                ],
            },
        ],
    },
    payment: {
        badge: "Płatność za zamówienie",
        title: "Sposoby płatności",
        intro: "Dbamy o Twoją wygodę, dlatego oferujemy wygodne i przejrzyste sposoby płatności. Najlepszą opcję wybierasz podczas składania zamówienia.",
        available: "Obecnie dostępne sposoby płatności:",
        cash: "Płatność gotówką w koronach czeskich u kuriera przy odbiorze.",
        card: "Płatność kartą przez terminal kuriera (Visa/Mastercard, Apple Pay, Google Pay).",
        stripe: "Bezpieczna płatność online przez Stripe podczas checkoutu.",
        legal: "Wszystkie płatności są realizowane w CZK zgodnie z czeskim prawem. Do każdego zamówienia dołączony jest paragon.",
        contactLead: "Pytania o płatność? Nasz menedżer pomoże:",
    },
    franchise: {
        pageTitle: "Kup franczyzę SushiBoss",
        intro: [
            "Uruchom własną dostawę sushi z marką, która nauczy, wspiera i pomoże osiągnąć wyniki.",
            "Nie tylko sprzedajemy franczyzę — towarzyszymy Ci od startu po stabilne działania.",
            "Otrzymujesz szkolenie zespołu, gotowe rozwiązania na start i wsparcie na każdym kluczowym etapie.",
        ],
        whatYouGetTitle: "Co otrzymujesz",
        whatYouGetItems: [
            "szkolenie i wsparcie od zespołu SushiBoss",
            "pomoc przy starcie i organizacji procesów",
            "jasny model biznesowy",
            "praktyczne wsparcie aż do mierzalnego rezultatu",
            "perspektywę zwrotu inwestycji w rozsądnym czasie",
        ],
        managerNote: "Szczegóły warunków, uruchomienia i współpracy uzyskasz u menedżera biznesowego.",
        aboutTitle: "O firmie",
        aboutBody: [
            "SUSHIBOSS to unikalny format biznesu, zbudowany na własnym doświadczeniu i wyciągniętych lekcjach.",
            "Firma ma ponad 5 lat praktycznego doświadczenia w uruchamianiu konceptów gastronomicznych w różnych formatach — od 18 do 450 m².",
            "Dobrze rozumiemy, jaki format pasuje do danej lokalizacji.",
            "GŁÓWNA CECHA NASZYCH LOKALI: NISKA CENA I WYSOKA JAKOŚĆ!",
            "Jako pierwsza uczyniliśmy duże i smaczne japońskie rolki dostępnymi dla każdego — dzięki dużym wolumenom sprzedaży i bezpośrednim dostawom składników.",
        ],
        benefitsTitle: "Korzyści franczyzy SushiBoss",
        benefits: [
            { title: "Odporność biznesu na kryzys", text: "udało nam się otworzyć biznes w czasie pandemii; od początku ograniczeń działało 22 zyskownych punktów" },
            { title: "Niska kwota inwestycji", text: "zwrot inwestycji w rozsądnym czasie — od 8 miesięcy" },
            { title: "Wiemy, jak przyciągnąć klientów do TWOJEGO SushiBoss", text: "znamy marketing w tej niszy i wiemy, jak skutecznie używać narzędzi reklamowych" },
            { title: "Szybkie tempo skalowania", text: "marka stała się siecią w mniej niż 2 lata" },
            { title: "Model biznesowy sprawdzony w Ukrainie", text: "format take away jest popularny na całym świecie; sushi na wynos jest szczególnie popularne w Ukrainie" },
        ],
        phasesTitle: "Etapy otwarcia",
        phases: [
            "Podpisanie umowy koncesji handlowej",
            "Wybór lokalu i rozpoczęcie remontu",
            "Projekt wnętrza i renowacja lokalu",
            "Rekrutacja i szkolenie menedżera lokalu",
            "Przygotowanie zespołu wyjazdowego i otwarcie",
            "Wsparcie we wszystkich sprawach aż do osiągnięcia wyniku",
        ],
        formTitle: "Dowiedz się więcej i wypełnij formularz",
        formDescription: "Zostaw dane kontaktowe — nasi menedżerowie szczegółowo wyjaśnią możliwości franczyzy.",
        fields: { name: "Imię", phone: "Telefon", submit: "Wyślij formularz" },
    },
}

const pagesByLocale: Record<Locale, StaticPages> = {
    en: enBase,
    cs: csPages,
    uk: ukPages,
    ru: ruPages,
    de: dePages,
    fr: frPages,
    es: esPages,
    "pt-BR": ptBrPages,
    pl: plPages,
}

export function getStaticPages(locale: Locale): StaticPages {
    return pagesByLocale[locale] ?? enBase
}

