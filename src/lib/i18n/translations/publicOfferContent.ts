import type { Locale } from "../types"

export type PublicOfferSection = { heading: string; paragraphs?: string[]; items?: string[] }
export type PublicOfferCopy = {
    badge: string
    title: string
    subtitle: string
    sections: PublicOfferSection[]
}

const SITE_URL = "https://sushiboss.com.ua/"

const cs: PublicOfferCopy = {
    badge: "Smlouva",
    title: "Smlouva o veřejné nabídce",
    subtitle: "Smlouva o veřejné nabídce kavárny-obchodu Sushiboss",
    sections: [
        {
            heading: "1. Obecná ustanovení",
            paragraphs: [
                `1.1. Tato nabídka je oficiální návrh internetového obchodu (kavárny-obchodu) „Sushiboss“, dále jen „Prodávající“, uzavřít Smlouvu o koupi zboží na dálku, tj. přes internetový obchod, dále jen „Smlouva“, a zveřejňuje Veřejnou nabídku (nabídku) na oficiálním internetovém webu Prodávajícího „${SITE_URL}“ (dále jen „Internetový web“).`,
                "1.2. Okamžikem úplného a bezpodmínečného přijetí nabídky Prodávajícího kupujícím (akceptace) k uzavření elektronické smlouvy o koupi zboží se považuje fakt úhrady objednávky Kupujícím za podmínek této smlouvy, v termínech a za ceny uvedené na internetovém webu Prodávajícího.",
            ],
        },
        {
            heading: "2. Pojmy a definice",
            paragraphs: [
                "2.1. V této nabídce, pokud kontext nevyžaduje jinak, mají níže uvedené pojmy následující význam:",
            ],
            items: [
                "„Zboží“ – pokrmy, nápoje, doplňky a jednorázové pomůcky, produkty pro přípravu sushi a dalších jídel japonské kuchyně;",
                "„Internetový obchod“ – prostředek pro nabídku nebo realizaci zboží, práce nebo služby prostřednictvím elektronické dohody;",
                "„Prodávající“ – společnost, která prodává zboží uvedené na internetovém webu;",
                "„Kupující“ – fyzická osoba, která uzavřela se Prodávajícím smlouvu za níže uvedených podmínek;",
                "„Objednávka“ – výběr jednotlivých položek z nabídky zboží uvedených Kupujícím při zadávání objednávky a platbě.",
            ],
        },
        {
            heading: "3. Předmět smlouvy",
            paragraphs: [
                "3.1. Prodávající se zavazuje převést Zboží do vlastnictví Kupujícího a Kupující se zavazuje Zboží zaplatit a převzít za podmínek této Smlouvy.",
                "Tato smlouva upravuje nákup a prodej zboží v internetovém obchodě, včetně:",
            ],
            items: [
                "dobrovolného výběru zboží Kupujícím v internetovém obchodě;",
                "samostatného zadání objednávky Kupujícím v internetovém obchodě;",
                "platby objednávky, provedené v internetovém obchodě;",
                "zpracování a doručení objednávky Kupujícímu za podmínek této smlouvy.",
            ],
        },
        {
            heading: "4. Postup zadání objednávky",
            paragraphs: [
                "4.1. Kupující má právo objednat jakékoli zboží dostupné na webu internetového obchodu.",
                "4.2. Každá položka může být objednána v libovolném množství.",
                "4.3. V případě nedostupnosti zboží je provozovatel nebo administrátor povinen informovat Kupujícího (telefonicky nebo e-mailem).",
                "4.4. V případě nedostupnosti zboží má Kupující právo zvolit jeho náhradu, odmítnout položku nebo zrušit objednávku.",
            ],
        },
        {
            heading: "5. Postup platby objednávky",
            paragraphs: [
                "Bezhotovostní převod prostřednictvím platebního systému Interkassa",
                "5.1. Platba se provádí po zadání a potvrzení objednávky zboží Kupujícím na webu prostřednictvím platebního systému Interkassa.",
                "5.2. Pokud finanční prostředky nedorazí, internetový obchod si vyhrazuje právo objednávku zrušit.",
            ],
        },
        {
            heading: "6. Podmínky doručení objednávky",
            paragraphs: [
                "6.1. Doručení zakoupeného zboží se provádí na adresu uvedenou Kupujícím při zadávání objednávky nebo telefonicky, kurýrem společnosti Sushiboss.",
                "6.2. K objednávce jsou přiloženy dokumenty dle zákonů Ukrajiny (účtenka).",
            ],
        },
        {
            heading: "7. Práva a povinnosti stran",
            paragraphs: ["7.1. Prodávající má právo:"],
            items: [
                "jednostranně ukončit poskytování služeb dle této smlouvy v případě porušení podmínek Kupujícím.",
            ],
        },
        {
            heading: "7.2. Povinnosti kupujícího",
            paragraphs: ["Kupující je povinen:"],
            items: ["včas zaplatit a převzít objednávku podle podmínek této smlouvy."],
        },
        {
            heading: "7.3. Práva kupujícího",
            paragraphs: ["Kupující má právo:"],
            items: [
                "zadat objednávku v internetovém obchodě;",
                "uzavřít elektronickou smlouvu;",
                "žádat od Prodávajícího plnění podmínek této smlouvy.",
            ],
        },
        {
            heading: "8. Odpovědnost stran",
            paragraphs: [
                "8.1. Strany nesou odpovědnost za nesplnění nebo řádné nesplnění podmínek této smlouvy v souladu s touto smlouvou a platnými právními předpisy Ukrajiny.",
                "8.2. Prodávající nenese odpovědnost za:",
            ],
            items: [
                "změněný vzhled Zboží výrobcem;",
                "mírné odchylky barev zboží způsobené odlišným zobrazením monitorů;",
                "pravdivost informací poskytnutých Kupujícím při zadání objednávky;",
                "zpoždění nebo přerušení poskytování služeb mimo jeho kontrolu;",
                "protiprávní činnost Kupujícího pomocí přístupu k internetu;",
                "předání síťových identifikátorů Kupujícího třetím osobám.",
            ],
        },
        {
            heading: "8.3.–8.5. Další ustanovení o odpovědnosti",
            paragraphs: [
                "8.3. Kupující odpovídá za škody způsobené jeho činy při používání přístupu k internetu.",
                "8.4. V případě nepředvídatelných událostí jsou strany osvobozeny od plnění podmínek této smlouvy.",
                "8.5. Strany se snaží řešit spory výhradně jednáním.",
            ],
        },
        {
            heading: "9. Další podmínky",
            paragraphs: [
                "9.1. Internetový obchod si vyhrazuje právo jednostranně měnit tuto smlouvu při předchozím zveřejnění na webu.",
                "9.2. Internetový obchod je určen pro organizaci prodeje zboží na dálku přes internet.",
                "9.3. Kupující odpovídá za pravdivost údajů uvedených při objednávce a souhlasí se zpracováním osobních údajů.",
                "9.4. Platba Kupujícím objednaného zboží znamená plný souhlas Kupujícího s podmínkami smlouvy.",
                "9.5. Faktické datum elektronické dohody mezi stranami je datum přijetí podmínek.",
                "9.6. Používání internetového obchodu pro prohlížení zboží a zadání objednávky je zdarma.",
                "9.7. Informace poskytnuté Kupujícím jsou důvěrné a použity pouze pro zpracování objednávky a doručení.",
            ],
        },
        {
            heading: "10. Doba platnosti smlouvy",
            paragraphs: [
                "10.1. Elektronická smlouva se považuje za uzavřenou okamžikem přijetí nabídky.",
                "10.2. Před uplynutím doby platnosti této Smlouvy ji lze vypovědět vzájemnou dohodou stran až do skutečného dodání zboží, a to vrácením peněžních prostředků.",
                "10.3. Strany mají právo tuto Smlouvu jednostranně vypovědět v případě nesplnění podmínek jednou ze stran.",
            ],
        },
    ],
}

