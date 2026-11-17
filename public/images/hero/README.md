# Hero carousel banners

Shop homepage / category hero carousel (`HeroCarousel`).

## Layout

```
hero/
├── cz/     — Prague branches, Czech copy (Kč)
├── en/     — Prague branches, English copy (Kč)
├── uk/     — Prague branches, Ukrainian copy (Kč)
├── ru/     — Prague branches, Russian copy (Kč)
├── pl/     — Prague branches, Polish copy (Kč)
├── de/     — Prague branches, German copy (Kč)
├── fr/     — Prague branches, French copy (Kč)
├── es/     — Prague branches, Spanish copy (Kč)
├── pt/     — Prague branches, Portuguese copy (Kč)
└── ua/     — Ukrainian cities (UA promos, грн)
```

Slides are registered in `src/lib/sushiboss/media.ts`. Prague banners follow the UI language.

## Naming

`hero_{region}_{topic}.png` — e.g. `hero_cz_birthday.png`, `hero_ua_pickup.png`

Recommended size: **~2145×733** (wide banner, ~3:1). Older 1024px assets still work.

## Prague carousel (`cz/` / `en/` / `uk/` / `ru/` / `pl/` / `de/` / `fr/` / `es/` / `pt/`) — same five offers, language in the filename prefix

| File | Alt (carousel) |
|------|----------------|
| `hero_cz_august_set.png` | Srpnový set za 699 Kč + rolka Philadelphia jako dárek |
| `hero_cz_free_roll.png` | Objednejte si od 899 Kč a získejte rolku zdarma |
| `hero_cz_birthday.png` | Všem oslavencům darujeme slevu 10 % |
| `hero_cz_lazy_roll.png` | 50 % sleva na druhou rolku Lazy Roll — 2 rolky celkem za 269 Kč |
| `hero_cz_burger.png` | Sushi burger od 250 Kč |

## Ukrainian carousel (`ua/`)

| File | Alt (carousel) |
|------|----------------|
| `hero_ua_careers.png` | Приєднуйся до команди SushiBoss |
| `hero_ua_pickup.png` | Самовивіз — замовлення на 100 грн менше |
| `hero_ua_burgers.png` | Суші бургери від 199 грн |
| `hero_ua_birthday.png` | Знижка 10% для іменинників на все меню |

## Add a new slide

1. Put the image in `cz/`, `en/`, `uk/`, `ru/`, `pl/`, `de/`, `fr/`, `es/`, `pt/`, or `ua/`.
2. Add an entry in `src/lib/sushiboss/media.ts` with `src`, `alt`, `width`, `height`.
