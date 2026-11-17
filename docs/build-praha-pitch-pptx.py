#!/usr/bin/env python3
"""SushiBoss Praha pitch — quiet luxury layout, direct copy."""

from lxml import etree
from PIL import Image, ImageDraw
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Inches, Pt
from pathlib import Path

PAPER = RGBColor(0xF3, 0xEF, 0xE6)
IVORY = RGBColor(0xFA, 0xF7, 0xF0)
INK = RGBColor(0x1C, 0x18, 0x14)
MUTE = RGBColor(0x6A, 0x63, 0x5A)
SOFT = RGBColor(0x8A, 0x83, 0x78)
GOLD = RGBColor(0xB7, 0x97, 0x5A)
BURG = RGBColor(0x6E, 0x2C, 0x28)
DARK = RGBColor(0x14, 0x11, 0x0F)
LINE = RGBColor(0xD8, 0xD2, 0xC4)
SAGE = RGBColor(0x3D, 0x7A, 0x52)
HAIR = RGBColor(0xE4, 0xDE, 0xD0)

HEAD = "Georgia"
BODY = "Avenir Next"

W = Inches(13.333)
H = Inches(7.5)
AOV = 700
SLIDES = 9


def full(n):
    return n * AOV * 30


def fee(n):
    return int(n * AOV * 0.3 * 30)


def kz(n):
    return f"{int(round(n)):,}".replace(",", " ") + " Kč"


def typeface(run, name):
    run.font.name = name
    rPr = run._r.get_or_add_rPr()
    for tag in ("a:latin", "a:ea", "a:cs"):
        el = rPr.find(qn(tag))
        if el is None:
            el = etree.SubElement(rPr, qn(tag))
        el.set("typeface", name)


def run(p, text, size, color, bold=False, face=BODY):
    r = p.add_run()
    r.text = text
    r.font.size = Pt(size)
    r.font.color.rgb = color
    r.font.bold = bold
    typeface(r, face)
    return r


def fill(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()


def rect(slide, l, t, w, h, color):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, l, t, w, h)
    fill(s, color)
    return s


def line(slide, l, t, w, color=GOLD, thick=Inches(0.012)):
    return rect(slide, l, t, w, thick, color)


def tb(slide, l, t, w, h, text, size=18, color=INK, bold=False, align=PP_ALIGN.LEFT, face=BODY):
    sh = slide.shapes.add_textbox(l, t, w, h)
    tf = sh.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    run(p, text, size, color, bold, face)
    return sh


def multiline(slide, l, t, w, h, lines, size, color, bold=False, face=HEAD, gap=1.15, align=PP_ALIGN.LEFT):
    sh = slide.shapes.add_textbox(l, t, w, h)
    tf = sh.text_frame
    tf.word_wrap = True
    for i, text in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(4)
        run(p, text, size, color, bold, face)
    return sh


def footer(slide, n, dark=False):
    ink = RGBColor(0xC8, 0xBE, 0xAE) if dark else SOFT
    rule = RGBColor(0x3A, 0x34, 0x2E) if dark else HAIR
    line(slide, Inches(0.7), Inches(7.12), Inches(11.93), rule, Inches(0.008))
    tb(slide, Inches(0.7), Inches(7.16), Inches(6), Inches(0.26),
       "SUSHIBOSS  ·  PRAHA", 9, ink, False, PP_ALIGN.LEFT, BODY)
    tb(slide, Inches(9.4), Inches(7.16), Inches(3.2), Inches(0.26),
       f"{n:02d}  /  {SLIDES:02d}", 9, ink, False, PP_ALIGN.RIGHT, BODY)


def cream(slide, n):
    rect(slide, 0, 0, W, H, PAPER)
    rect(slide, 0, 0, Inches(0.08), H, GOLD)
    footer(slide, n, dark=False)
    return slide


def dark(slide, n):
    rect(slide, 0, 0, W, H, DARK)
    rect(slide, 0, 0, Inches(0.08), H, GOLD)
    footer(slide, n, dark=True)
    return slide


def eyebrow(slide, text, y=Inches(0.38), color=GOLD):
    tb(slide, Inches(0.78), y, Inches(11.5), Inches(0.28), text, 11, color, False, face=BODY)


def card(slide, l, t, w, h, bgc=IVORY):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, l, t, w, h)
    fill(s, bgc)
    s.line.color.rgb = LINE
    s.line.width = Pt(0.75)
    return s


