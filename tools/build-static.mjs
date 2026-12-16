// Gera as páginas estáticas para GitHub Pages (corre localmente: node tools/build-static.mjs).
// Para cada rota principal escreve <rota>/index.html com título/descrição/canonical/OG próprios
// (reutiliza a lógica de SEO de api/sitemap.xml.js), mais 404.html, sitemap.xml, robots.txt e _redirects (Cloudflare Pages).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageLoad, resolve, inject } from './seo-lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);
const ORIGIN = 'https://rickrattle.com';

// Páginas que queremos indexadas
const MAIN = ['/rick', '/mediakit', '/partners', '/giveaway', '/hall-of-fame', '/about', '/contact', '/terms', '/privacy-policy', '/cookie-policy'];
// Arquivo (artigos/guias antigos): acessível mas noindex
const ARCHIVE = ['/news', '/tips', '/mobile'];

const { template, data } = pageLoad();
const write = (rel, content) => { fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true }); fs.writeFileSync(path.join(ROOT, rel), content); };

for (const p of [...MAIN, ...ARCHIVE]) {
  const o = resolve(p, data);
  if (ARCHIVE.includes(p)) o.robots = 'noindex, follow';
  const ov = o.status === 200 && data.SEO_OVERRIDES && data.SEO_OVERRIDES[o.canonical.replace(ORIGIN, '')];
  if (ov) { o.title = ov.title; o.desc = ov.desc; }
  write(p.slice(1) + '/index.html', inject(template, o));
  console.log('ok', p, o.robots);
}

// 404.html = a SPA completa (resolve rotas de arquivo como /news/<slug> no browser), sempre noindex
const o404 = resolve('/', data); o404.robots = 'noindex, follow'; o404.snapshot = null;
write('404.html', inject(template, o404));

// /premiados → /hall-of-fame
write('premiados/index.html', '<!doctype html><meta charset="utf-8"><title>Hall of Fame</title><link rel="canonical" href="' + ORIGIN + '/hall-of-fame"><meta http-equiv="refresh" content="0;url=/hall-of-fame"><meta name="robots" content="noindex"><a href="/hall-of-fame">Hall of Fame</a>');

// sitemap (só o que queremos indexado)
const today = new Date().toISOString().slice(0, 10);
const urls = ['/', '/barraca', ...MAIN];
const prio = { '/': '1.0', '/barraca': '0.8', '/rick': '0.8', '/giveaway': '0.7', '/hall-of-fame': '0.7' };
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${ORIGIN}${u === '/' ? '/' : u}</loc><lastmod>${today}</lastmod><priority>${prio[u] || '0.5'}</priority></url>`).join('\n') + `\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
write('_redirects', '/premiados /hall-of-fame 301\n/premiados/* /hall-of-fame 301\n');
console.log('done', urls.length, 'urls no sitemap');