const uk: PublicOfferCopy = {
    badge: "Договір",
    title: "Договір публічної оферти",
    subtitle: "Договір публічної оферти кав'ярні-магазину Sushiboss",
    sections: [
        {
            heading: "1. Загальні положення",
            paragraphs: [
                `1.1. Ця пропозиція є офіційною пропозицією інтернет-магазину (кав'ярні-магазину) «Sushiboss», далі — «Продавець», укласти Договір купівлі-продажу товарів дистанційним способом, тобто через інтернет-магазин, далі — «Договір», та оприлюднює Публічну пропозицію (оферту) на офіційному інтернет-сайті Продавця «${SITE_URL}» (далі — «Інтернет-сайт»).`,
                "1.2. Моментом повного та безумовного прийняття пропозиції Продавця покупцем (акцептом) укладення електронного договору купівлі-продажу товарів вважається факт оплати замовлення Покупцем за умов цього договору, у терміни та за цінами, зазначеними на інтернет-сайті Продавця.",
            ],
        },
        {
            heading: "2. Поняття та визначення",
            paragraphs: ["2.1. У цій пропозиції, якщо контекст не вимагає іншого, нижченаведені терміни мають таке значення:"],
            items: [
                "«Товар» — страви, напої, доповнення та одноразові засоби, продукти для приготування суші та інших страв японської кухні;",
                "«Інтернет-магазин» — засіб для пропозиції або реалізації товарів, робіт чи послуг шляхом електронної угоди;",
                "«Продавець» — компанія, яка продає товари, зазначені на інтернет-сайті;",
                "«Покупець» — фізична особа, яка уклала з Продавцем договір за нижченаведених умов;",
                "«Замовлення» — вибір окремих позицій із пропозиції товарів, зазначених Покупцем під час оформлення замовлення та оплати.",
            ],
        },
        {
            heading: "3. Предмет договору",
            paragraphs: [
                "3.1. Продавець зобов'язується передати Товар у власність Покупця, а Покупець зобов'язується оплатити та отримати Товар за умов цього Договору.",
                "Цей договір регулює купівлю-продаж товарів в інтернет-магазині, зокрема:",
            ],
            items: [
                "добровільний вибір товару Покупцем в інтернет-магазині;",
                "самостійне оформлення замовлення Покупцем в інтернет-магазині;",
                "оплату замовлення, здійснену в інтернет-магазині;",
                "обробку та доставку замовлення Покупцю за умов цього договору.",
            ],
        },
        {
            heading: "4. Порядок оформлення замовлення",
            paragraphs: [
                "4.1. Покупець має право замовити будь-який товар, доступний на сайті інтернет-магазину.",
                "4.2. Кожну позицію можна замовити в будь-якій кількості.",
                "4.3. У разі відсутності товару оператор або адміністратор зобов'язаний повідомити Покупця (телефоном або електронною поштою).",
                "4.4. У разі відсутності товару Покупець має право обрати заміну, відмовитися від позиції або скасувати замовлення.",
            ],
        },
        {
            heading: "5. Порядок оплати замовлення",
            paragraphs: [
                "Безготівковий переказ через платіжну систему Interkassa",
                "5.1. Оплата здійснюється після оформлення та підтвердження замовлення Покупцем на сайті через платіжну систему Interkassa.",
                "5.2. Якщо кошти не надійшли, інтернет-магазин залишає за собою право скасувати замовлення.",
            ],
        },
        {
            heading: "6. Умови доставки замовлення",
            paragraphs: [
                "6.1. Доставка придбаного товару здійснюється за адресою, зазначеною Покупцем під час оформлення замовлення або за телефоном, кур'єром компанії Sushiboss.",
                "6.2. До замовлення додаються документи відповідно до законодавства України (чек).",
            ],
        },
        {
            heading: "7. Права та обов'язки сторін",
            paragraphs: ["7.1. Продавець має право:"],
            items: [
                "односторонньо припинити надання послуг за цим договором у разі порушення умов Покупцем.",
            ],
        },
        {
            heading: "7.2. Обов'язки покупця",
            paragraphs: ["Покупець зобов'язаний:"],
            items: ["своєчасно оплатити та отримати замовлення відповідно до умов цього договору."],
        },
        {
            heading: "7.3. Права покупця",
            paragraphs: ["Покупець має право:"],
            items: [
                "оформити замовлення в інтернет-магазині;",
                "укласти електронний договір;",
                "вимагати від Продавця виконання умов цього договору.",
            ],
        },
        {
            heading: "8. Відповідальність сторін",
            paragraphs: [
                "8.1. Сторони несуть відповідальність за невиконання або неналежне виконання умов цього договору відповідно до цього договору та чинного законодавства України.",
                "8.2. Продавець не несе відповідальності за:",
            ],
            items: [
                "змінений вигляд Товару виробником;",
                "незначні відхилення кольору товару через різне відображення на моніторах;",
                "достовірність інформації, наданої Покупцем під час оформлення замовлення;",
                "затримку або переривання надання послуг поза його контролем;",
                "протиправну діяльність Покупця через доступ до інтернету;",
                "передачу мережевих ідентифікаторів Покупця третім особам.",
            ],
        },
        {
            heading: "8.3.–8.5. Інші положення про відповідальність",
            paragraphs: [
                "8.3. Покупець відповідає за збитки, завдані його діями під час використання доступу до інтернету.",
                "8.4. У разі форс-мажорних обставин сторони звільняються від виконання умов цього договору.",
                "8.5. Сторони намагаються вирішувати спори виключно шляхом переговорів.",
            ],
        },
        {
            heading: "9. Інші умови",
            paragraphs: [
                "9.1. Інтернет-магазин залишає за собою право односторонньо змінювати цей договір із попереднім оприлюдненням на сайті.",
                "9.2. Інтернет-магазин призначений для організації дистанційного продажу товарів через інтернет.",
                "9.3. Покупець відповідає за достовірність даних, зазначених під час замовлення, та погоджується на обробку персональних даних.",
                "9.4. Оплата товару, замовленого Покупцем, означає повну згоду Покупця з умовами договору.",
                "9.5. Фактичною датою електронної угоди між сторонами є дата прийняття умов.",
                "9.6. Користування інтернет-магазином для перегляду товарів та оформлення замовлення є безкоштовним.",
                "9.7. Інформація, надана Покупцем, є конфіденційною та використовується лише для обробки замовлення та доставки.",
            ],
        },
        {
            heading: "10. Строк дії договору",
            paragraphs: [
                "10.1. Електронний договір вважається укладеним з моменту прийняття пропозиції.",
                "10.2. До закінчення строку дії цього Договору його можна розірвати за взаємною згодою сторін до фактичної поставки товару з поверненням коштів.",
                "10.3. Сторони мають право односторонньо розірвати цей Договір у разі невиконання умов однією зі сторін.",
            ],
        },
    ],
}
const ru: PublicOfferCopy = {
    badge: "Договор",
    title: "Договор публичной оферты",
    subtitle: "Договор публичной оферты кафе-магазина Sushiboss",
    sections: [
        {
            heading: "1. Общие положения",
            paragraphs: [
                `1.1. Настоящее предложение является официальным предложением интернет-магазина (кафе-магазина) «Sushiboss», далее — «Продавец», заключить Договор купли-продажи товаров дистанционным способом, то есть через интернет-магазин, далее — «Договор», и публикует Публичное предложение (оферту) на официальном интернет-сайте Продавца «${SITE_URL}» (далее — «Интернет-сайт»).`,
                "1.2. Моментом полного и безусловного принятия предложения Продавца покупателем (акцептом) заключения электронного договора купли-продажи товаров считается факт оплаты заказа Покупателем на условиях настоящего договора, в сроки и по ценам, указанным на интернет-сайте Продавца.",
            ],
        },
        {
            heading: "2. Понятия и определения",
            paragraphs: ["2.1. В настоящем предложении, если контекст не требует иного, нижеприведённые термины имеют следующее значение:"],
            items: [
                "«Товар» — блюда, напитки, дополнения и одноразовые средства, продукты для приготовления суши и других блюд японской кухни;",
                "«Интернет-магазин» — средство для предложения или реализации товаров, работ или услуг путём электронной сделки;",
                "«Продавец» — компания, которая продаёт товары, указанные на интернет-сайте;",
                "«Покупатель» — физическое лицо, заключившее с Продавцом договор на нижеприведённых условиях;",
                "«Заказ» — выбор отдельных позиций из предложения товаров, указанных Покупателем при оформлении заказа и оплате.",
            ],
        },
        {
            heading: "3. Предмет договора",
            paragraphs: [
                "3.1. Продавец обязуется передать Товар в собственность Покупателя, а Покупатель обязуется оплатить и получить Товар на условиях настоящего Договора.",
                "Настоящий договор регулирует куплю-продажу товаров в интернет-магазине, в частности:",
            ],
            items: [
                "добровольный выбор товара Покупателем в интернет-магазине;",
                "самостоятельное оформление заказа Покупателем в интернет-магазине;",
                "оплату заказа, совершённую в интернет-магазине;",
                "обработку и доставку заказа Покупателю на условиях настоящего договора.",
            ],
        },
        {
            heading: "4. Порядок оформления заказа",
            paragraphs: [
                "4.1. Покупатель вправе заказать любой товар, доступный на сайте интернет-магазина.",
                "4.2. Каждую позицию можно заказать в любом количестве.",
                "4.3. При отсутствии товара оператор или администратор обязан сообщить Покупателю (по телефону или электронной почте).",
                "4.4. При отсутствии товара Покупатель вправе выбрать замену, отказаться от позиции или отменить заказ.",
            ],
        },
        {
            heading: "5. Порядок оплаты заказа",
            paragraphs: [
                "Безналичный перевод через платёжную систему Interkassa",
                "5.1. Оплата производится после оформления и подтверждения заказа Покупателем на сайте через платёжную систему Interkassa.",
                "5.2. Если средства не поступили, интернет-магазин оставляет за собой право отменить заказ.",
            ],
        },
        {
            heading: "6. Условия доставки заказа",
            paragraphs: [
                "6.1. Доставка приобретённого товара осуществляется по адресу, указанному Покупателем при оформлении заказа или по телефону, курьером компании Sushiboss.",
                "6.2. К заказу прилагаются документы в соответствии с законодательством Украины (чек).",
            ],
        },
        {
            heading: "7. Права и обязанности сторон",
            paragraphs: ["7.1. Продавец имеет право:"],
            items: [
                "в одностороннем порядке прекратить оказание услуг по настоящему договору в случае нарушения условий Покупателем.",
            ],
        },
        {
            heading: "7.2. Обязанности покупателя",
            paragraphs: ["Покупатель обязан:"],
            items: ["своевременно оплатить и получить заказ в соответствии с условиями настоящего договора."],
        },
        {
            heading: "7.3. Права покупателя",
            paragraphs: ["Покупатель имеет право:"],
            items: [
                "оформить заказ в интернет-магазине;",
                "заключить электронный договор;",
                "требовать от Продавца исполнения условий настоящего договора.",
            ],
        },
        {
            heading: "8. Ответственность сторон",
            paragraphs: [
                "8.1. Стороны несут ответственность за неисполнение или ненадлежащее исполнение условий настоящего договора в соответствии с настоящим договором и действующим законодательством Украины.",
                "8.2. Продавец не несёт ответственности за:",
            ],
            items: [
                "изменённый внешний вид Товара производителем;",
                "незначительные отклонения цвета товара из-за разного отображения на мониторах;",
                "достоверность информации, предоставленной Покупателем при оформлении заказа;",
                "задержку или прерывание оказания услуг вне его контроля;",
                "противоправную деятельность Покупателя через доступ в интернет;",
                "передачу сетевых идентификаторов Покупателя третьим лицам.",
            ],
        },
        {
            heading: "8.3.–8.5. Иные положения об ответственности",
            paragraphs: [
                "8.3. Покупатель отвечает за убытки, причинённые его действиями при использовании доступа в интернет.",
                "8.4. При форс-мажорных обстоятельствах стороны освобождаются от исполнения условий настоящего договора.",
                "8.5. Стороны стремятся разрешать споры исключительно путём переговоров.",
            ],
        },
        {
            heading: "9. Прочие условия",
            paragraphs: [
                "9.1. Интернет-магазин оставляет за собой право в одностороннем порядке изменять настоящий договор с предварительным опубликованием на сайте.",
                "9.2. Интернет-магазин предназначен для организации дистанционной продажи товаров через интернет.",
                "9.3. Покупатель отвечает за достоверность данных, указанных при заказе, и соглашается на обработку персональных данных.",
                "9.4. Оплата товара, заказанного Покупателем, означает полное согласие Покупателя с условиями договора.",
                "9.5. Фактической датой электронной сделки между сторонами является дата принятия условий.",
                "9.6. Пользование интернет-магазином для просмотра товаров и оформления заказа является бесплатным.",
                "9.7. Информация, предоставленная Покупателем, является конфиденциальной и используется только для обработки заказа и доставки.",
            ],
        },
        {
            heading: "10. Срок действия договора",
            paragraphs: [
                "10.1. Электронный договор считается заключённым с момента принятия предложения.",
                "10.2. До окончания срока действия настоящего Договора его можно расторгнуть по взаимному согласию сторон до фактической поставки товара с возвратом средств.",
                "10.3. Стороны вправе в одностороннем порядке расторгнуть настоящий Договор в случае неисполнения условий одной из сторон.",
            ],
        },
    ],
}

