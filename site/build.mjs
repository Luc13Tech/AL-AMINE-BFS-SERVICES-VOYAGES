/**
 * Construction du site public AL AMINE BFS VOYAGES (sans dépendance).
 *   node site/build.mjs            → données de l'API (copie de secours si l'API ne répond pas)
 *   OFFLINE=1 node site/build.mjs  → uniquement la copie de secours
 * Résultat : dossier dist/ (pages HTML en français, anglais et arabe, plan du site, application installable).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, SITE_URL, href, abs, tx } from './lib/core.mjs';
import { LANGS, HTML_LANG } from './lib/ui.mjs';
import { loadData } from './lib/data.mjs';
import { renderPage } from './lib/layout.mjs';
import * as P from './lib/pages.mjs';

const DIST = path.join(ROOT, 'dist');
const STATIC = path.join(ROOT, 'site/static');
const CACHE_VERSION = 'v5';

const write = (rel, content) => {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

/** Fichiers CSS et JS avec empreinte dans le nom (mise en cache longue sans risque). */
function buildAssets() {
  const out = {};
  for (const [kind, file] of [
    ['css', 'app.css'],
    ['js', 'app.js'],
  ]) {
    const content = fs.readFileSync(path.join(STATIC, file), 'utf8');
    const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 10);
    const name = `/static/${file.replace('.', `.${hash}.`)}`;
    write(name, content);
    out[kind] = name;
  }
  return out;
}

async function main() {
  const started = Date.now();
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  const data = await loadData();
  const assets = buildAssets();

  // Fichiers statiques existants (photos, vidéos, icônes) : mêmes adresses qu'avant.
  copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
  for (const f of ['favicon.svg']) if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));

  const urls = [];
  const render = (lang, page) => {
    const html = renderPage({ ...page, lang, data, assets });
    const rel = page.route === '404' ? `${lang}/404.html` : `${href(lang, page.route)}index.html`;
    write(rel, html);
    if (page.route !== '404' && !page.noindex) urls.push(page.route);
  };

  for (const lang of LANGS) {
    render(lang, P.home(data, lang));
    render(lang, P.oumra(data, lang));
    render(lang, P.hajj(data, lang));
    render(lang, P.services(data, lang));
    for (const s of data.services) render(lang, P.service(s, data, lang));
    render(lang, P.offers(data, lang));
    for (const o of data.offers) render(lang, P.offer(o, data, lang));
    render(lang, P.agence(data, lang));
    render(lang, P.contact(data, lang));
    render(lang, P.photos(data, lang));
    render(lang, P.videos(data, lang));
    render(lang, P.events(data, lang));
    for (const e of data.events || []) render(lang, P.event(e, data, lang));
    render(lang, P.suivi(data, lang));
    render(lang, P.legal(data, lang));
    render(lang, P.notFound(data, lang));
  }
  fs.copyFileSync(path.join(DIST, 'fr/404.html'), path.join(DIST, '404.html'));

  // Plan du site avec les 3 langues liées entre elles.
  const routes = [...new Set(urls)];
  const today = new Date().toISOString().slice(0, 10);
  const prio = (r) => (r === '' ? '1.0' : ['oumra', 'hajj'].includes(r) || r.startsWith('offres/') ? '0.9' : r.startsWith('services') ? '0.8' : '0.6');
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${routes
  .flatMap((r) =>
    LANGS.map(
      (lang) => `  <url>
    <loc>${abs(href(lang, r))}</loc>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${HTML_LANG[l]}" href="${abs(href(l, r))}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(href('fr', r))}"/>
    <lastmod>${today}</lastmod>
    <changefreq>${r === '' || r.startsWith('offres') ? 'weekly' : 'monthly'}</changefreq>
    <priority>${prio(r)}</priority>
  </url>`
    )
  )
  .join('\n')}
</urlset>
`
  );
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /static/*.map\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

  // Application installable.
  const s = data.settings;
  write(
    'manifest.webmanifest',
    JSON.stringify(
      {
        id: '/',
        name: s.agencyName,
        short_name: s.shortName || 'AL AMINE BFS',
        description: tx(s.seo?.description, 'fr'),
        lang: 'fr',
        start_url: '/?source=pwa',
        scope: '/',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        background_color: '#06261d',
        theme_color: '#06261d',
        categories: ['travel', 'lifestyle'],
        icons: [
          { src: '/assets/img/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/assets/img/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/assets/img/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/assets/img/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Oumra', url: '/fr/oumra/', icons: [{ src: '/assets/img/icons/icon-192.png', sizes: '192x192' }] },
          { name: 'Hajj', url: '/fr/hajj/', icons: [{ src: '/assets/img/icons/icon-192.png', sizes: '192x192' }] },
          { name: 'Suivre mon dossier', url: '/fr/suivi/', icons: [{ src: '/assets/img/icons/icon-192.png', sizes: '192x192' }] },
        ],
      },
      null,
      2
    )
  );
  const sw = fs
    .readFileSync(path.join(STATIC, 'sw.js'), 'utf8')
    .replace('__CACHE_VERSION__', `${CACHE_VERSION}-${Date.now().toString(36)}`)
    .replace('__PRECACHE__', JSON.stringify([assets.css, assets.js, '/fr/', '/en/', '/ar/', '/favicon.svg', '/manifest.webmanifest', '/assets/img/photos/logo-al-amine.png']));
  write('sw.js', sw);

  const count = fs.readdirSync(DIST, { recursive: true }).filter((f) => String(f).endsWith('index.html')).length;
  console.log(`[build] ${count} pages (${LANGS.join(', ')}) en ${((Date.now() - started) / 1000).toFixed(1)} s — source : ${data.source || data.apiBase}`);
}

main().catch((err) => {
  console.error('[build] échec :', err);
  process.exit(1);
});