def write_icons():
    folder = Path(__file__).parent / "pitch-icons"
    folder.mkdir(exist_ok=True)
    size, w = 256, 28
    sage, burg = (61, 122, 82, 255), (110, 44, 40, 255)

    def cap(draw, pt, color):
        r = w // 2
        draw.ellipse([pt[0] - r, pt[1] - r, pt[0] + r, pt[1] + r], fill=color)

    chk = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(chk)
    a, b, c = (52, 128), (104, 186), (208, 62)
    d.line([a, b], fill=sage, width=w)
    d.line([b, c], fill=sage, width=w)
    for pt in (a, b, c):
        cap(d, pt, sage)
    chk_path = folder / "check.png"
    chk.save(chk_path)

    crs = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(crs)
    p1, p2, p3, p4 = (62, 62), (194, 194), (194, 62), (62, 194)
    d.line([p1, p2], fill=burg, width=w)
    d.line([p3, p4], fill=burg, width=w)
    for pt in (p1, p2, p3, p4):
        cap(d, pt, burg)
    crs_path = folder / "cross.png"
    crs.save(crs_path)
    return chk_path, crs_path


CHECK_PNG = CROSS_PNG = None


def put_mark(slide, ok, left, top, size=Inches(0.28)):
    path = CHECK_PNG if ok else CROSS_PNG
    slide.shapes.add_picture(str(path), left, top, size, size)


def draw_compare(slide, features, left, top, width, row_h, name_w):
    icon = Inches(0.26)
    old_x = left + name_w + Inches(0.28)
    new_x = left + name_w + Inches(1.55)
    tb(slide, old_x - Inches(0.28), top - Inches(0.32), Inches(0.9), Inches(0.26),
       "Зараз", 10, SOFT, False, PP_ALIGN.CENTER, BODY)
    tb(slide, new_x - Inches(0.28), top - Inches(0.32), Inches(0.9), Inches(0.26),
       "Новий", 10, SOFT, False, PP_ALIGN.CENTER, BODY)
    for i, (name, a, b) in enumerate(features):
        y = top + i * row_h
        row = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, y, width, row_h - Inches(0.05))
        fill(row, IVORY if i % 2 == 0 else PAPER)
        row.line.color.rgb = HAIR
        row.line.width = Pt(0.5)
        tb(slide, left + Inches(0.18), y + Inches(0.07), name_w - Inches(0.12), row_h - Inches(0.12),
           name, 12 if row_h < Inches(0.46) else 13, INK)
        cy = y + (row_h - Inches(0.05) - icon) / 2
        if a is True or a is False:
            put_mark(slide, a is True, old_x, cy, icon)
        else:
            tb(slide, old_x - Inches(0.12), y + Inches(0.04), Inches(0.55), Inches(0.32),
               str(a), 14, MUTE, False, PP_ALIGN.CENTER, HEAD)
        if b is True or b is False:
            put_mark(slide, b is True, new_x, cy, icon)
        else:
            tb(slide, new_x - Inches(0.12), y + Inches(0.04), Inches(0.55), Inches(0.32),
               str(b), 14, BURG, True, PP_ALIGN.CENTER, HEAD)


def money_columns(slide, values, y_card=Inches(1.72), monthly=True):
    card(slide, Inches(0.78), y_card, Inches(11.78), Inches(4.95))
    max_v = max(values)
    base = y_card + Inches(4.22)
    plot_h = Inches(2.15)
    labels = ["1 замовлення / день", "2 замовлення / день", "3 замовлення / день"]
    for i, v in enumerate(values):
        x = Inches(1.55 + i * 3.75)
        hgt = max(int(plot_h * (v / max_v)), Inches(0.18))
        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, base - hgt, Inches(1.55), hgt)
        fill(bar, BURG)
        top_label = kz(v) + (" / міс" if monthly else "")
        tb(slide, x - Inches(0.7), base - hgt - Inches(0.92), Inches(2.95), Inches(0.42),
           top_label, 20, INK, False, PP_ALIGN.CENTER, HEAD)
        tb(slide, x - Inches(0.7), base - hgt - Inches(0.5), Inches(2.95), Inches(0.32),
           kz(v * 12) + " / рік", 12, GOLD, False, PP_ALIGN.CENTER, BODY)
        tb(slide, x - Inches(0.7), base + Inches(0.14), Inches(2.95), Inches(0.36),
           labels[i], 13, MUTE, False, PP_ALIGN.CENTER, BODY)
    rect(slide, Inches(1.15), base, Inches(10.95), Inches(0.01), INK)