const en: PublicOfferCopy = {
    badge: "Agreement",
    title: "Public offer agreement",
    subtitle: "Public offer agreement of the Sushiboss cafe-store",
    sections: [
        {
            heading: "1. General provisions",
            paragraphs: [
                `1.1. This offer is the official proposal of the online store (cafe-store) "Sushiboss", hereinafter the "Seller", to conclude a distance sales contract for goods via the online store, hereinafter the "Contract", and publishes the Public Offer on the Seller's official website "${SITE_URL}" (hereinafter the "Website").`,
                "1.2. Full and unconditional acceptance of the Seller's offer by the buyer (acceptance) to conclude an electronic purchase contract is deemed to occur when the Buyer pays for the order under this contract, within the terms and at the prices stated on the Seller's website.",
            ],
        },
        {
            heading: "2. Terms and definitions",
            paragraphs: ["2.1. In this offer, unless the context requires otherwise, the following terms mean:"],
            items: [
                '"Goods" – meals, beverages, add-ons and disposable items, products for preparing sushi and other Japanese cuisine dishes;',
                '"Online store" – a means of offering or supplying goods, work or services through an electronic agreement;',
                '"Seller" – the company that sells goods listed on the website;',
                '"Buyer" – a natural person who has entered into a contract with the Seller under the conditions below;',
                '"Order" – the selection of individual items from the goods offer specified by the Buyer when placing and paying for an order.',
            ],
        },
        {
            heading: "3. Subject of the contract",
            paragraphs: [
                "3.1. The Seller undertakes to transfer ownership of the Goods to the Buyer, and the Buyer undertakes to pay for and receive the Goods under this Contract.",
                "This contract governs the purchase and sale of goods in the online store, including:",
            ],
            items: [
                "voluntary selection of goods by the Buyer in the online store;",
                "independent placement of an order by the Buyer in the online store;",
                "payment for the order made in the online store;",
                "processing and delivery of the order to the Buyer under this contract.",
            ],
        },
        {
            heading: "4. Order placement procedure",
            paragraphs: [
                "4.1. The Buyer may order any goods available on the online store website.",
                "4.2. Each item may be ordered in any quantity.",
                "4.3. If goods are unavailable, the operator or administrator must inform the Buyer (by phone or email).",
                "4.4. If goods are unavailable, the Buyer may choose a replacement, refuse the item, or cancel the order.",
            ],
        },
        {
            heading: "5. Order payment procedure",
            paragraphs: [
                "Cashless transfer via the Interkassa payment system",
                "5.1. Payment is made after the Buyer places and confirms the order on the website via the Interkassa payment system.",
                "5.2. If funds are not received, the online store reserves the right to cancel the order.",
            ],
        },
        {
            heading: "6. Order delivery conditions",
            paragraphs: [
                "6.1. Purchased goods are delivered to the address specified by the Buyer when placing the order or by phone, by a Sushiboss courier.",
                "6.2. Documents required under the laws of Ukraine (receipt) are attached to the order.",
            ],
        },
        {
            heading: "7. Rights and obligations of the parties",
            paragraphs: ["7.1. The Seller has the right to:"],
            items: ["unilaterally terminate services under this contract if the Buyer breaches its terms."],
        },
        {
            heading: "7.2. Buyer's obligations",
            paragraphs: ["The Buyer must:"],
            items: ["pay for and receive the order on time under this contract."],
        },
        {
            heading: "7.3. Buyer's rights",
            paragraphs: ["The Buyer has the right to:"],
            items: [
                "place an order in the online store;",
                "enter into an electronic contract;",
                "require the Seller to fulfill the terms of this contract.",
            ],
        },
        {
            heading: "8. Liability of the parties",
            paragraphs: [
                "8.1. The parties are liable for failure or improper performance of this contract in accordance with this contract and applicable law of Ukraine.",
                "8.2. The Seller is not liable for:",
            ],
            items: [
                "changes in the appearance of Goods by the manufacturer;",
                "minor color variations due to different monitor displays;",
                "accuracy of information provided by the Buyer when placing an order;",
                "delay or interruption of services beyond its control;",
                "unlawful acts of the Buyer using internet access;",
                "disclosure of the Buyer's network identifiers to third parties.",
            ],
        },
        {
            heading: "8.3.–8.5. Further liability provisions",
            paragraphs: [
                "8.3. The Buyer is liable for damage caused by their actions when using internet access.",
                "8.4. In force majeure events, the parties are released from performance under this contract.",
                "8.5. The parties seek to resolve disputes exclusively through negotiation.",
            ],
        },
        {
            heading: "9. Other conditions",
            paragraphs: [
                "9.1. The online store reserves the right to amend this contract unilaterally after prior publication on the website.",
                "9.2. The online store is intended for organizing distance sales of goods via the internet.",
                "9.3. The Buyer is responsible for the accuracy of data provided when ordering and consents to personal data processing.",
                "9.4. Payment for goods ordered by the Buyer means full acceptance of the contract terms.",
                "9.5. The effective date of the electronic agreement between the parties is the date of acceptance of the terms.",
                "9.6. Use of the online store to browse goods and place orders is free of charge.",
                "9.7. Information provided by the Buyer is confidential and used only to process and deliver the order.",
            ],
        },
        {
            heading: "10. Term of the contract",
            paragraphs: [
                "10.1. The electronic contract is deemed concluded upon acceptance of the offer.",
                "10.2. Before expiry, this Contract may be terminated by mutual agreement until actual delivery of goods, with refund of funds.",
                "10.3. Either party may unilaterally terminate this Contract if the other party fails to fulfill its terms.",
            ],
        },
    ],
}

