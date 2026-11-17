import type { FaqTranslations } from "../types"

export const faqEn: FaqTranslations = {
    badgeTitle: "Answers to questions — FAQs",
    backToHome: "Back to home",
    title: "Privacy & orders FAQ",
    subtitle: "How we handle your account, delivery details, and payments for SushiBoss orders.",
    items: [
        {
            question: "What data do you store for my account?",
            answer: "We store your login, email, name, phone (if provided), delivery addresses, and order history so you can sign in and receive your sushi. We do not use your data for unrelated products or sell it to third parties for marketing.",
        },
        {
            question: "How are payments processed?",
            answer: "Card payments are handled by Stripe on a secure checkout page. We receive payment status and order metadata, not your full card number. Cash on delivery is recorded in the order for the courier.",
        },
        {
            question: "Who can see my delivery address?",
            answer: "Your address is shown to venue staff preparing the order and to the assigned courier for delivery. It is not published publicly.",
        },
        {
            question: "Can I delete my account and orders?",
            answer: "You can request account deletion according to our privacy policy. Contact us via the channels listed on the website or in your account settings.",
        },
    ],
}

export const faqUk: FaqTranslations = {
    badgeTitle: "Відповіді на запитання — FAQs",
    backToHome: "На головну",
    title: "Конфіденційність та замовлення",
    subtitle: "Як ми зберігаємо дані акаунта, адресу доставки та оплату в SushiBoss.",
    items: [
        {
            question: "Які дані ви зберігаєте для мого акаунта?",
            answer: "Логін, email, ім’я, телефон (за наявності), адреси доставки та історію замовлень — щоб ви могли входити та отримувати суші. Ми не продаємо ці дані третім сторонам для реклами.",
        },
        {
            question: "Як проходить оплата?",
            answer: "Карткою — через захищену сторінку Stripe. Ми отримуємо статус оплати та дані замовлення, а не повний номер картки. Готівка при доставці фіксується в замовленні для кур’єра.",
        },
        {
            question: "Хто бачить мою адресу доставки?",
            answer: "Адресу бачать співробітники закладу, що готують замовлення, та призначений кур’єр. Вона не публікується відкрито.",
        },
        {
            question: "Чи можу я видалити акаунт?",
            answer: "Так, згідно з політикою конфіденційності. Зверніться через контакти на сайті або в налаштуваннях акаунта.",
        },
    ],
}

export const faqRu: FaqTranslations = {
    badgeTitle: "Ответы на вопросы — FAQ",
    backToHome: "На главную",
    title: "Конфиденциальность и заказы",
    subtitle: "Как мы храним данные аккаунта, адрес доставки и оплату в SushiBoss.",
    items: [
        {
            question: "Какие данные вы храните для моего аккаунта?",
            answer: "Логин, email, имя, телефон (при наличии), адреса доставки и историю заказов — чтобы вы могли входить и получать суши. Мы не продаём эти данные третьим сторонам для рекламы.",
        },
        {
            question: "Как проходит оплата?",
            answer: "Картой — через защищённую страницу Stripe. Мы получаем статус оплаты и данные заказа, а не полный номер карты. Наличные при доставке фиксируются в заказе для курьера.",
        },
        {
            question: "Кто видит мой адрес доставки?",
            answer: "Адрес видят сотрудники заведения, которые готовят заказ, и назначенный курьер. Он не публикуется открыто.",
        },
        {
            question: "Могу ли я удалить аккаунт?",
            answer: "Да, согласно политике конфиденциальности. Обратитесь через контакты на сайте или в настройках аккаунта.",
        },
    ],
}

export const faqPl: FaqTranslations = {
    badgeTitle: "Odpowiedzi na pytania — FAQ",
    backToHome: "Na stronę główną",
    title: "Prywatność i zamówienia — FAQ",
    subtitle: "Jak obsługujemy konto, adres dostawy i płatności w SushiBoss.",
    items: [
        {
            question: "Jakie dane przechowujecie dla mojego konta?",
            answer: "Login, e-mail, imię, telefon (jeśli podano), adresy dostawy i historię zamówień — abyś mógł się logować i odbierać sushi. Nie wykorzystujemy tych danych do niepowiązanych produktów ani nie sprzedajemy ich stronom trzecim w celach marketingowych.",
        },
        {
            question: "Jak przebiega płatność?",
            answer: "Kartą — przez bezpieczną stronę Stripe. Otrzymujemy status płatności i metadane zamówienia, a nie pełny numer karty. Płatność gotówką przy dostawie jest zapisana w zamówieniu dla kuriera.",
        },
        {
            question: "Kto widzi mój adres dostawy?",
            answer: "Adres widzi personel lokalu przygotowujący zamówienie oraz przypisany kurier. Nie jest publikowany publicznie.",
        },
        {
            question: "Czy mogę usunąć konto i zamówienia?",
            answer: "Możesz zlecić usunięcie konta zgodnie z naszą polityką prywatności. Skontaktuj się przez kanały podane na stronie lub w ustawieniach konta.",
        },
    ],
}

export const faqByLocale: Record<string, FaqTranslations> = {
    en: faqEn,
    uk: faqUk,
    ru: faqRu,
    de: faqEn,
    fr: faqEn,
    es: faqEn,
    "pt-BR": faqEn,
    cs: faqEn,
    pl: faqPl,
}