def blank(prs):
    return prs.slides.add_slide(prs.slide_layouts[6])


def slide_01(prs):
    s = dark(blank(prs), 1)
    eyebrow(s, "01  —  СИТУАЦІЯ")
    line(s, Inches(0.78), Inches(1.55), Inches(1.35), GOLD, Inches(0.018))
    multiline(s, Inches(0.78), Inches(1.85), Inches(11.2), Inches(1.4),
              ["Сайт є.", "Користуватися ним незручно."], 36, IVORY, False, HEAD)
    tb(s, Inches(0.78), Inches(3.55), Inches(10.4), Inches(0.7),
       "Поточна версія виглядає застаріло, часто збоїть і не закриває базові задачі.",
       18, RGBColor(0xC8, 0xBE, 0xAE), False, face=BODY)
    tb(s, Inches(0.78), Inches(4.45), Inches(10.4), Inches(0.7),
       "Новий сайт зібраний і для гостей, і для зміни: каса, кухня, кур’єри.",
       16, RGBColor(0xE8, 0xE0, 0xD2), False, face=BODY)
    tb(s, Inches(0.78), Inches(6.35), Inches(8), Inches(0.3),
       "Holešovice", 13, GOLD, False, face=BODY)


def slide_02(prs):
    s = cream(blank(prs), 2)
    eyebrow(s, "02  —  ЩО ВЖЕ Є")
    tb(s, Inches(0.78), Inches(0.62), Inches(11.5), Inches(0.42),
       "Поточний сайт ще працює.", 26, INK, False, face=HEAD)
    tb(s, Inches(0.78), Inches(1.08), Inches(11.6), Inches(0.36),
       "Базові функції на місці, але нестабільні. Частини вже немає.",
       14, MUTE)
    draw_compare(
        s,
        [
            ("Каталог сетів, ролів, суші", True, True),
            ("Вибір між доставкою і самовивозом", True, True),
            ("Вибір адреси доставки", True, True),
            ("Планування замовлення", True, True),
            ("Оплата готівкою або терміналом", True, True),
            ("Інтеграція з iiko", True, True),
            ("Відгуки для кожної позиції каталогу", True, True),
            ("Різні мови інтерфейсу", "4", "9"),
            ("Створення особистого кабінету", True, True),
            ("Базовий перегляд інформації профілю", True, True),
            ("Додавання додатків до кожної позиції", True, True),
            ("Оплата карткою на сайті", False, True),
            ("Світла тема", False, True),
            ("Двофакторна автентифікація", False, True),
        ],
        Inches(0.78),
        Inches(1.62),
        Inches(11.78),
        Inches(0.375),
        Inches(7.55),
    )


def slide_03(prs):
    s = cream(blank(prs), 3)
    eyebrow(s, "03  —  ЧОГО НЕМАЄ")
    tb(s, Inches(0.78), Inches(0.62), Inches(11.5), Inches(0.4),
       "Цього в поточному сайті немає.", 26, INK, False, face=HEAD)
    tb(s, Inches(0.78), Inches(1.05), Inches(11.5), Inches(0.28),
       "Це не косметика. Це окремі робочі інструменти для зміни.", 14, MUTE)
    extra = [
        ("Сторінка для касира", False, True),
        ("Форма швидкого створення замовлення", False, True),
        ("Обов’язкові перевірки для персоналу", False, True),
        ("Налаштований воркфлоу", False, True),
        ("Захист від неоплат", False, True),
        ("Перевірка надійності клієнта", False, True),
        ("Зміна замовлення після створення", False, True),
        ("Повернення коштів за доставку", False, True),
        ("Сторінка аналітики", False, True),
        ("Сторінка для кур’єра", False, True),
        ("Сторінка адміна", False, True),
        ("Система промокодів", False, True),
        ("Розділення по ролях", False, True),
        ("Склад зміни", False, True),
        ("Швидке створення акаунту за телефоном", False, True),
        ("Відправка SMS клієнту", False, True),
        ("Підтвердження email і телефону", False, True),
        ("Двофакторна автентифікація (SMS, email, Authenticator)", False, True),
        ("Швидкий вхід через Google і Apple", False, True),
        ("Скарги зі скріншотами", False, True),
        ("Каталог адрес доставки клієнта", False, True),
        ("Відправка листів клієнту", False, True),
    ]
    draw_compare(s, extra[:11], Inches(0.55), Inches(1.58), Inches(6.0), Inches(0.47), Inches(3.55))
    draw_compare(s, extra[11:], Inches(6.78), Inches(1.58), Inches(6.0), Inches(0.47), Inches(3.55))