const de: PublicOfferCopy = {
    badge: "Vertrag",
    title: "Offentliches Angebotsvertrag",
    subtitle: "Offentliches Angebotsvertrag des Sushiboss Cafe-Shops",
    sections: [
        {
            heading: "1. Allgemeine Bestimmungen",
            paragraphs: [
                `1.1. Dieses Angebot ist der offizielle Vorschlag des Online-Shops (Cafe-Shops) „Sushiboss“, nachfolgend „Verkaufer“, einen Fernkaufvertrag uber Waren uber den Online-Shop abzuschließen, nachfolgend „Vertrag“, und veroffentlicht das offentliche Angebot auf der offiziellen Website des Verkaufers „${SITE_URL}“ (nachfolgend „Website“).`,
                "1.2. Der Zeitpunkt der vollstandigen und vorbehaltlosen Annahme des Angebots des Verkaufers durch den Kaufer (Akzeptanz) zum Abschluss eines elektronischen Kaufvertrags gilt als erfolgt mit der Zahlung der Bestellung durch den Kaufer zu den Bedingungen dieses Vertrags zu den auf der Website genannten Fristen und Preisen.",
            ],
        },
        {
            heading: "2. Begriffe und Definitionen",
            paragraphs: ["2.1. In diesem Angebot haben die folgenden Begriffe, sofern der Kontext nichts anderes erfordert, folgende Bedeutung:"],
            items: [
                "„Ware“ – Gerichte, Getranke, Zusatze und Einwegartikel, Produkte zur Zubereitung von Sushi und anderen japanischen Gerichten;",
                "„Online-Shop“ – ein Mittel zur Anbietung oder Erbringung von Waren, Arbeiten oder Dienstleistungen durch eine elektronische Vereinbarung;",
                "„Verkaufer“ – das Unternehmen, das die auf der Website aufgefuhrten Waren verkauft;",
                "„Kaufer“ – eine naturliche Person, die mit dem Verkaufer einen Vertrag zu den unten genannten Bedingungen geschlossen hat;",
                "„Bestellung“ – die Auswahl einzelner Positionen aus dem Warenangebot durch den Kaufer bei Bestellung und Zahlung.",
            ],
        },
        {
            heading: "3. Vertragsgegenstand",
            paragraphs: [
                "3.1. Der Verkaufer verpflichtet sich, das Eigentum an der Ware auf den Kaufer zu ubertragen, und der Kaufer verpflichtet sich, die Ware zu den Bedingungen dieses Vertrags zu bezahlen und entgegenzunehmen.",
                "Dieser Vertrag regelt den Kauf und Verkauf von Waren im Online-Shop, einschließlich:",
            ],
            items: [
                "freiwilliger Auswahl der Ware durch den Kaufer im Online-Shop;",
                "selbststandiger Aufgabe der Bestellung durch den Kaufer im Online-Shop;",
                "Zahlung der Bestellung im Online-Shop;",
                "Bearbeitung und Lieferung der Bestellung an den Kaufer zu den Bedingungen dieses Vertrags.",
            ],
        },
        {
            heading: "4. Bestellablauf",
            paragraphs: [
                "4.1. Der Kaufer hat das Recht, jede auf der Website verfugbare Ware zu bestellen.",
                "4.2. Jede Position kann in beliebiger Menge bestellt werden.",
                "4.3. Bei Nichtverfugbarkeit muss der Betreiber oder Administrator den Kaufer informieren (telefonisch oder per E-Mail).",
                "4.4. Bei Nichtverfugbarkeit kann der Kaufer Ersatz wahlen, die Position ablehnen oder die Bestellung stornieren.",
            ],
        },
        {
            heading: "5. Zahlungsablauf",
            paragraphs: [
                "Bargeldlose Uberweisung uber das Zahlungssystem Interkassa",
                "5.1. Die Zahlung erfolgt nach Aufgabe und Bestatigung der Bestellung durch den Kaufer auf der Website uber Interkassa.",
                "5.2. Wenn keine Mittel eingehen, behalt sich der Online-Shop das Recht vor, die Bestellung zu stornieren.",
            ],
        },
        {
            heading: "6. Lieferbedingungen",
            paragraphs: [
                "6.1. Die Lieferung erfolgt an die vom Kaufer angegebene Adresse oder telefonisch durch einen Kurier von Sushiboss.",
                "6.2. Der Bestellung werden gemaß den Gesetzen der Ukraine Belege (Quittung) beigefugt.",
            ],
        },
        {
            heading: "7. Rechte und Pflichten der Parteien",
            paragraphs: ["7.1. Der Verkaufer hat das Recht:"],
            items: ["die Erbringung von Leistungen nach diesem Vertrag einseitig zu beenden, wenn der Kaufer die Bedingungen verletzt."],
        },
        {
            heading: "7.2. Pflichten des Kaufers",
            paragraphs: ["Der Kaufer ist verpflichtet:"],
            items: ["die Bestellung fristgerecht zu bezahlen und gemaß diesem Vertrag entgegenzunehmen."],
        },
        {
            heading: "7.3. Rechte des Kaufers",
            paragraphs: ["Der Kaufer hat das Recht:"],
            items: [
                "eine Bestellung im Online-Shop aufzugeben;",
                "einen elektronischen Vertrag abzuschließen;",
                "vom Verkaufer die Erfullung der Bedingungen dieses Vertrags zu verlangen.",
            ],
        },
        {
            heading: "8. Haftung der Parteien",
            paragraphs: [
                "8.1. Die Parteien haften fur die Nichterfullung oder mangelhafte Erfullung dieses Vertrags gemaß diesem Vertrag und dem geltenden Recht der Ukraine.",
                "8.2. Der Verkaufer haftet nicht fur:",
            ],
            items: [
                "vom Hersteller geandertes Erscheinungsbild der Ware;",
                "geringe Farbabweichungen durch unterschiedliche Monitordarstellung;",
                "Richtigkeit der vom Kaufer bei der Bestellung angegebenen Informationen;",
                "Verzogerung oder Unterbrechung von Leistungen außerhalb seiner Kontrolle;",
                "rechtswidrige Handlungen des Kaufers uber Internetzugang;",
                "Weitergabe der Netzwerkkennungen des Kaufers an Dritte.",
            ],
        },
        {
            heading: "8.3.–8.5. Weitere Haftungsbestimmungen",
            paragraphs: [
                "8.3. Der Kaufer haftet fur Schaden durch seine Handlungen bei Nutzung des Internetzugangs.",
                "8.4. Bei hoherer Gewalt sind die Parteien von der Erfullung dieses Vertrags befreit.",
                "8.5. Die Parteien bemühen sich, Streitigkeiten ausschließlich durch Verhandlungen zu losen.",
            ],
        },
        {
            heading: "9. Sonstige Bedingungen",
            paragraphs: [
                "9.1. Der Online-Shop behalt sich das Recht vor, diesen Vertrag einseitig nach vorheriger Veroffentlichung auf der Website zu andern.",
                "9.2. Der Online-Shop dient der Organisation des Fernverkaufs von Waren uber das Internet.",
                "9.3. Der Kaufer ist fur die Richtigkeit der Bestelldaten verantwortlich und stimmt der Verarbeitung personenbezogener Daten zu.",
                "9.4. Die Zahlung durch den Kaufer bedeutet vollstandige Zustimmung zu den Vertragsbedingungen.",
                "9.5. Das Datum der elektronischen Vereinbarung ist das Datum der Annahme der Bedingungen.",
                "9.6. Die Nutzung des Online-Shops zum Ansehen von Waren und Aufgeben von Bestellungen ist kostenlos.",
                "9.7. Vom Kaufer bereitgestellte Informationen sind vertraulich und werden nur zur Bearbeitung und Lieferung verwendet.",
            ],
        },
        {
            heading: "10. Vertragslaufzeit",
            paragraphs: [
                "10.1. Der elektronische Vertrag gilt mit Annahme des Angebots als geschlossen.",
                "10.2. Vor Ablauf kann dieser Vertrag einvernehmlich bis zur tatsachlichen Lieferung mit Ruckerstattung beendet werden.",
                "10.3. Jede Partei kann diesen Vertrag einseitig kundigen, wenn die andere Partei die Bedingungen nicht erfullt.",
            ],
        },
    ],
}

