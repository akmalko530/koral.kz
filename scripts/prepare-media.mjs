// Картинки сайта из презентации клиента «ISS Koral.pdf».
// Исходники — ../pdf-images (картинки, вынутые из PDF как есть; в git не входят).
// Результат — public/img/*.webp (в git). Запуск: npm run media
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SRC = path.join(root, '..', 'pdf-images');
const OUT = path.join(root, 'public', 'img');
fs.mkdirSync(OUT, { recursive: true });
const src = (f) => path.join(SRC, f);
const out = (f) => path.join(OUT, f);
const DARK = '#16171a';

// Фото: [имя, исходник, вырезка | null, ширина]
const photos = [
  ['hero', 'p01-7-3840x1870.png', null, 2400],
  ['hero-sm', 'p01-7-3840x1870.png', { left: 1100, top: 0, width: 2000, height: 1870 }, 1000],
  // Сетка 2×2 со слайда «Ключевые сервисы»: ЛЭП, подстанция, ППУ-трубы, промышленный объект
  ['s-vl', 'p03-4-1254x1254.png', { left: 24, top: 24, width: 590, height: 590 }, 590],
  ['s-ps', 'p03-4-1254x1254.png', { left: 640, top: 24, width: 590, height: 590 }, 590],
  ['s-ppu', 'p03-4-1254x1254.png', { left: 24, top: 640, width: 590, height: 590 }, 590],
  ['s-prom', 'p03-4-1254x1254.png', { left: 640, top: 640, width: 590, height: 590 }, 590],
  // «Ремонт»: обрезаем надпись, которая впечатана в слайд
  ['repair', 'p06-2-1758x1216.png', { left: 12, top: 330, width: 1734, height: 860 }, 1600],
  ['base', 'p08-4-3840x2160.png', null, 2000],
  ['plant', 'p11-1-1536x1024.png', null, 1536],
  ['helmet', 'p12-1-1983x793.png', null, 1983],
  ['sunset', 'p02-3-1323x1189.png', null, 1323],
];
for (const [name, file, crop, width] of photos) {
  let img = sharp(src(file)).flatten({ background: DARK });
  if (crop) img = img.extract(crop);
  await img.resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out(`${name}.webp`));
}

// Предметы без фона (прозрачность сохраняем)
const cutouts = [
  ['pipe', 'p04-2-1536x1024.png', 900],
  ['pipe-core', 'p04-3-1536x1024.png', 900],
  ['loader', 'p07-3-1536x1024.png', 1100],
  ['pipes-wall', 'p11-3-1024x1536.png', 700],
];
for (const [name, file, width] of cutouts) {
  await sharp(src(file)).trim().resize({ width, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(out(`${name}.webp`));
}

// Логотипы партнёров: одна картинка 2×2 → четыре файла
const partners = ['220-volt', 'elektrokomplekt', 'tkmm-2', 'ferro-trade'];
for (const [i, name] of partners.entries()) {
  const left = (i % 2) * 512, top = Math.floor(i / 2) * 512;
  const buf = await sharp(src('p09-3-1024x1024.png')).extract({ left, top, width: 512, height: 512 }).png().toBuffer();
  await sharp(buf).trim().resize({ height: 160, withoutEnlargement: true }).webp({ quality: 90 }).toFile(out(`partner-${name}.webp`));
}

// Картинка для соцсетей и мессенджеров (1200×630)
await sharp(src('p01-7-3840x1870.png')).flatten({ background: DARK }).resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 82 }).toFile(out('og.jpg'));

console.log('ok media →', OUT);