def slide_04(prs):
    s = cream(blank(prs), 4)
    eyebrow(s, "04  —  ВТРАЧЕНИЙ ЧЕК")
    tb(s, Inches(0.78), Inches(0.62), Inches(11.6), Inches(0.48),
       "Одне втрачене замовлення на день уже видно в касі.", 24, INK, False, face=HEAD)
    tb(s, Inches(0.78), Inches(1.14), Inches(11.6), Inches(0.42),
       "Середній чек 700 Kč. Якщо гість закриває сайт або дзвонить замість замовлення — 1, 2 або 3 чеки на день легко губляться.",
       14, MUTE)
    tb(s, Inches(0.78), Inches(1.58), Inches(11.5), Inches(0.24),
       "Повний чек, який не дійшов до кухні", 12, GOLD, False, face=BODY)
    money_columns(s, [full(1), full(2), full(3)], Inches(1.88), monthly=True)


def slide_05(prs):
    s = cream(blank(prs), 5)
    eyebrow(s, "05  —  КОМІСІЯ АГРЕГАТОРА")
    tb(s, Inches(0.78), Inches(0.62), Inches(11.6), Inches(0.48),
       "Foodora і подібні сервіси забирають близько 30% з чека.", 24, INK, False, face=HEAD)
    tb(s, Inches(0.78), Inches(1.14), Inches(11.6), Inches(0.36),
       "Комісія. Збір з гостя. Штраф, якщо він незадоволений.", 14, MUTE)
    tb(s, Inches(0.78), Inches(1.52), Inches(11.5), Inches(0.24),
       "30% від 700 Kč — маржа, яка йде не вам", 12, GOLD, False, face=BODY)
    money_columns(s, [fee(1), fee(2), fee(3)], Inches(1.88), monthly=True)


def slide_06(prs):
    s = cream(blank(prs), 6)
    eyebrow(s, "06  —  ЯК ПЕРЕВОДИТИ ГОСТЕЙ")
    tb(s, Inches(0.78), Inches(0.62), Inches(11.6), Inches(0.9),
       "Foodora лишається. Задача простіша:", 24, INK, False, face=HEAD)
    tb(s, Inches(0.78), Inches(1.12), Inches(11.6), Inches(0.4),
       "щоб наступне замовлення йшло вже з вашого сайту.", 20, INK, False, face=HEAD)
    blocks = [
        ("Візитка в пакеті", "Промокод на наступне замовлення — уже на вашому сайті."),
        ("Промо в соцмережах", "Раз на тиждень код у сторіз або пості. Підписник уже вас знає, потрібен зручний шлях замовити."),
        ("Розіграші", "Приз — промокод на сайт, а не знижка в агрегаторі."),
    ]
    for i, (title, body) in enumerate(blocks):
        l = Inches(0.78 + i * 4.1)
        card(s, l, Inches(1.85), Inches(3.85), Inches(4.7))
        line(s, l, Inches(1.85), Inches(3.85), GOLD, Inches(0.018))
        tb(s, l + Inches(0.32), Inches(2.2), Inches(0.6), Inches(0.32),
           f"0{i + 1}", 12, GOLD, False, face=HEAD)
        tb(s, l + Inches(0.32), Inches(2.7), Inches(3.2), Inches(1.0), title, 20, INK, False, face=HEAD)
        tb(s, l + Inches(0.32), Inches(3.85), Inches(3.2), Inches(2.2), body, 15, MUTE)