const fr: PublicOfferCopy = {
    badge: "Contrat",
    title: "Contrat d'offre publique",
    subtitle: "Contrat d'offre publique du cafe-boutique Sushiboss",
    sections: [
        {
            heading: "1. Dispositions generales",
            paragraphs: [
                `1.1. La presente offre est la proposition officielle de la boutique en ligne (cafe-boutique) « Sushiboss », ci-apres le « Vendeur », de conclure un contrat de vente a distance via la boutique en ligne, ci-apres le « Contrat », et publie l'offre publique sur le site officiel du Vendeur « ${SITE_URL} » (ci-apres le « Site »).`,
                "1.2. L'acceptation complete et inconditionnelle de l'offre du Vendeur par l'acheteur (acceptation) pour conclure un contrat electronique d'achat est reputee avoir lieu au moment du paiement de la commande par l'Acheteur aux conditions, delais et prix indiques sur le site du Vendeur.",
            ],
        },
        {
            heading: "2. Termes et definitions",
            paragraphs: ["2.1. Dans la presente offre, sauf contexte contraire, les termes suivants signifient :"],
            items: [
                "« Marchandises » – plats, boissons, complements et articles jetables, produits pour preparer des sushis et autres plats de cuisine japonaise ;",
                "« Boutique en ligne » – moyen d'offrir ou de fournir des biens, travaux ou services par accord electronique ;",
                "« Vendeur » – la societe qui vend les marchandises indiquees sur le site ;",
                "« Acheteur » – personne physique ayant conclu un contrat avec le Vendeur aux conditions ci-dessous ;",
                "« Commande » – selection des articles proposes par l'Acheteur lors de la commande et du paiement.",
            ],
        },
        {
            heading: "3. Objet du contrat",
            paragraphs: [
                "3.1. Le Vendeur s'engage a transferer la propriete des Marchandises a l'Acheteur, et l'Acheteur s'engage a payer et recevoir les Marchandises aux conditions du present Contrat.",
                "Ce contrat regit l'achat et la vente de marchandises dans la boutique en ligne, notamment :",
            ],
            items: [
                "le choix volontaire des marchandises par l'Acheteur ;",
                "la passation independante de la commande par l'Acheteur ;",
                "le paiement de la commande dans la boutique en ligne ;",
                "le traitement et la livraison de la commande a l'Acheteur selon ce contrat.",
            ],
        },
        {
            heading: "4. Procedure de commande",
            paragraphs: [
                "4.1. L'Acheteur peut commander toute marchandise disponible sur le site.",
                "4.2. Chaque article peut etre commande en toute quantite.",
                "4.3. En cas d'indisponibilite, l'operateur ou l'administrateur doit informer l'Acheteur (par telephone ou e-mail).",
                "4.4. En cas d'indisponibilite, l'Acheteur peut choisir un substitut, refuser l'article ou annuler la commande.",
            ],
        },
        {
            heading: "5. Procedure de paiement",
            paragraphs: [
                "Virement sans especes via le systeme de paiement Interkassa",
                "5.1. Le paiement est effectue apres la commande et sa confirmation sur le site via Interkassa.",
                "5.2. Si les fonds ne sont pas recus, la boutique en ligne se reserve le droit d'annuler la commande.",
            ],
        },
        {
            heading: "6. Conditions de livraison",
            paragraphs: [
                "6.1. La livraison s'effectue a l'adresse indiquee par l'Acheteur ou par telephone, par un coursier Sushiboss.",
                "6.2. Des documents conformes aux lois de l'Ukraine (recu) sont joints a la commande.",
            ],
        },
        {
            heading: "7. Droits et obligations des parties",
            paragraphs: ["7.1. Le Vendeur a le droit :"],
            items: ["de resilier unilateralement les services en cas de violation des conditions par l'Acheteur."],
        },
        {
            heading: "7.2. Obligations de l'acheteur",
            paragraphs: ["L'Acheteur est tenu de :"],
            items: ["payer et recevoir la commande en temps voulu selon ce contrat."],
        },
        {
            heading: "7.3. Droits de l'acheteur",
            paragraphs: ["L'Acheteur a le droit de :"],
            items: [
                "passer une commande dans la boutique en ligne ;",
                "conclure un contrat electronique ;",
                "exiger du Vendeur l'execution des conditions du present contrat.",
            ],
        },
        {
            heading: "8. Responsabilite des parties",
            paragraphs: [
                "8.1. Les parties sont responsables de l'inexecution ou de la mauvaise execution de ce contrat conformement a ce contrat et a la legislation ukrainienne.",
                "8.2. Le Vendeur n'est pas responsable de :",
            ],
            items: [
                "l'aspect modifie des Marchandises par le fabricant ;",
                "de legeres variations de couleur dues aux ecrans ;",
                "l'exactitude des informations fournies par l'Acheteur ;",
                "les retards ou interruptions hors de son controle ;",
                "les actes illicites de l'Acheteur via l'acces Internet ;",
                "la transmission des identifiants reseau de l'Acheteur a des tiers.",
            ],
        },
        {
            heading: "8.3.–8.5. Autres dispositions sur la responsabilite",
            paragraphs: [
                "8.3. L'Acheteur est responsable des dommages causes par ses actions lors de l'utilisation d'Internet.",
                "8.4. En cas de force majeure, les parties sont liberees de l'execution du contrat.",
                "8.5. Les parties cherchent a resoudre les litiges exclusivement par negociation.",
            ],
        },
        {
            heading: "9. Autres conditions",
            paragraphs: [
                "9.1. La boutique en ligne se reserve le droit de modifier unilaterement ce contrat apres publication prealable sur le site.",
                "9.2. La boutique en ligne est destinee a la vente a distance via Internet.",
                "9.3. L'Acheteur est responsable de l'exactitude des donnees de commande et consent au traitement des donnees personnelles.",
                "9.4. Le paiement signifie l'acceptation complete des conditions du contrat.",
                "9.5. La date effective de l'accord electronique est la date d'acceptation des conditions.",
                "9.6. L'utilisation de la boutique pour consulter et commander est gratuite.",
                "9.7. Les informations fournies par l'Acheteur sont confidentielles et utilisees uniquement pour traiter et livrer la commande.",
            ],
        },
        {
            heading: "10. Duree du contrat",
            paragraphs: [
                "10.1. Le contrat electronique est reputé conclu des l'acceptation de l'offre.",
                "10.2. Avant expiration, il peut etre resilie d'un commun accord jusqu'a la livraison effective avec remboursement.",
                "10.3. Chaque partie peut resilier unilateralement en cas de manquement de l'autre partie.",
            ],
        },
    ],
}

