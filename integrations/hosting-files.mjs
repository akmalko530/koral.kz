// Файлы для хостинга, которые создаются при каждой сборке в папке dist/:
//   .htaccess     — Plesk и любой хостинг на Apache (Hoster.kz, PS.kz);
//   _headers      — Cloudflare (тестовая ссылка koral-kz.akmalko530.workers.dev);
//   .assetsignore — что Cloudflare не выкладывает (сам .htaccess);
//   robots.txt    — открыт для поисковиков только при PUBLIC_ALLOW_INDEX=true.
// Так папку dist/ можно загрузить на любой хостинг без ручных настроек.
import { writeFile } from 'node:fs/promises';

export default function hostingFiles() {
  return {
    name: 'koral-hosting-files',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const allowIndex = process.env.PUBLIC_ALLOW_INDEX === 'true';
        const site = (process.env.PUBLIC_SITE_URL || 'https://koral.kz').replace(/\/$/, '');
        const file = (name) => new URL(name, dir);

        const htaccess = [
          '# Создано при сборке (integrations/hosting-files.mjs), вручную не править.',
          '# Переход http → https включается в Plesk: «Перенаправление с HTTP на HTTPS».',
          'Options -Indexes',
          'DirectoryIndex index.html',
          'ErrorDocument 404 /404.html',
          'AddDefaultCharset utf-8',
          'AddType image/webp .webp',
          'AddType image/svg+xml .svg',
          'AddType font/woff2 .woff2',
          '',
          '<IfModule mod_rewrite.c>',
          '  RewriteEngine On',
          '  # www.koral.kz → koral.kz: один адрес сайта для поисковиков',
          '  RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]',
          '  RewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]',
          '</IfModule>',
          '',
          '<IfModule mod_headers.c>',
          '  Header always set X-Content-Type-Options "nosniff"',
          '  Header always set Referrer-Policy "strict-origin-when-cross-origin"',
          ...(allowIndex ? [] : ['  Header always set X-Robots-Tag "noindex, nofollow"']),
          '  <If "%{REQUEST_URI} =~ m#^/_astro/#">',
          '    Header set Cache-Control "public, max-age=31536000, immutable"',
          '  </If>',
          '  <If "%{REQUEST_URI} =~ m#^/img/#">',
          '    Header set Cache-Control "public, max-age=2592000"',
          '  </If>',
          '  <FilesMatch "\\.html$">',
          '    Header set Cache-Control "public, max-age=0, must-revalidate"',
          '  </FilesMatch>',
          '</IfModule>',
          '',
        ].join('\n');

        const cfHeaders = [
          '/*',
          '  X-Content-Type-Options: nosniff',
          '  Referrer-Policy: strict-origin-when-cross-origin',
          ...(allowIndex ? [] : ['  X-Robots-Tag: noindex, nofollow']),
          '/_astro/*',
          '  Cache-Control: public, max-age=31536000, immutable',
          '/img/*',
          '  Cache-Control: public, max-age=2592000',
          '',
        ].join('\n');

        const robots = allowIndex
          ? `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap-index.xml\n`
          : 'User-agent: *\nDisallow: /\n';

        await Promise.all([
          writeFile(file('.htaccess'), htaccess),
          writeFile(file('_headers'), cfHeaders),
          writeFile(file('robots.txt'), robots),
          writeFile(file('.assetsignore'), '.htaccess\n'),
        ]);
        logger.info(`.htaccess, _headers, robots.txt (индексация ${allowIndex ? 'открыта' : 'закрыта'})`);
      },
    },
  };
}
