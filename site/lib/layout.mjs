import { LANGS, LANG_NAMES, LOCALES, HTML_LANG, t } from './ui.mjs';
import { abs, esc, href, img, tx, digits, SITE_URL } from './core.mjs';
import { icon } from './icons.mjs';

/** Liens de navigation principaux. */
export const NAV = [
  ['', 'nav_home'],
  ['oumra', 'nav_umrah'],
  ['hajj', 'nav_hajj'],
  ['services', 'nav_services'],
  ['evenements', 'nav_events'],
  ['photos', 'nav_gallery'],
  ['agence', 'nav_agency'],
  ['contact', 'nav_contact'],
];

export function waLink(data, lang, text) {
  const n = digits(data.settings?.whatsappNumber) || digits(data.settings?.phones?.find((p) => p.whatsapp)?.number);
  if (!n) return '';
  const num = n.length === 9 ? `221${n}` : n;
  const msg =
    text ??
    {
      fr: `Assalamou alaykoum ${data.settings.agencyName}, je souhaite avoir des informations.`,
      en: `Assalamu alaykum ${data.settings.agencyName}, I would like some information.`,
      ar: `السلام عليكم ${data.settings.agencyName}، أرغب في الحصول على معلومات.`,
    }[lang];
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

function head({ lang, route, title, description, image, jsonld, noindex, data, assets }) {
  const url = abs(href(lang, route));
  const is404 = route === '404';
  const ogImage = image ? abs(img(image, 1200)) : abs('/assets/img/photos/tawaf.jpg');
  const alternates = LANGS.map((l) => `<link rel="alternate" hreflang="${HTML_LANG[l]}" href="${abs(href(l, route))}">`).join('');
  const ld = (jsonld || []).filter(Boolean).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('');
  const verify = process.env.GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}">` : '';
  return `<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add('js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
${is404 ? '' : `<link rel="canonical" href="${url}">
${alternates}<link rel="alternate" hreflang="x-default" href="${abs(href('fr', route))}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(data.settings.agencyName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:locale" content="${LOCALES[lang]}">
${LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${LOCALES[l]}">`).join('')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<meta name="theme-color" content="#06261d">
<meta name="format-detection" content="telephone=no">
${verify}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${esc(data.settings.shortName || 'AL AMINE BFS')}">
${lang === 'ar' ? '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&display=swap">' : ''}
<link rel="preload" href="${assets.css}" as="style">
<link rel="stylesheet" href="${assets.css}">
${ld}
</head>`;
}

function header({ lang, route, data }) {
  const s = data.settings;
  const logo = s.logo?.url || '/assets/img/photos/logo-al-amine.png';
  const nav = NAV.map(([r, k]) => {
    const active = r === route || (r && route.startsWith(`${r}/`)) || (r === 'photos' && route === 'videos') || (r === 'oumra' && route.startsWith('offres/'));
    return `<li><a href="${href(lang, r)}"${active ? ' aria-current="page"' : ''}>${esc(t(k, lang))}</a></li>`;
  }).join('');
  const langs = LANGS.map(
    (l) => `<a href="${href(l, route === '404' ? '' : route)}" hreflang="${HTML_LANG[l]}" lang="${HTML_LANG[l]}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`
  ).join('');
  return `<a class="skip" href="#main">${esc(t('skip', lang))}</a>
<header class="site-header" data-header>
  <div class="wrap header-in">
    <a class="brand" href="${href(lang)}" aria-label="${esc(s.agencyName)}">
      <img src="${esc(img(logo, 160))}" alt="" width="44" height="44">
      <span class="brand-txt"><b>${esc(s.shortName || 'AL AMINE BFS')}</b><small>${esc(tx(s.slogan, lang) || 'Oumra · Hajj · Voyages')}</small></span>
    </a>
    <nav class="main-nav" aria-label="${esc(t('menu', lang))}" data-nav>
      <ul>${nav}</ul>
      <a class="nav-track" href="${href(lang, 'suivi')}">${icon('file')}${esc(t('nav_track', lang))}</a>
    </nav>
    <div class="header-tools">
      <div class="lang-switch" aria-label="${esc(t('language', lang))}">${langs}</div>
      <a class="btn btn-gold btn-sm header-cta" href="${href(lang, 'contact')}#devis">${esc(t('quote_free', lang))}</a>
      <button class="burger" type="button" aria-expanded="false" aria-label="${esc(t('menu', lang))}" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

function footer({ lang, data }) {
  const s = data.settings;
  const wa = waLink(data, lang);
  const phone = s.phones?.[0]?.number;
  const socials = Object.entries(s.socials || {}).filter(([, v]) => v);
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="footer-glow" aria-hidden="true"></div>
  <div class="wrap footer-grid">
    <div class="f-brand">
      <a class="brand brand-light" href="${href(lang)}"><img src="${esc(img(s.logo?.url || '/assets/img/photos/logo-al-amine.png', 160))}" alt="" width="52" height="52" loading="lazy"><span class="brand-txt"><b>${esc(s.agencyName)}</b><small>${esc(tx(s.slogan, lang))}</small></span></a>
      <p>${esc(t('footer_about', lang))}</p>
      ${socials.length ? `<div class="socials">${socials.map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener" aria-label="${k}">${icon(k)}</a>`).join('')}</div>` : ''}
    </div>
    <div>
      <h2 class="f-title">${esc(t('nav_offers', lang))}</h2>
      <ul class="f-links">
        <li><a href="${href(lang, 'oumra')}">${esc(t('nav_umrah', lang))}</a></li>
        <li><a href="${href(lang, 'hajj')}">${esc(t('nav_hajj', lang))}</a></li>
        <li><a href="${href(lang, 'services')}">${esc(t('nav_services', lang))}</a></li>
        <li><a href="${href(lang, 'evenements')}">${esc(t('nav_events', lang))}</a></li>
        <li><a href="${href(lang, 'suivi')}">${esc(t('nav_track', lang))}</a></li>
      </ul>
    </div>
    <div>
      <h2 class="f-title">${esc(t('nav_agency', lang))}</h2>
      <ul class="f-links">
        <li><a href="${href(lang, 'agence')}">${esc(t('nav_agency', lang))}</a></li>
        <li><a href="${href(lang, 'photos')}">${esc(t('nav_photos', lang))}</a></li>
        <li><a href="${href(lang, 'videos')}">${esc(t('nav_videos', lang))}</a></li>
        <li><a href="${href(lang, 'contact')}">${esc(t('nav_contact', lang))}</a></li>
        <li><a href="${href(lang, 'mentions-legales')}">${esc(t('nav_legal', lang))}</a></li>
      </ul>
    </div>
    <div>
      <h2 class="f-title">${esc(t('nav_contact', lang))}</h2>
      <ul class="f-contact">
        <li>${icon('pin')}<span>${esc(tx(s.address, lang))}</span></li>
        ${phone ? `<li>${icon('phone')}<a href="tel:${esc(digits(phone).length === 9 ? '+221' + digits(phone) : '+' + digits(phone))}" dir="ltr">${esc(phone)}</a></li>` : ''}
        ${s.email ? `<li>${icon('mail')}<a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li>` : ''}
        ${tx(s.hours, lang) ? `<li>${icon('clock')}<span>${esc(tx(s.hours, lang)).replace(/\n/g, '<br>')}</span></li>` : ''}
      </ul>
      ${wa ? `<a class="btn btn-gold btn-sm" href="${esc(wa)}" target="_blank" rel="noopener">${icon('whatsapp')}${esc(t('whatsapp', lang))}</a>` : ''}
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span>© ${year} ${esc(s.agencyName)}. ${esc(t('rights', lang))}</span>
    <span class="f-langs">${LANGS.map((l) => `<a href="${href(l)}" lang="${HTML_LANG[l]}">${LANG_NAMES[l]}</a>`).join(' · ')}</span>
  </div>
</footer>`;
}

function tabbar({ lang, route }) {
  const items = [
    ['', 'home', 'nav_home'],
    ['offres', 'kaaba', 'nav_offers'],
    ['contact#devis', 'plus', 'nav_book', true],
    ['suivi', 'file', 'nav_track_short'],
    ['contact', 'phone', 'nav_contact'],
  ];
  return `<nav class="tabbar" aria-label="${esc(t('menu', lang))}">${items
    .map(([r, ic, k, center]) => {
      const [p, h] = r.split('#');
      const on = !center && (p === route || (p === 'offres' && (route === 'oumra' || route === 'hajj' || route.startsWith('offres/'))));
      return `<a href="${href(lang, p)}${h ? `#${h}` : ''}" class="${center ? 'tab-center' : ''}${on ? ' on' : ''}">${center ? `<span>${icon(ic)}</span>` : icon(ic)}<small>${esc(t(k, lang))}</small></a>`;
    })
    .join('')}</nav>`;
}

/** Page HTML complète. */
export function renderPage(opts) {
  const { lang, route = '', body, data, pageClass = '', assets } = opts;
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const wa = waLink(data, lang);
  const cfg = {
    api: data.apiBase,
    lang,
    site: SITE_URL,
    wa: wa || '',
    agency: data.settings.agencyName,
    i18n: Object.fromEntries(
      ['sending', 'error_generic', 'track_not_found', 'check_fields', 'too_many', 'booking_done', 'your_reference', 'keep_reference', 'open_whatsapp', 'quote_done', 'link_copied', 'ios_help', 'other_help', 'app_installed', 'total', 'deposit', 'paid', 'balance', 'status', 'pay_balance', 'steps_title', 'agency_note', 'seats_left', 'sold_out', 'status_pending_payment', 'status_deposit_paid', 'status_paid', 'status_cancelled', 'departure', 'prev', 'next', 'close', 'travelers', 'package'].map((k) => [k, t(k, lang)])
    ),
  };
  return `<!DOCTYPE html>
<html lang="${HTML_LANG[lang]}" dir="${dir}">
${head(opts)}
<body class="lang-${lang} ${pageClass}">
${header({ lang, route, data })}
<main id="main">${body}</main>
${footer({ lang, data })}
${tabbar({ lang, route })}
${wa ? `<a class="wa-float" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('whatsapp')}</a>` : ''}
<div class="lightbox" data-lightbox hidden><button class="lb-close" type="button" aria-label="${esc(t('close', lang))}">${icon('x')}</button><button class="lb-prev" type="button" aria-label="${esc(t('prev', lang))}">${icon('chevron')}</button><figure class="lb-stage"></figure><button class="lb-next" type="button" aria-label="${esc(t('next', lang))}">${icon('chevron')}</button></div>
<script>window.ABV=${JSON.stringify(cfg).replace(/</g, '\\u003c')};</script>
<script src="${assets.js}" defer></script>
</body>
</html>`;
}