const es: PublicOfferCopy = {
    badge: "Contrato",
    title: "Contrato de oferta publica",
    subtitle: "Contrato de oferta publica de la cafeteria-tienda Sushiboss",
    sections: [
        {
            heading: "1. Disposiciones generales",
            paragraphs: [
                `1.1. Esta oferta es la propuesta oficial de la tienda en linea (cafeteria-tienda) «Sushiboss», en adelante el «Vendedor», para celebrar un contrato de compraventa a distancia a traves de la tienda en linea, en adelante el «Contrato», y publica la Oferta Publica en el sitio oficial del Vendedor «${SITE_URL}» (en adelante el «Sitio web»).`,
                "1.2. La aceptacion plena e incondicional de la oferta del Vendedor por el comprador (aceptacion) para celebrar un contrato electronico de compra se considera producida en el momento del pago del pedido por el Comprador en los terminos y precios indicados en el sitio del Vendedor.",
            ],
        },
        {
            heading: "2. Terminos y definiciones",
            paragraphs: ["2.1. En esta oferta, salvo que el contexto exija otra cosa, los terminos siguientes significan:"],
            items: [
                "«Mercancia» – comidas, bebidas, complementos y articulos desechables, productos para preparar sushi y otros platos de cocina japonesa;",
                "«Tienda en linea» – medio para ofrecer o suministrar bienes, trabajos o servicios mediante acuerdo electronico;",
                "«Vendedor» – la empresa que vende la mercancia indicada en el sitio web;",
                "«Comprador» – persona fisica que ha celebrado un contrato con el Vendedor en las condiciones siguientes;",
                "«Pedido» – seleccion de articulos de la oferta indicada por el Comprador al realizar el pedido y el pago.",
            ],
        },
        {
            heading: "3. Objeto del contrato",
            paragraphs: [
                "3.1. El Vendedor se compromete a transferir la propiedad de la Mercancia al Comprador, y el Comprador se compromete a pagar y recibir la Mercancia en las condiciones de este Contrato.",
                "Este contrato regula la compraventa en la tienda en linea, incluido:",
            ],
            items: [
                "la seleccion voluntaria de mercancia por el Comprador;",
                "la realizacion independiente del pedido por el Comprador;",
                "el pago del pedido en la tienda en linea;",
                "el procesamiento y la entrega del pedido al Comprador segun este contrato.",
            ],
        },
        {
            heading: "4. Procedimiento de pedido",
            paragraphs: [
                "4.1. El Comprador puede pedir cualquier mercancia disponible en el sitio.",
                "4.2. Cada articulo puede pedirse en cualquier cantidad.",
                "4.3. Si no hay stock, el operador o administrador debe informar al Comprador (por telefono o correo).",
                "4.4. Si no hay stock, el Comprador puede elegir sustituto, rechazar el articulo o cancelar el pedido.",
            ],
        },
        {
            heading: "5. Procedimiento de pago",
            paragraphs: [
                "Transferencia sin efectivo mediante el sistema de pago Interkassa",
                "5.1. El pago se realiza tras confirmar el pedido en el sitio mediante Interkassa.",
                "5.2. Si no se reciben fondos, la tienda se reserva el derecho de cancelar el pedido.",
            ],
        },
        {
            heading: "6. Condiciones de entrega",
            paragraphs: [
                "6.1. La entrega se realiza en la direccion indicada por el Comprador o por telefono, mediante mensajero de Sushiboss.",
                "6.2. Se adjuntan documentos segun las leyes de Ucrania (recibo).",
            ],
        },
        {
            heading: "7. Derechos y obligaciones de las partes",
            paragraphs: ["7.1. El Vendedor tiene derecho a:"],
            items: ["rescindir unilateralmente los servicios si el Comprador incumple las condiciones."],
        },
        {
            heading: "7.2. Obligaciones del comprador",
            paragraphs: ["El Comprador debe:"],
            items: ["pagar y recibir el pedido a tiempo segun este contrato."],
        },
        {
            heading: "7.3. Derechos del comprador",
            paragraphs: ["El Comprador tiene derecho a:"],
            items: [
                "realizar un pedido en la tienda en linea;",
                "celebrar un contrato electronico;",
                "exigir al Vendedor el cumplimiento de este contrato.",
            ],
        },
        {
            heading: "8. Responsabilidad de las partes",
            paragraphs: [
                "8.1. Las partes responden por el incumplimiento o cumplimiento defectuoso segun este contrato y la legislacion de Ucrania.",
                "8.2. El Vendedor no responde por:",
            ],
            items: [
                "cambios en el aspecto de la Mercancia por el fabricante;",
                "ligeras variaciones de color por distintos monitores;",
                "veracidad de la informacion facilitada por el Comprador;",
                "retrasos o interrupciones fuera de su control;",
                "actos ilicitos del Comprador mediante acceso a Internet;",
                "transmision de identificadores de red del Comprador a terceros.",
            ],
        },
        {
            heading: "8.3.–8.5. Otras disposiciones sobre responsabilidad",
            paragraphs: [
                "8.3. El Comprador responde por danos causados por sus actos al usar Internet.",
                "8.4. En caso de fuerza mayor, las partes quedan liberadas del cumplimiento.",
                "8.5. Las partes procuran resolver disputas exclusivamente mediante negociacion.",
            ],
        },
        {
            heading: "9. Otras condiciones",
            paragraphs: [
                "9.1. La tienda puede modificar unilateralmente este contrato tras publicacion previa en el sitio.",
                "9.2. La tienda esta destinada a la venta a distancia por Internet.",
                "9.3. El Comprador responde de la veracidad de los datos y consiente el tratamiento de datos personales.",
                "9.4. El pago implica aceptacion plena de las condiciones del contrato.",
                "9.5. La fecha efectiva del acuerdo electronico es la fecha de aceptacion de las condiciones.",
                "9.6. El uso de la tienda para consultar y pedir es gratuito.",
                "9.7. La informacion del Comprador es confidencial y se usa solo para procesar y entregar el pedido.",
            ],
        },
        {
            heading: "10. Vigencia del contrato",
            paragraphs: [
                "10.1. El contrato electronico se considera celebrado al aceptar la oferta.",
                "10.2. Antes del vencimiento puede rescindirse de mutuo acuerdo hasta la entrega efectiva con reembolso.",
                "10.3. Cualquier parte puede rescindir unilateralmente si la otra incumple las condiciones.",
            ],
        },
    ],
}

