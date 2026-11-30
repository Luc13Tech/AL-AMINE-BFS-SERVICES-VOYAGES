import path from 'node:path';
import { API_URL, API_FALLBACK_URL, ROOT, readJSON } from './core.mjs';

export const PAGE_SLUGS = ['accueil', 'omra', 'hajj', 'services', 'agence', 'contact', 'photos', 'videos', 'evenements', 'mentions-legales'];

async function getJSON(base, p, timeout = 90000) {
  const res = await fetch(`${base}/api${p}`, { signal: AbortSignal.timeout(timeout), headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const err = new Error(`${res.status} ${p}`);
    err.status = res.status;
    throw err;
  }
  return (await res.json()).data;
}

/** Trouve une adresse d'API qui répond (le serveur Render peut mettre ~1 min à se réveiller). */
async function pickBase() {
  for (const base of [...new Set([API_URL, API_FALLBACK_URL])]) {
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const res = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(90000) });
        if (res.ok) return base;
      } catch {
        /* nouvelle tentative */
      }
      if (attempt < 2) await new Promise((r) => setTimeout(r, 10000)); // laisse le serveur finir de démarrer
    }
  }
  return null;
}

async function fromApi(base) {
  const opt = async (p, def) => {
    try {
      return await getJSON(base, p);
    } catch (err) {
      if (err.status === 404) return def;
      throw err;
    }
  };
  const settings = await getJSON(base, '/settings');
  const pages = {};
  for (const slug of PAGE_SLUGS) {
    const p = await opt(`/pages/${slug}`, null);
    if (p) pages[slug] = p;
  }
  const events = [];
  for (let page = 1; page <= 20; page += 1) {
    const res = await fetch(`${base}/api/events?limit=50&page=${page}`, { signal: AbortSignal.timeout(60000) }).then((r) => r.json());
    events.push(...(res.data || []));
    if (!res.pages || page >= res.pages) break;
  }
  const [offers, services, faqs, testimonials, team, photos, videos] = await Promise.all([
    getJSON(base, '/offers?limit=100'),
    getJSON(base, '/services'),
    getJSON(base, '/faqs'),
    getJSON(base, '/testimonials'),
    getJSON(base, '/team'),
    getJSON(base, '/gallery/photos?limit=200'),
    getJSON(base, '/gallery/videos?limit=200'),
  ]);
  return { source: base, settings, pages, offers, services, events, faqs, testimonials, team, gallery: { photos, videos } };
}

/**
 * Données du site : l'API si elle répond et contient le contenu,
 * sinon la copie de secours (contenu actuel du site) pour ne jamais publier un site vide.
 */
export async function loadData() {
  const snapshot = readJSON(path.join(ROOT, 'site/data/snapshot.json'));
  if (process.env.OFFLINE === '1') return { ...snapshot, apiBase: API_URL };
  const base = await pickBase();
  if (!base) {
    console.warn('[données] API injoignable : copie de secours utilisée.');
    return { ...snapshot, apiBase: API_URL };
  }
  try {
    const data = await fromApi(base);
    if (!Object.keys(data.pages).length) {
      console.warn("[données] API vide (contenu pas encore importé) : copie de secours utilisée.");
      return { ...snapshot, apiBase: base };
    }
    console.log(`[données] API ${base} : ${data.offers.length} offres, ${data.events.length} événements, ${data.gallery.photos.length} photos, ${data.gallery.videos.length} vidéos.`);
    return { ...data, apiBase: base };
  } catch (err) {
    console.warn(`[données] Erreur API (${err.message}) : copie de secours utilisée.`);
    return { ...snapshot, apiBase: base };
  }
}
