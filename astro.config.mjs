import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import hostingFiles from './integrations/hosting-files.mjs';

// Боевой адрес. Для тестовой сборки можно передать PUBLIC_SITE_URL.
const SITE = process.env.PUBLIC_SITE_URL || 'https://koral.kz';
// Пока сайт на тестовой ссылке Cloudflare — он закрыт от поисковиков.
// Боевая сборка для хостинга в РК (npm run build:prod) открывает индексацию сама.
process.env.PUBLIC_ALLOW_INDEX ??= 'false';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  // Каждая страница — папка с index.html: сайт открывается на любом хостинге без настроек.
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') }), hostingFiles()],
});