const ptBr: PublicOfferCopy = {
    badge: "Contrato",
    title: "Contrato de oferta publica",
    subtitle: "Contrato de oferta publica da cafeteria-loja Sushiboss",
    sections: [
        {
            heading: "1. Disposicoes gerais",
            paragraphs: [
                `1.1. Esta oferta e a proposta oficial da loja online (cafeteria-loja) «Sushiboss», doravante «Vendedor», para celebrar contrato de compra e venda a distancia pela loja online, doravante «Contrato», e publica a Oferta Publica no site oficial do Vendedor «${SITE_URL}» (doravante «Site»).`,
                "1.2. A aceitacao plena e incondicional da oferta pelo comprador (aceite) para celebrar contrato eletronico de compra considera-se ocorrida no pagamento do pedido pelo Comprador nas condicoes, prazos e precos indicados no site do Vendedor.",
            ],
        },
        {
            heading: "2. Termos e definicoes",
            paragraphs: ["2.1. Nesta oferta, salvo contexto em contrario, os termos abaixo significam:"],
            items: [
                "«Mercadoria» – refeicoes, bebidas, complementos e descartaveis, produtos para preparar sushi e outros pratos da culinaria japonesa;",
                "«Loja online» – meio de ofertar ou fornecer bens, trabalhos ou servicos por acordo eletronico;",
                "«Vendedor» – empresa que vende mercadorias indicadas no site;",
                "«Comprador» – pessoa fisica que celebrou contrato com o Vendedor nas condicoes abaixo;",
                "«Pedido» – selecao de itens da oferta indicada pelo Comprador ao fazer pedido e pagamento.",
            ],
        },
        {
            heading: "3. Objeto do contrato",
            paragraphs: [
                "3.1. O Vendedor compromete-se a transferir a propriedade da Mercadoria ao Comprador, e o Comprador compromete-se a pagar e receber nos termos deste Contrato.",
                "Este contrato rege a compra e venda na loja online, incluindo:",
            ],
            items: [
                "escolha voluntaria de mercadorias pelo Comprador;",
                "realizacao independente do pedido pelo Comprador;",
                "pagamento do pedido na loja online;",
                "processamento e entrega do pedido ao Comprador conforme este contrato.",
            ],
        },
        {
            heading: "4. Procedimento de pedido",
            paragraphs: [
                "4.1. O Comprador pode pedir qualquer mercadoria disponivel no site.",
                "4.2. Cada item pode ser pedido em qualquer quantidade.",
                "4.3. Se indisponivel, o operador ou administrador deve informar o Comprador (telefone ou e-mail).",
                "4.4. Se indisponivel, o Comprador pode escolher substituto, recusar o item ou cancelar o pedido.",
            ],
        },
        {
            heading: "5. Procedimento de pagamento",
            paragraphs: [
                "Transferencia sem dinheiro via sistema de pagamento Interkassa",
                "5.1. O pagamento e feito apos confirmar o pedido no site via Interkassa.",
                "5.2. Se os fundos nao chegarem, a loja reserva-se o direito de cancelar o pedido.",
            ],
        },
        {
            heading: "6. Condicoes de entrega",
            paragraphs: [
                "6.1. A entrega e feita no endereco indicado pelo Comprador ou por telefone, por entregador Sushiboss.",
                "6.2. Documentos conforme as leis da Ucrania (recibo) sao anexados ao pedido.",
            ],
        },
        {
            heading: "7. Direitos e obrigacoes das partes",
            paragraphs: ["7.1. O Vendedor tem direito de:"],
            items: ["encerrar unilateralmente os servicos se o Comprador violar as condicoes."],
        },
        {
            heading: "7.2. Obrigacoes do comprador",
            paragraphs: ["O Comprador deve:"],
            items: ["pagar e receber o pedido em tempo conforme este contrato."],
        },
        {
            heading: "7.3. Direitos do comprador",
            paragraphs: ["O Comprador tem direito de:"],
            items: [
                "fazer pedido na loja online;",
                "celebrar contrato eletronico;",
                "exigir do Vendedor o cumprimento deste contrato.",
            ],
        },
        {
            heading: "8. Responsabilidade das partes",
            paragraphs: [
                "8.1. As partes respondem pelo inadimplemento ou cumprimento defeituoso conforme este contrato e a legislacao da Ucrania.",
                "8.2. O Vendedor nao responde por:",
            ],
            items: [
                "aspecto alterado da Mercadoria pelo fabricante;",
                "pequenas variacoes de cor por monitores diferentes;",
                "veracidade das informacoes fornecidas pelo Comprador;",
                "atrasos ou interrupcoes fora de seu controle;",
                "atos ilicitos do Comprador via acesso a Internet;",
                "transmissao de identificadores de rede do Comprador a terceiros.",
            ],
        },
        {
            heading: "8.3.–8.5. Outras disposicoes sobre responsabilidade",
            paragraphs: [
                "8.3. O Comprador responde por danos causados por seus atos ao usar Internet.",
                "8.4. Em caso de forca maior, as partes ficam liberadas do cumprimento.",
                "8.5. As partes buscam resolver disputas exclusivamente por negociacao.",
            ],
        },
        {
            heading: "9. Outras condicoes",
            paragraphs: [
                "9.1. A loja pode alterar unilateralmente este contrato apos publicacao previa no site.",
                "9.2. A loja destina-se a venda a distancia pela Internet.",
                "9.3. O Comprador responde pela veracidade dos dados e consente o tratamento de dados pessoais.",
                "9.4. O pagamento significa aceitacao plena das condicoes do contrato.",
                "9.5. A data efetiva do acordo eletronico e a data de aceitacao das condicoes.",
                "9.6. O uso da loja para ver produtos e pedir e gratuito.",
                "9.7. As informacoes do Comprador sao confidenciais e usadas apenas para processar e entregar o pedido.",
            ],
        },
        {
            heading: "10. Vigencia do contrato",
            paragraphs: [
                "10.1. O contrato eletronico considera-se celebrado na aceitacao da oferta.",
                "10.2. Antes do vencimento pode ser rescindido de comum acordo ate a entrega efetiva com reembolso.",
                "10.3. Qualquer parte pode rescindir unilateralmente se a outra nao cumprir as condicoes.",
            ],
        },
    ],
}

