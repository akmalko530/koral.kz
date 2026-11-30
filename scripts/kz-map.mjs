// Точечная карта Казахстана для блока «География»: из картинки со слайда 10 презентации
// берём, какие клетки сетки закрашены, и сохраняем как список точек (src/data/kz-dots.json).
// На сайте карта рисуется SVG-кружками — чёткая на любом экране и красится цветами сайта.
// Запуск один раз: node scripts/kz-map.mjs
import fs from 'node:fs';
import sharp from 'sharp';
const { data, info } = await sharp('../pdf-images/p10-1-1536x1024.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const P = 24; // шаг сетки, px исходника
const cols = Math.floor(info.width / P), rows = Math.floor(info.height / P);
const dots = [];
for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
  let hit = 0, n = 0;
  for (let yy = y * P; yy < (y + 1) * P; yy += 2) for (let xx = x * P; xx < (x + 1) * P; xx += 2) {
    const i = (yy * info.width + xx) * 4; n++;
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a > 150 && r > 200 && g > 90 && g < 200 && b < 190) hit++;
  }
  if (hit / n > 0.12) dots.push([x, y]);
}
// Заполняем одиночные дырки (на месте красных меток городов в исходнике)
const has = (x, y) => dots.some((d) => d[0] === x && d[1] === y);
for (let pass = 0; pass < 2; pass++) {
  const add = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (has(x, y)) continue;
    const n = [has(x - 1, y), has(x + 1, y), has(x, y - 1), has(x, y + 1)].filter(Boolean).length;
    if (n >= 3) add.push([x, y]);
  }
  dots.push(...add);
}
const minX = Math.min(...dots.map((d) => d[0])), minY = Math.min(...dots.map((d) => d[1]));
const out = { w: Math.max(...dots.map((d) => d[0])) - minX + 1, h: Math.max(...dots.map((d) => d[1])) - minY + 1, dots: dots.map(([x, y]) => [x - minX, y - minY]) };
fs.writeFileSync('src/data/kz-dots.json', JSON.stringify(out));
console.log(out.w, out.h, out.dots.length);
for (let y = 0; y < out.h; y++) { let s = ''; for (let x = 0; x < out.w; x++) s += out.dots.some((d) => d[0] === x && d[1] === y) ? '●' : ' '; console.log(s); }
