import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SITE_URL = (process.env.SITE_URL || 'https://www.alaminebfsservices.com').replace(/\/$/, '');
export const API_URL = (process.env.API_URL || 'https://api.alaminebfsservices.com').replace(/\/$/, '');
export const API_FALLBACK_URL = (process.env.API_FALLBACK_URL || 'https://al-amine-bfs-voyages-backend.onrender.com').replace(/\/$/, '');

/* ---------- Textes ---------- */
export const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Texte traduit { fr, en, ar } → texte de la langue (repli sur le français). */
export const tx = (v, lang) => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return (v[lang] && String(v[lang]).trim()) || v.fr || '';
};

/** Paragraphes à partir d'un texte avec sauts de ligne. */
export const paras = (text) =>
  String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('');

export const lines = (text) =>
  String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

export const nl2br = (text) => esc(text).replace(/\n/g, '<br>');

/* ---------- Nombres, prix, dates ---------- */
const NUM = { fr: 'fr-FR', en: 'en-US', ar: 'ar' };
export const money = (n, lang, currency = 'FCFA') =>
  `${new Intl.NumberFormat(NUM[lang], { numberingSystem: 'latn' }).format(Math.round(Number(n) || 0)).replace(/ | /g, ' ')} ${currency}`;

export const fmtDate = (d, lang, opts = { day: 'numeric', month: 'long', year: 'numeric' }) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : NUM[lang], { ...opts, timeZone: 'UTC' }).format(date);
};

export const isoDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

/* ---------- URLs ---------- */
export const href = (lang, p = '') => `/${lang}/${p ? `${String(p).replace(/^\/|\/$/g, '')}/` : ''}`;
export const abs = (p) => (/^https?:/.test(p) ? p : `${SITE_URL}${p.startsWith('/') ? '' : '/'}${p}`);

/** Liens saisis dans l'admin (/omra, /contact#devis, whatsapp…) → URL du site dans la bonne langue. */
export function ctaHref(url, lang, waLink) {
  if (!url) return '#';
  if (url === 'whatsapp') return waLink || '#';
  if (/^(https?:|mailto:|tel:)/.test(url)) return url;
  const [p, hash] = url.split('#');
  const clean = p.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '');
  const map = { omra: 'oumra', index: '', accueil: '' };
  const route = clean in map ? map[clean] : clean;
  return `${href(lang, route)}${hash ? `#${hash}` : ''}`;
}

/* ---------- Images et vidéos ---------- */
/** Image Cloudinary optimisée (format et qualité automatiques, largeur adaptée). */
export function img(url, width) {
  if (!url) return '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !url.includes('/video/upload/')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`);
  }
  return url;
}

export function srcset(url, widths = [480, 800, 1200, 1600]) {
  if (!url || !url.includes('res.cloudinary.com')) return '';
  return widths.map((w) => `${img(url, w)} ${w}w`).join(', ');
}

export function picture(m, lang, { width = 1200, sizes = '100vw', cls = '', eager = false, alt } = {}) {
  if (!m?.url) return '';
  const a = alt ?? (tx(m.alt, lang) || tx(m.caption, lang));
  const ss = srcset(m.url);
  return `<img src="${esc(img(m.url, width))}"${ss ? ` srcset="${esc(ss)}" sizes="${esc(sizes)}"` : ''} alt="${esc(a)}"${cls ? ` class="${cls}"` : ''}${
    m.width && m.height ? ` width="${m.width}" height="${m.height}"` : ''
  } loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`;
}

/** Miniature d'une vidéo : affiche choisie, sinon image tirée automatiquement de la vidéo Cloudinary. */
export function poster(m) {
  if (m?.poster) return m.poster;
  if (m?.url?.includes('/video/upload/')) return m.url.replace(/\.[a-z0-9]+$/i, '.jpg').replace('/video/upload/', '/video/upload/so_auto,w_900,q_auto/');
  return '';
}

export const firstImage = (list = []) => list.find((m) => m.type === 'image') || (list[0] && { ...list[0], url: poster(list[0]) });

/* ---------- Divers ---------- */
export const sortBy = (arr, key = 'order') => [...(arr || [])].sort((a, b) => (a[key] ?? 0) - (b[key] ?? 0));
export const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const duration = (s) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '');
export const digits = (v) => String(v || '').replace(/\D/g, '');