const pl: PublicOfferCopy = {
    badge: "Umowa",
    title: "Umowa oferty publicznej",
    subtitle: "Umowa oferty publicznej kawiarni-sklepu Sushiboss",
    sections: [
        {
            heading: "1. Postanowienia ogólne",
            paragraphs: [
                `1.1. Niniejsza oferta jest oficjalną propozycją sklepu internetowego (kawiarni-sklepu) „Sushiboss”, dalej „Sprzedający”, zawarcia umowy sprzedaży na odległość towarów przez sklep internetowy, dalej „Umowa”, i publikuje Ofertę publiczną na oficjalnej stronie Sprzedającego „${SITE_URL}” (dalej „Strona”).`,
                "1.2. Momentem pełnej i bezwarunkowej akceptacji oferty Sprzedającego przez kupującego (akceptacja) zawarcia elektronicznej umowy zakupu uważa się fakt opłacenia zamówienia przez Kupującego na warunkach niniejszej umowy, w terminach i po cenach podanych na stronie Sprzedającego.",
            ],
        },
        {
            heading: "2. Pojęcia i definicje",
            paragraphs: ["2.1. W niniejszej ofercie, o ile kontekst nie wymaga inaczej, poniższe pojęcia oznaczają:"],
            items: [
                "„Towar” — dania, napoje, dodatki i artykuły jednorazowe, produkty do przygotowania sushi i innych dań kuchni japońskiej;",
                "„Sklep internetowy” — środek do oferowania lub dostarczania towarów, prac lub usług poprzez umowę elektroniczną;",
                "„Sprzedający” — firma sprzedająca towary wymienione na stronie;",
                "„Kupujący” — osoba fizyczna, która zawarła ze Sprzedającym umowę na poniższych warunkach;",
                "„Zamówienie” — wybór poszczególnych pozycji z oferty towarów wskazany przez Kupującego przy składaniu i opłacaniu zamówienia.",
            ],
        },
        {
            heading: "3. Przedmiot umowy",
            paragraphs: [
                "3.1. Sprzedający zobowiązuje się przenieść własność Towaru na Kupującego, a Kupujący zobowiązuje się zapłacić i odebrać Towar na warunkach niniejszej Umowy.",
                "Niniejsza umowa reguluje kupno i sprzedaż towarów w sklepie internetowym, w tym:",
            ],
            items: [
                "dobrowolny wybór towaru przez Kupującego w sklepie internetowym;",
                "samodzielne złożenie zamówienia przez Kupującego w sklepie internetowym;",
                "płatność za zamówienie dokonana w sklepie internetowym;",
                "przetwarzanie i dostawa zamówienia do Kupującego na warunkach niniejszej umowy.",
            ],
        },
        {
            heading: "4. Procedura składania zamówienia",
            paragraphs: [
                "4.1. Kupujący ma prawo zamówić każdy towar dostępny na stronie sklepu internetowego.",
                "4.2. Każdą pozycję można zamówić w dowolnej ilości.",
                "4.3. W razie braku towaru operator lub administrator zobowiązany jest poinformować Kupującego (telefonicznie lub e-mailem).",
                "4.4. W razie braku towaru Kupujący ma prawo wybrać zamiennik, odmówić pozycji lub anulować zamówienie.",
            ],
        },
        {
            heading: "5. Procedura płatności za zamówienie",
            paragraphs: [
                "Przelew bezgotówkowy przez system płatności Interkassa",
                "5.1. Płatność następuje po złożeniu i potwierdzeniu zamówienia przez Kupującego na stronie przez system płatności Interkassa.",
                "5.2. Jeśli środki nie wpłyną, sklep internetowy zastrzega sobie prawo anulować zamówienie.",
            ],
        },
        {
            heading: "6. Warunki dostawy zamówienia",
            paragraphs: [
                "6.1. Dostawa zakupionego towaru następuje na adres wskazany przez Kupującego przy składaniu zamówienia lub telefonicznie, przez kuriera firmy Sushiboss.",
                "6.2. Do zamówienia dołącza się dokumenty zgodnie z przepisami prawa Ukrainy (paragon).",
            ],
        },
        {
            heading: "7. Prawa i obowiązki stron",
            paragraphs: ["7.1. Sprzedający ma prawo:"],
            items: ["jednostronnie zakończyć świadczenie usług na podstawie niniejszej umowy w razie naruszenia warunków przez Kupującego."],
        },
        {
            heading: "7.2. Obowiązki kupującego",
            paragraphs: ["Kupujący zobowiązany jest:"],
            items: ["terminowo zapłacić i odebrać zamówienie zgodnie z warunkami niniejszej umowy."],
        },
        {
            heading: "7.3. Prawa kupującego",
            paragraphs: ["Kupujący ma prawo:"],
            items: [
                "złożyć zamówienie w sklepie internetowym;",
                "zawrzeć umowę elektroniczną;",
                "żądać od Sprzedającego wykonania warunków niniejszej umowy.",
            ],
        },
        {
            heading: "8. Odpowiedzialność stron",
            paragraphs: [
                "8.1. Strony ponoszą odpowiedzialność za niewykonanie lub nienależyte wykonanie warunków niniejszej umowy zgodnie z umową i obowiązującym prawem Ukrainy.",
                "8.2. Sprzedający nie ponosi odpowiedzialności za:",
            ],
            items: [
                "zmieniony przez producenta wygląd Towaru;",
                "drobne odchylenia koloru towaru wynikające z różnego wyświetlania na monitorach;",
                "prawdziwość informacji podanych przez Kupującego przy składaniu zamówienia;",
                "opóźnienia lub przerwy w świadczeniu usług pozostające poza jego kontrolą;",
                "przeciwprawne działania Kupującego z użyciem dostępu do internetu;",
                "przekazanie identyfikatorów sieciowych Kupującego osobom trzecim.",
            ],
        },
        {
            heading: "8.3.–8.5. Inne postanowienia o odpowiedzialności",
            paragraphs: [
                "8.3. Kupujący odpowiada za szkody wyrządzone jego działaniami przy korzystaniu z dostępu do internetu.",
                "8.4. W przypadku siły wyższej strony są zwolnione z wykonania warunków niniejszej umowy.",
                "8.5. Strony starają się rozwiązywać spory wyłącznie na drodze negocjacji.",
            ],
        },
        {
            heading: "9. Inne warunki",
            paragraphs: [
                "9.1. Sklep internetowy zastrzega sobie prawo jednostronnie zmieniać niniejszą umowę po uprzednim opublikowaniu na stronie.",
                "9.2. Sklep internetowy jest przeznaczony do organizacji sprzedaży na odległość towarów przez internet.",
                "9.3. Kupujący odpowiada za prawdziwość danych podanych przy zamówieniu i wyraża zgodę na przetwarzanie danych osobowych.",
                "9.4. Płatność za towar zamówiony przez Kupującego oznacza pełną zgodę Kupującego na warunki umowy.",
                "9.5. Faktyczna data elektronicznej umowy między stronami jest datą przyjęcia warunków.",
                "9.6. Korzystanie ze sklepu internetowego do przeglądania towarów i składania zamówień jest bezpłatne.",
                "9.7. Informacje podane przez Kupującego są poufne i używane wyłącznie do przetwarzania i dostawy zamówienia.",
            ],
        },
        {
            heading: "10. Okres obowiązywania umowy",
            paragraphs: [
                "10.1. Umowę elektroniczną uważa się za zawartą z chwilą przyjęcia oferty.",
                "10.2. Przed upływem okresu obowiązywania niniejszej Umowy można ją wypowiedzieć za obopólną zgodą stron do faktycznej dostawy towaru, z zwrotem środków.",
                "10.3. Strony mają prawo jednostronnie wypowiedzieć niniejszą Umowę w razie niewykonania warunków przez jedną ze stron.",
            ],
        },
    ],
}

export const publicOfferByLocale: Record<Locale, PublicOfferCopy> = {
    en,
    cs,
    uk,
    ru,
    de,
    fr,
    es,
    "pt-BR": ptBr,
    pl,
}

