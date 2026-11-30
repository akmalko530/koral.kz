# koral.kz — сайт ISS Koral

Энергетическая компания ISS Koral: строительство (ЛЭП, подстанции, теплосети в ППУ), ремонт (котлы, газопроводные панели, вращающиеся механизмы, трубопроводы), производство ППУ труб и поставка. Тексты, цифры, фото и логотипы партнёров — из презентации клиента `../ISS Koral.pdf`.

Astro 7, статическая сборка, только русский язык. Форм нет: «Расчёт проекта» собирает текст и открывает WhatsApp или почту, сайт ничего не сохраняет.

## Команды

```
npm install
npm run dev          # http://localhost:4321
npm run build        # dist/ — закрыт от поисковиков (тестовая ссылка)
npm run build:prod   # ../deploy/koral-kz-ДАТА.zip для хостинга в РК, индексация открыта
npm run media        # картинки из ../pdf-images → public/img
```

## Где что менять

| Что | Файл |
|---|---|
| Телефон, почта, WhatsApp, цифры (2019, 30+, 2 000 м², 17, 50) | `src/data/site.ts` |
| Направления, услуги, техника, партнёры, пункты заявки | `src/data/services.ts` |
| Цвета, шрифты, вид блоков | `src/styles/global.css` |
| Знак логотипа (векторный) | `src/components/Emblem.astro`, `public/favicon.svg` |
| Карта Казахстана (точки) | `src/data/kz-dots.json` ← `scripts/kz-map.mjs` |

## Выкладка

- Тест: GitHub `akmalko530/koral.kz` → Cloudflare Workers Builds (`wrangler.jsonc`, Worker `koral-kz`) → https://koral-kz.akmalko530.workers.dev. Каждый push в `main` пересобирает сайт. Тестовая копия закрыта от поисковиков.
- Боевой koral.kz — только на хостинге в Казахстане (правило зоны .kz): `npm run build:prod` и архив распаковать в `httpdocs`.
