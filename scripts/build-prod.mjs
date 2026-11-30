// Боевая сборка для koral.kz и архив для загрузки на хостинг (Plesk).
//
//   npm run build:prod              → сайт открыт для Google и Яндекса
//   npm run build:prod -- --noindex → сайт закрыт от поисковиков (черновик)
//
// Результат: ../deploy/koral-kz-ГГГГ-ММ-ДД.zip — содержимое dist/ с .htaccess.
// Архив распаковывается прямо в папку сайта на хостинге (httpdocs или public_html).
import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const index = !process.argv.includes('--noindex');
const env = { ...process.env, PUBLIC_SITE_URL: 'https://koral.kz', PUBLIC_ALLOW_INDEX: index ? 'true' : 'false' };

const build = spawnSync('npx', ['astro', 'build'], { cwd: root, env, stdio: 'inherit', shell: true });
if (build.status !== 0) process.exit(build.status ?? 1);

const outDir = fileURLToPath(new URL('../../deploy/', import.meta.url));
mkdirSync(outDir, { recursive: true });
const zip = `${outDir}koral-kz-${new Date().toISOString().slice(0, 10)}.zip`;
if (existsSync(zip)) rmSync(zip);
// На Windows берём системный tar.exe (bsdtar): он пишет zip, который Plesk распаковывает правильно.
// Файлы для Cloudflare (_headers, .assetsignore) на хостинге не нужны.
const tarBin = process.platform === 'win32' ? join(process.env.SystemRoot || 'C:/Windows', 'System32', 'tar.exe') : 'tar';
const tar = spawnSync(tarBin, ['-a', '-c', '-f', zip, '--exclude=./_headers', '--exclude=./.assetsignore', '-C', 'dist', '.'], { cwd: root, stdio: 'inherit' });
if (tar.status !== 0) process.exit(tar.status ?? 1);
console.log(`\nАрхив для хостинга: ${zip}\nИндексация: ${index ? 'открыта' : 'закрыта'}`);
