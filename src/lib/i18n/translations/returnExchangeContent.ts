import type { Locale } from "../types"

export type ReturnExchangeCopy = {
    badge: string
    title: string
    paragraphs: string[]
    requirementsTitle: string
    requirements: string[]
}

const cs: ReturnExchangeCopy = {
    badge: "Reklamace",
    title: "Zásady vrácení a výměny zboží",
    paragraphs: [
        "V souladu se zákonem na ochranu spotřebitele a platnými právními předpisy České republiky nelze potraviny odpovídající kvality vrátit ani vyměnit.",
        "Vrácení peněz nebo reklamace jsou možné pouze v případě nekvalitního nebo vadného produktu.",
    ],
    requirementsTitle: "Pro vyřízení reklamace je nutné:",
    requirements: [
        "kontaktovat nás v den vytvoření objednávky;",
        "uchovat alespoň 80 % objednávky;",
        "předložit účtenku nebo potvrzení objednávky.",
    ],
}

const uk: ReturnExchangeCopy = {
    badge: "Рекламація",
    title: "Правила повернення та обміну товарів",
    paragraphs: [
        "Відповідно до закону про захист прав споживачів та чинного законодавства Чеської Республіки продукти харчування належної якості не підлягають поверненню чи обміну.",
        "Повернення коштів або рекламація можливі лише у разі неякісного або бракованого продукту.",
    ],
    requirementsTitle: "Для оформлення рекламації необхідно:",
    requirements: [
        "зв’язатися з нами в день оформлення замовлення;",
        "зберегти щонайменше 80 % замовлення;",
        "надати чек або підтвердження замовлення.",
    ],
}
const ru: ReturnExchangeCopy = {
    badge: "Рекламация",
    title: "Правила возврата и обмена товаров",
    paragraphs: [
        "Согласно закону о защите прав потребителей и действующему законодательству Чешской Республики продукты питания надлежащего качества не подлежат возврату или обмену.",
        "Возврат средств или рекламация возможны только в случае некачественного или бракованного продукта.",
    ],
    requirementsTitle: "Для оформления рекламации необходимо:",
    requirements: [
        "связаться с нами в день оформления заказа;",
        "сохранить не менее 80 % заказа;",
        "предоставить чек или подтверждение заказа.",
    ],
}

const en: ReturnExchangeCopy = {
    badge: "Returns",
    title: "Return and exchange policy",
    paragraphs: [
        "Under consumer protection law and applicable legislation of the Czech Republic, food products of satisfactory quality cannot be returned or exchanged.",
        "Refunds or claims are possible only for products that are of poor quality or defective.",
    ],
    requirementsTitle: "To process a claim, you must:",
    requirements: [
        "contact us on the day the order was placed;",
        "keep at least 80% of the order;",
        "provide a receipt or order confirmation.",
    ],
}

const de: ReturnExchangeCopy = {
    badge: "Reklamation",
    title: "Rückgabe- und Umtauschrichtlinien",
    paragraphs: [
        "Gemäß Verbraucherschutzgesetz und geltendem Recht der Tschechischen Republik können Lebensmittel in ordnungsgemäßer Qualität weder zurückgegeben noch umgetauscht werden.",
        "Rückerstattungen oder Reklamationen sind nur bei mangelhafter oder fehlerhafter Ware möglich.",
    ],
    requirementsTitle: "Zur Bearbeitung einer Reklamation ist erforderlich:",
    requirements: [
        "Kontaktaufnahme am Tag der Bestellung;",
        "Aufbewahrung von mindestens 80 % der Bestellung;",
        "Vorlage des Belegs oder der Bestellbestätigung.",
    ],
}

const fr: ReturnExchangeCopy = {
    badge: "Retours",
    title: "Politique de retour et d'échange",
    paragraphs: [
        "Conformément à la loi sur la protection des consommateurs et à la législation en vigueur de la République tchèque, les denrées alimentaires de qualité conforme ne peuvent être retournées ni échangées.",
        "Le remboursement ou la réclamation n'est possible qu'en cas de produit de mauvaise qualité ou défectueux.",
    ],
    requirementsTitle: "Pour traiter une réclamation, il faut :",
    requirements: [
        "nous contacter le jour de la commande ;",
        "conserver au moins 80 % de la commande ;",
        "présenter le reçu ou la confirmation de commande.",
    ],
}

const es: ReturnExchangeCopy = {
    badge: "Devoluciones",
    title: "Política de devolución y cambio",
    paragraphs: [
        "De acuerdo con la ley de protección al consumidor y la legislación vigente de la República Checa, los alimentos de calidad conforme no pueden devolverse ni cambiarse.",
        "El reembolso o la reclamación solo son posibles en caso de producto de mala calidad o defectuoso.",
    ],
    requirementsTitle: "Para tramitar una reclamación es necesario:",
    requirements: [
        "contactarnos el día en que se realizó el pedido;",
        "conservar al menos el 80 % del pedido;",
        "presentar el recibo o la confirmación del pedido.",
    ],
}

const ptBr: ReturnExchangeCopy = {
    badge: "Devoluções",
    title: "Política de devolução e troca",
    paragraphs: [
        "De acordo com a lei de proteção ao consumidor e a legislação vigente da República Tcheca, alimentos em conformidade não podem ser devolvidos nem trocados.",
        "Reembolso ou reclamação só é possível em caso de produto de má qualidade ou defeituoso.",
    ],
    requirementsTitle: "Para processar uma reclamação, é necessário:",
    requirements: [
        "entrar em contato conosco no dia da criação do pedido;",
        "manter pelo menos 80% do pedido;",
        "apresentar o recibo ou a confirmação do pedido.",
    ],
}

const pl: ReturnExchangeCopy = {
    badge: "Reklamacje",
    title: "Polityka zwrotów i wymian",
    paragraphs: [
        "Zgodnie z ustawą o ochronie konsumenta i obowiązującym prawem Republiki Czeskiej żywność odpowiedniej jakości nie podlega zwrotowi ani wymianie.",
        "Zwrot środków lub reklamacja są możliwe wyłącznie w przypadku produktu niskiej jakości lub wadliwego.",
    ],
    requirementsTitle: "Aby rozpatrzyć reklamację, należy:",
    requirements: [
        "skontaktować się z nami w dniu złożenia zamówienia;",
        "zachować co najmniej 80 % zamówienia;",
        "przedstawić paragon lub potwierdzenie zamówienia.",
    ],
}

export const returnExchangeByLocale: Record<Locale, ReturnExchangeCopy> = {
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

export function getReturnExchangeCopy(locale: Locale): ReturnExchangeCopy {
    return returnExchangeByLocale[locale] ?? en
}