def slide_07(prs):
    s = cream(blank(prs), 7)
    eyebrow(s, "07  —  ЦІНА Й ВАРТІСТЬ")
    tb(s, Inches(0.78), Inches(0.62), Inches(11.6), Inches(0.42),
       "Два замовлення на день — без сайту і з ним.", 26, INK, False, face=HEAD)
    lost = [
        (kz(full(2)), "не дійшло через сайт / місяць"),
        (kz(fee(2)), "комісія агрегатора / місяць"),
        (kz((full(2) + fee(2)) * 12), "разом / рік"),
    ]
    for i, (n, lab) in enumerate(lost):
        l = Inches(0.78 + i * 4.1)
        card(s, l, Inches(1.22), Inches(3.85), Inches(2.05))
        tb(s, l + Inches(0.28), Inches(1.38), Inches(3.3), Inches(0.32), lab, 12, MUTE)
        tb(s, l + Inches(0.28), Inches(1.78), Inches(3.3), Inches(1.1), n, 26, BURG, False, face=HEAD)
    price = [
        ("25 000 Kč", "запуск однієї філії\nі навчання команди"),
        ("10 000 Kč", "супровід на місяць"),
        ("5%", "з замовлення, яке\nпройшло цей сайт"),
    ]
    for i, (n, lab) in enumerate(price):
        l = Inches(0.78 + i * 4.1)
        card(s, l, Inches(3.5), Inches(3.85), Inches(3.1))
        line(s, l, Inches(3.5), Inches(0.08), GOLD, Inches(3.1))
        tb(s, l + Inches(0.38), Inches(3.75), Inches(3.2), Inches(0.7), n, 26, INK, False, face=HEAD)
        tb(s, l + Inches(0.38), Inches(4.55), Inches(3.2), Inches(1.5), lab, 15, MUTE)


def slide_08(prs):
    s = cream(blank(prs), 8)
    eyebrow(s, "08  —  ЗАПУСК")
    tb(s, Inches(0.78), Inches(0.62), Inches(11.6), Inches(0.42),
       "Сім днів до робочої версії.", 26, INK, False, face=HEAD)
    tb(s, Inches(0.78), Inches(1.08), Inches(11.6), Inches(0.32),
       "Код для iiko готовий. Потрібні бойові API-ключі і кілька днів перевірок — не нова розробка.",
       14, MUTE)
    week = [
        ("01", "Підключення iiko на бойових ключах"),
        ("02", "Перевірка замовлення від сайту до кухні"),
        ("03", "Деплой"),
        ("04", "Акаунти для персоналу, фініш деплою"),
        ("05", "Перевірка релізної версії"),
        ("06", "Навчання зміни і дрібні правки"),
        ("07", "Анонс у соцмережах і перехід на новий сайт"),
    ]
    rect(s, Inches(1.12), Inches(1.58), Inches(0.012), Inches(5.15), GOLD)
    for i, (num, desc) in enumerate(week):
        y = Inches(1.52 + i * 0.74)
        oval = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(1.02), y + Inches(0.16), Inches(0.22), Inches(0.22))
        fill(oval, GOLD if i == 0 else INK)
        tb(s, Inches(1.5), y + Inches(0.12), Inches(0.7), Inches(0.36), num, 14, GOLD, False, face=HEAD)
        tb(s, Inches(2.3), y + Inches(0.12), Inches(10), Inches(0.4), desc, 16, INK)


def slide_09(prs):
    s = dark(blank(prs), 9)
    eyebrow(s, "09  —  ДАЛІ")
    line(s, Inches(0.78), Inches(1.7), Inches(1.35), GOLD, Inches(0.018))
    multiline(s, Inches(0.78), Inches(2.0), Inches(11.2), Inches(1.5),
              ["Сім днів —", "і сайт можна ставити в роботу."], 32, IVORY, False, HEAD)
    tb(s, Inches(0.78), Inches(3.85), Inches(10.2), Inches(0.7),
       "Агрегатори лишаються. Частина замовлень може йти напряму — без їхньої комісії.",
       16, RGBColor(0xC8, 0xBE, 0xAE))
    tb(s, Inches(0.78), Inches(5.0), Inches(10), Inches(0.4),
       "Можемо почати з наступного тижня.", 18, GOLD, False, face=HEAD)


def build():
    global CHECK_PNG, CROSS_PNG
    CHECK_PNG, CROSS_PNG = write_icons()
    prs = Presentation()
    prs.slide_width = W
    prs.slide_height = H
    slide_01(prs)
    slide_02(prs)
    slide_03(prs)
    slide_04(prs)
    slide_05(prs)
    slide_06(prs)
    slide_07(prs)
    slide_08(prs)
    slide_09(prs)
    out = Path(__file__).with_name("SushiBoss-Praha-pitch.pptx")
    prs.save(out)
    print(out)


if __name__ == "__main__":
    build()
