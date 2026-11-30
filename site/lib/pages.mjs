import { t } from './ui.mjs';
import { esc, tx, paras, href, sortBy, firstImage, money, fmtDate, abs } from './core.mjs';
import { icon } from './icons.mjs';
import * as B from './blocks.mjs';
import * as S from './seo.mjs';

const { section, sectionHead, findSec } = B;
const faqsFor = (data, key) => sortBy((data.faqs || []).filter((f) => f.page === key));
const offersOf = (data, cat) => sortBy((data.offers || []).filter((o) => !cat || o.category === cat));
const seoOf = (page, lang, fallbackTitle) => ({
  title: tx(page?.seo?.title, lang) || `${fallbackTitle} | AL AMINE BFS VOYAGES`,
  description: tx(page?.seo?.description, lang),
});

/* ================= Accueil ================= */
export function home(data, lang) {
  const p = data.pages.accueil;
  const sec = (k) => findSec(p, k);
  const featured = sortBy(data.offers.filter((o) => o.featured)).slice(0, 6);
  const offers = featured.length ? featured : sortBy(data.offers).slice(0, 6);
  const gal = sec('galerie');
  const svc = sec('services');
  const vid = sec('videos');
  const testi = sec('temoignages');
  const events = sortBy(data.events || [], 'date').reverse().slice(0, 3);
  let body = B.hero(sec('hero'), lang, data, { globe: true, extraClass: 'hero-home' });
  body += B.stats(data, lang);
  if (sec('offres')) body += section('offers-sec', `${sectionHead(sec('offres'), lang, { center: true })}${B.offersGrid(offers, lang, data)}<div class="center-cta"><a class="btn btn-line-dark" href="${href(lang, 'offres')}">${esc(t('all_offers', lang))}${icon('arrow', 'ic arrow')}</a></div>`);
  if (sec('pourquoi')) body += section('why', `<div class="split-head">${sectionHead(sec('pourquoi'), lang)}${B.ctas(sec('pourquoi'), lang, data)}</div>${B.cards(sec('pourquoi'), lang)}`);
  if (sec('parcours')) body += section('journey alt', `${sectionHead(sec('parcours'), lang, { center: true })}${B.steps(sec('parcours'), lang)}`);
  if (sec('promesse')) body += B.feature(sec('promesse'), lang, data, { dark: true });
  if (gal) body += section('gallery-sec', `${sectionHead(gal, lang, { center: true })}${B.photoGrid(gal.media, lang, { cls: 'home-gal' })}<div class="center-cta"><a class="btn btn-line-dark" href="${href(lang, 'photos')}">${esc(t('nav_photos', lang))}${icon('arrow', 'ic arrow')}</a></div>`);
  if (svc) body += section('services-sec alt', `<div class="split-head">${sectionHead(svc, lang)}${B.ctas(svc, lang, data)}</div><div class="services-grid">${sortBy(data.services).map((s) => B.serviceCard(s, lang, data)).join('')}</div>`);
  if (vid && data.gallery.videos.length) body += section('videos-sec dark-sec', `<div class="split-head">${sectionHead(vid, lang)}${B.ctas(vid, lang, data)}</div>${B.videoGrid(sortBy(data.gallery.videos), lang, { limit: 3 })}`);
  if (events.length) body += section('events-sec', `<header class="sec-head center reveal"><p class="kicker">${esc(t('nav_events', lang))}</p><h2 class="sec-title">${esc(tx(data.pages.evenements?.sections?.[0]?.title, lang) || t('nav_events', lang))}</h2></header><div class="events-grid">${events.map((e) => B.eventCard(e, lang)).join('')}</div>`);
  if (testi && data.testimonials.length) body += section('testi-sec', `${sectionHead(testi, lang, { center: true })}${B.testimonials(data.testimonials, lang)}`);
  body += B.ctaBand(sec('cta'), lang, data);
  const seo = seoOf(p, lang, data.settings.agencyName);
  return {
    route: '',
    ...seo,
    image: firstImage(sec('hero')?.media)?.url,
    body,
    pageClass: 'page-home',
    jsonld: [S.agencyLd(data, lang), S.websiteLd(data, lang)],
  };
}

/* ================= Oumra ================= */
export function oumra(data, lang) {
  const p = data.pages.omra;
  const sec = (k) => findSec(p, k);
  const ram = sec('ramadan');
  const heroSec = { kicker: sec('formules')?.kicker, title: p?.name, body: p?.seo?.description, media: ram?.media, ctas: sec('cta')?.ctas };
  const crumbs = [{ name: tx(p?.name, lang), url: href(lang, 'oumra') }];
  let body = B.pageHero(heroSec, lang, data, { fallbackImage: '/assets/img/photos/tawaf.jpg', crumbs });
  if (sec('accompagnement')) body += B.feature(sec('accompagnement'), lang, data);
  const f = sec('formules');
  body += section('offers-sec alt', `${sectionHead(f, lang, { center: true })}${B.offersGrid(offersOf(data, 'oumra'), lang, data)}${tx(f?.note, lang) ? `<p class="note center">${esc(tx(f.note, lang))}</p>` : ''}`, 'formules');
  if (ram) body += B.feature(ram, lang, data, { reverse: true });
  const inc = sec('inclus');
  if (inc) {
    const [a, b] = inc.items || [];
    body += section(
      'incl-sec alt',
      `${sectionHead(inc, lang, { center: true })}<div class="incl-grid">${a ? `<div class="incl reveal"><h3>${icon('check')}${esc(tx(a.title, lang))}</h3>${B.checklist(B.lines(tx(a.text, lang)), lang)}</div>` : ''}${
        b ? `<div class="incl excl reveal"><h3>${icon('x')}${esc(tx(b.title, lang))}</h3><ul class="checklist minus">${B.lines(tx(b.text, lang)).map((l) => `<li>${icon('x')}<span>${esc(l)}</span></li>`).join('')}</ul></div>` : ''
      }</div>`
    );
  }
  const prog = sec('programme');
  if (prog) body += section('program-sec', `${sectionHead(prog, lang, { center: true })}${B.steps(prog, lang)}${tx(prog.note, lang) ? `<p class="note center">${esc(tx(prog.note, lang))}</p>` : ''}`);
  const faqs = faqsFor(data, 'oumra');
  if (faqs.length) body += section('faq-sec alt', `${sectionHead(sec('faq'), lang, { center: true })}${B.faq(faqs, lang)}`);
  body += B.ctaBand(sec('cta'), lang, data);
  return {
    route: 'oumra',
    ...seoOf(p, lang, t('nav_umrah', lang)),
    image: firstImage(ram?.media)?.url,
    body,
    jsonld: [S.breadcrumbLd(lang, crumbs), S.faqLd(faqs, lang), ...offersOf(data, 'oumra').map((o) => S.tripLd(o, data, lang))],
  };
}

/* ================= Hajj ================= */
export function hajj(data, lang) {
  const p = data.pages.hajj;
  const sec = (k) => findSec(p, k);
  const crumbs = [{ name: tx(p?.name, lang) || t('nav_hajj', lang), url: href(lang, 'hajj') }];
  let body = B.pageHero(sec('hero'), lang, data, { fallbackImage: '/assets/img/photos/nabawi-1.jpg', crumbs });
  const f = sec('formules');
  body += section('offers-sec', `${sectionHead(f, lang, { center: true })}${B.offersGrid(offersOf(data, 'hajj'), lang, data)}`, 'formules');
  for (const s of (p?.sections || []).filter((x) => !['hero', 'formules', 'faq', 'cta'].includes(x.key) && x.visible !== false)) body += genericSection(s, lang, data);
  const faqs = faqsFor(data, 'hajj');
  if (faqs.length) body += section('faq-sec alt', `${sectionHead(sec('faq'), lang, { center: true })}${B.faq(faqs, lang)}`);
  body += B.ctaBand(sec('cta'), lang, data);
  return {
    route: 'hajj',
    ...seoOf(p, lang, t('nav_hajj', lang)),
    image: firstImage(sec('hero')?.media)?.url,
    body,
    jsonld: [S.breadcrumbLd(lang, crumbs), S.faqLd(faqs, lang), ...offersOf(data, 'hajj').map((o) => S.tripLd(o, data, lang))],
  };
}

/** Section ajoutée depuis l'admin : rendu selon son type. */
export function genericSection(s, lang, data) {
  if (s.type === 'cards') return section('', `${sectionHead(s, lang)}${B.cards(s, lang)}`);
  if (s.type === 'steps') return section('alt', `${sectionHead(s, lang, { center: true })}${B.steps(s, lang)}`);
  if (s.type === 'gallery') return section('', `${sectionHead(s, lang, { center: true })}${B.photoGrid(s.media, lang)}`);
  if (s.type === 'cta') return B.ctaBand(s, lang, data);
  if ((s.media || []).length) return B.feature(s, lang, data);
  return section('prose-sec', `${sectionHead(s, lang)}${(s.items || []).length ? B.checklist(s.items, lang) : ''}${B.ctas(s, lang, data)}`);
}

/* ================= Détail d'une offre ================= */
export function offer(o, data, lang) {
  const crumbParent = o.category === 'hajj' ? { name: t('nav_hajj', lang), url: href(lang, 'hajj') } : { name: t('nav_umrah', lang), url: href(lang, 'oumra') };
  const crumbs = [crumbParent, { name: tx(o.title, lang), url: href(lang, `offres/${o.slug}`) }];
  const m = firstImage(o.media);
  const dates =
    o.departureDate && o.returnDate ? `${fmtDate(o.departureDate, lang)} → ${fmtDate(o.returnDate, lang)}` : tx(o.dateLabel, lang);
  const facts = [
    ['calendar', t('departure', lang), dates],
    ['clock', t('duration', lang), tx(o.durationLabel, lang)],
    ['pin', t('destinations', lang), tx(o.destinations, lang)],
  ].filter((f) => f[2]);
  const programLabels = (o.program || []).map((p) => tx(p.label, lang));
  const faqs = faqsFor(data, o.category);
  let body = B.pageHero(
    { kicker: o.badge?.fr ? o.badge : o.kicker, title: { fr: `${tx(o.title, 'fr')}${o.season ? ` ${o.season}` : ''}`, en: `${tx(o.title, 'en')}${o.season ? ` ${o.season}` : ''}`, ar: `${tx(o.title, 'ar')}${o.season ? ` ${o.season}` : ''}` }, body: o.summary, media: o.media },
    lang,
    data,
    { fallbackImage: '/assets/img/photos/kaaba-2.jpg', crumbs }
  );
  body += `<section class="sec offer-detail"><div class="wrap od-grid">
  <div class="od-main">
    <dl class="facts reveal">${facts.map(([ic, k, v]) => `<div>${icon(ic)}<dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${tx(o.description, lang) ? `<div class="prose reveal">${paras(tx(o.description, lang))}</div>` : ''}
    ${(o.highlights || []).length ? B.checklist(o.highlights.map((h) => tx(h, lang)), lang, 'reveal') : ''}
    <h2 class="sub-title">${esc(t('packages', lang))}</h2>
    <div class="pkg-cards">${sortBy(o.packages)
      .filter((p) => p.active !== false)
      .map(
        (p) => `<article class="pkg-card reveal${p.highlighted ? ' hl' : ''}"><header><h3>${esc(tx(p.name, lang))}</h3>${tx(p.description, lang) ? `<p>${esc(tx(p.description, lang))}</p>` : ''}</header><p class="price"><small>${esc(tx(p.priceLabel, lang) || t('from', lang))}</small><b>${money(p.price, lang, data.settings.currency)}</b></p>${
          (p.features || []).length ? B.checklist(p.features.map((x) => tx(x, lang)), lang, 'small') : ''
        }${[tx(p.hotelMakkah, lang), tx(p.hotelMadinah, lang)].filter(Boolean).length ? `<p class="hotels">${icon('hotel')}${esc([tx(p.hotelMakkah, lang), tx(p.hotelMadinah, lang)].filter(Boolean).join(' · '))}</p>` : ''}</article>`
      )
      .join('')}</div>
    ${tx(o.pricingNote, lang) ? `<p class="note">${esc(tx(o.pricingNote, lang))}</p>` : ''}
    ${(o.included || []).length || (o.excluded || []).length ? `<h2 class="sub-title">${esc(t('included', lang))} / ${esc(t('not_included', lang))}</h2>${B.included(o, lang)}` : ''}
    ${(o.program || []).length ? `<h2 class="sub-title">${esc(t('program', lang))}</h2>${B.steps({ items: o.program }, lang, { labels: programLabels.some(Boolean) ? programLabels.map((l, i) => l || String(i + 1)) : null })}${tx(o.programNote, lang) ? `<p class="note">${esc(tx(o.programNote, lang))}</p>` : ''}` : ''}
    ${(o.media || []).length > 1 ? `<h2 class="sub-title">${esc(t('nav_gallery', lang))}</h2>${B.mediaGallery(o.media, lang)}` : ''}
  </div>
  <aside class="od-aside" id="reserver"><div class="book-card"><h2>${esc(t('booking_title', lang))}</h2><p>${esc(t('booking_intro', lang))}</p>${B.bookingForm(o, lang, data)}</div></aside>
</div></section>`;
  if (faqs.length) body += section('faq-sec alt', `<header class="sec-head center reveal"><h2 class="sec-title">${esc(t('faq_title', lang))}</h2></header>${B.faq(faqs, lang)}`);
  body += `<div class="book-bar"><div><small>${esc(t('from', lang))}</small><b>${money(o.priceFrom ?? Math.min(...o.packages.map((p) => p.price)), lang, data.settings.currency)}</b></div><a class="btn btn-gold" href="#reserver">${esc(t('book_now', lang))}</a></div>`;
  return {
    route: `offres/${o.slug}`,
    title: tx(o.seo?.title, lang) || `${tx(o.title, lang)}${o.season ? ` ${o.season}` : ''} — ${tx(o.destinations, lang) || t('nav_umrah', lang)} | ${data.settings.agencyName}`,
    description: tx(o.seo?.description, lang) || tx(o.summary, lang),
    image: m?.url,
    body,
    pageClass: 'page-offer',
    jsonld: [S.breadcrumbLd(lang, crumbs), S.tripLd(o, data, lang), S.faqLd(faqs, lang)],
  };
}

/* ================= Services ================= */
export function services(data, lang) {
  const p = data.pages.services;
  const sec = (k) => findSec(p, k);
  const crumbs = [{ name: t('nav_services', lang), url: href(lang, 'services') }];
  let body = B.pageHero(sec('hero'), lang, data, { fallbackImage: '/assets/img/photos/pilgrim.jpg', crumbs });
  const list = sec('liste');
  const warn = list?.items?.[0];
  body += section(
    'services-sec',
    `${sectionHead(list, lang, { center: true })}<div class="services-grid">${sortBy(data.services).map((s) => B.serviceCard(s, lang, data)).join('')}</div>${tx(list?.note, lang) ? `<p class="note center">${esc(tx(list.note, lang))}</p>` : ''}${
      warn ? `<aside class="notice reveal">${icon('shield')}<div><h3>${esc(tx(warn.title, lang))}</h3><p>${esc(tx(warn.text, lang))}</p></div></aside>` : ''
    }`
  );
  if (sec('process')) body += section('journey alt', `${sectionHead(sec('process'), lang, { center: true })}${B.steps(sec('process'), lang)}`);
  const faqs = faqsFor(data, 'services');
  if (faqs.length) body += section('faq-sec', `${sectionHead(sec('faq'), lang, { center: true })}${B.faq(faqs, lang)}`);
  body += B.ctaBand(sec('cta'), lang, data);
  return {
    route: 'services',
    ...seoOf(p, lang, t('nav_services', lang)),
    image: firstImage(sec('hero')?.media)?.url,
    body,
    jsonld: [S.breadcrumbLd(lang, crumbs), S.faqLd(faqs, lang), ...data.services.map((s) => S.serviceLd(s, data, lang))],
  };
}

const QUOTE_TYPE = { 'ziarra-fes': 'ziarra', 'billets-avion': 'billet', 'visa-qatar': 'visa_qatar', 'visa-dubai': 'visa_dubai' };

export function service(s, data, lang) {
  const crumbs = [
    { name: t('nav_services', lang), url: href(lang, 'services') },
    { name: tx(s.title, lang), url: href(lang, `services/${s.slug}`) },
  ];
  const heroImg = firstImage(s.media) ? s.media : firstImage(findSec(data.pages.services, 'hero')?.media) ? findSec(data.pages.services, 'hero').media : [];
  let body = B.pageHero({ kicker: { fr: t('nav_services', 'fr'), en: t('nav_services', 'en'), ar: t('nav_services', 'ar') }, title: s.title, body: s.summary, media: heroImg }, lang, data, { crumbs });
  body += `<section class="sec"><div class="wrap od-grid">
  <div class="od-main">
    <div class="prose reveal">${paras(tx(s.description, lang))}</div>
    ${(s.features || []).length ? B.checklist(s.features.map((f) => tx(f, lang)), lang, 'reveal') : ''}
    <dl class="facts reveal">${tx(s.delayValue, lang) ? `<div>${icon('clock')}<dt>${esc(tx(s.delayLabel, lang))}</dt><dd>${esc(tx(s.delayValue, lang))}</dd></div>` : ''}<div>${icon('star')}<dt>${esc(tx(s.priceLabel, lang) || t('from', lang))}</dt><dd>${Number.isFinite(s.price) ? money(s.price, lang, data.settings.currency) : esc(t('on_quote', lang))}${tx(s.note, lang) ? ` · ${esc(tx(s.note, lang))}` : ''}</dd></div></dl>
    ${(s.requiredDocuments || []).length ? `<h2 class="sub-title">${esc(t('documents', lang))}</h2>${B.checklist(s.requiredDocuments.map((d) => tx(d, lang)), lang)}` : ''}
    ${(s.media || []).length > 1 ? B.mediaGallery(s.media, lang) : ''}
  </div>
  <aside class="od-aside" id="devis"><div class="book-card"><h2>${esc(t('quote_title', lang))}</h2>${B.quoteForm(lang, data, { preset: QUOTE_TYPE[s.slug] || 'autre', subject: tx(s.title, lang) })}</div></aside>
</div></section>`;
  return {
    route: `services/${s.slug}`,
    title: tx(s.seo?.title, lang) || `${tx(s.title, lang)} | ${data.settings.agencyName}`,
    description: tx(s.seo?.description, lang) || tx(s.summary, lang) || tx(s.description, lang),
    image: firstImage(heroImg)?.url,
    body,
    jsonld: [S.breadcrumbLd(lang, crumbs), S.serviceLd(s, data, lang)],
  };
}

/* ================= L'agence ================= */
export function agence(data, lang) {
  const p = data.pages.agence;
  const sec = (k) => findSec(p, k);
  const crumbs = [{ name: tx(p?.name, lang), url: href(lang, 'agence') }];
  let body = B.pageHero(sec('hero'), lang, data, { fallbackImage: '/assets/img/photos/nabawi-dome.jpg', crumbs });
  if (sec('histoire')) body += B.feature(sec('histoire'), lang, data);
  if (sec('valeurs')) body += section('values alt', `${sectionHead(sec('valeurs'), lang, { center: true })}${B.cards(sec('valeurs'), lang)}`);
  if (sec('engagements')) body += B.feature(sec('engagements'), lang, data, { reverse: true, dark: true });
  const team = sortBy(data.team);
  if (sec('equipe') && team.length)
    body += section(
      'team-sec',
      `${sectionHead(sec('equipe'), lang, { center: true })}<div class="team">${team
        .map(
          (m, i) =>
            `<article class="team-card reveal" style="--d:${i * 80}ms">${m.photo?.url ? `<img src="${esc(m.photo.url)}" alt="${esc(tx(m.name, lang))}" loading="lazy">` : `<span class="card-ic">${icon(['users', 'mosque', 'globe'][i % 3])}</span>`}<h3>${esc(tx(m.name, lang))}</h3>${tx(m.role, lang) ? `<p class="role">${esc(tx(m.role, lang))}</p>` : ''}<p>${esc(tx(m.bio, lang))}</p></article>`
        )
        .join('')}</div>`
    );
  if (sec('galerie')) body += section('gallery-sec alt', `${sectionHead(sec('galerie'), lang, { center: true })}${B.photoGrid(sec('galerie').media, lang)}`);
  body += B.ctaBand(sec('cta'), lang, data);
  return { route: 'agence', ...seoOf(p, lang, t('nav_agency', lang)), image: firstImage(sec('hero')?.media)?.url, body, jsonld: [S.breadcrumbLd(lang, crumbs), S.agencyLd(data, lang)] };
}

/* ================= Contact ================= */
export function contact(data, lang) {
  const p = data.pages.contact;
  const sec = (k) => findSec(p, k);
  const crumbs = [{ name: t('nav_contact', lang), url: href(lang, 'contact') }];
  const devis = sec('devis');
  const map = sec('carte');
  const s = data.settings;
  const { lat, lng } = s.map || {};
  let body = B.pageHero(sec('hero'), lang, data, { crumbs });
  body += `<section class="sec contact-sec" id="devis"><div class="wrap contact-grid">
  <div>${B.contactCards(data, lang)}${B.appShare(sec('application'), lang)}</div>
  <div class="book-card reveal"><h2>${esc(tx(devis?.title, lang) || t('quote_title', lang))}</h2>${tx(devis?.body, lang) ? `<p>${esc(tx(devis.body, lang))}</p>` : ''}${B.quoteForm(lang, data)}${tx(devis?.note, lang) ? `<p class="note">${esc(tx(devis.note, lang))}</p>` : ''}</div>
</div></section>`;
  if (map && lat)
    body += section(
      'map-sec alt',
      `<div class="map-grid"><div>${sectionHead(map, lang)}<a class="btn btn-line-dark" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}" target="_blank" rel="noopener">${icon('pin')}${esc(t('directions', lang))}</a>${tx(map.note, lang) ? `<p class="note">${esc(tx(map.note, lang))}</p>` : ''}</div><div class="map-frame reveal"><iframe title="${esc(tx(map.title, lang))}" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.012}%2C${lat - 0.008}%2C${lng + 0.012}%2C${lat + 0.008}&amp;layer=mapnik&amp;marker=${lat}%2C${lng}"></iframe></div></div>`
    );
  const faqs = faqsFor(data, 'contact');
  if (faqs.length) body += section('faq-sec', `${sectionHead(sec('faq'), lang, { center: true })}${B.faq(faqs, lang)}`);
  return { route: 'contact', ...seoOf(p, lang, t('nav_contact', lang)), body, jsonld: [S.breadcrumbLd(lang, crumbs), S.agencyLd(data, lang), S.faqLd(faqs, lang)] };
}

/* ================= Photos & vidéos ================= */
export function photos(data, lang) {
  const p = data.pages.photos;
  const sec = (k) => findSec(p, k);
  const crumbs = [{ name: t('nav_photos', lang), url: href(lang, 'photos') }];
  const list = sortBy(data.gallery.photos);
  let body = B.pageHero(sec('hero'), lang, data, { fallbackImage: list[0]?.url, crumbs });
  body += section('gallery-sec', `${sectionHead(sec('galerie'), lang, { center: true })}${B.photoGrid(list, lang)}${B.ctas(sec('galerie'), lang, data, 'center')}`);
  return { route: 'photos', ...seoOf(p, lang, t('nav_photos', lang)), image: list[0]?.url, body, jsonld: [S.breadcrumbLd(lang, crumbs), S.galleryLd(list, lang, tx(sec('galerie')?.title, lang))] };
}

export function videos(data, lang) {
  const p = data.pages.videos;
  const sec = (k) => findSec(p, k);
  const crumbs = [{ name: t('nav_videos', lang), url: href(lang, 'videos') }];
  const list = sortBy(data.gallery.videos);
  const g = sec('galerie');
  let body = B.pageHero(sec('hero'), lang, data, { fallbackImage: list[0]?.poster || '/assets/img/photos/kaaba-1.jpg', crumbs });
  body += section('videos-sec', `${sectionHead(g, lang, { center: true })}${B.videoGrid(list, lang)}${tx(g?.note, lang) ? `<p class="note center">${esc(tx(g.note, lang))}</p>` : ''}`);
  return { route: 'videos', ...seoOf(p, lang, t('nav_videos', lang)), body, jsonld: [S.breadcrumbLd(lang, crumbs), S.videosLd(list, lang, data.generatedAt || new Date().toISOString())] };
}

/* ================= Toutes les offres ================= */
export function offers(data, lang) {
  const crumbs = [{ name: t('nav_offers', lang), url: href(lang, 'offres') }];
  const list = sortBy(data.offers || []);
  const L3 = (k) => ({ fr: t(k, 'fr'), en: t(k, 'en'), ar: t(k, 'ar') });
  let body = B.pageHero({ kicker: L3('offers_kicker'), title: L3('offers_title'), body: L3('offers_intro') }, lang, data, {
    fallbackImage: firstImage(list[0]?.media)?.url || '/assets/img/photos/tawaf.jpg',
    crumbs,
  });
  body += section(
    'offers-sec',
    list.length ? B.offersGrid(list, lang, data) : `<p class="empty">${esc(t('no_offers', lang))}</p>`
  );
  if (findSec(data.pages.accueil, "cta")) body += B.ctaBand(findSec(data.pages.accueil, "cta"), lang, data);
  return {
    route: 'offres',
    title: `${t('offers_seo_title', lang)} | ${data.settings.agencyName}`,
    description: t('offers_intro', lang),
    image: firstImage(list[0]?.media)?.url,
    body,
    jsonld: [S.breadcrumbLd(lang, crumbs), ...list.map((o) => S.tripLd(o, data, lang))],
  };
}

/* ================= Événements ================= */
export function events(data, lang) {
  const p = data.pages.evenements;
  const crumbs = [{ name: t('nav_events', lang), url: href(lang, 'evenements') }];
  const list = [...(data.events || [])].sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
  let body = B.pageHero(findSec(p, 'hero') || { title: { fr: t('nav_events', 'fr'), en: t('nav_events', 'en'), ar: t('nav_events', 'ar') } }, lang, data, {
    fallbackImage: firstImage(list[0]?.media)?.url || '/assets/img/photos/groupe-kaaba-nuit-1.jpg',
    crumbs,
  });
  body += section('events-sec', list.length ? `<div class="events-grid">${list.map((e) => B.eventCard(e, lang)).join('')}</div>` : `<p class="empty">${esc(t('no_events', lang))}</p>`);
  return { route: 'evenements', ...seoOf(p, lang, t('nav_events', lang)), body, jsonld: [S.breadcrumbLd(lang, crumbs), ...list.map((e) => S.eventLd(e, lang))] };
}

export function event(e, data, lang) {
  const crumbs = [
    { name: t('nav_events', lang), url: href(lang, 'evenements') },
    { name: tx(e.title, lang), url: href(lang, `evenements/${e.slug}`) },
  ];
  const linked = e.offer && data.offers.find((o) => String(o._id) === String(e.offer));
  let body = B.pageHero({ kicker: { fr: t(`event_type_${e.type}`, 'fr'), en: t(`event_type_${e.type}`, 'en'), ar: t(`event_type_${e.type}`, 'ar') }, title: e.title, body: e.excerpt, media: e.media }, lang, data, { crumbs });
  body += `<section class="sec"><div class="wrap narrow">
  ${e.date ? `<p class="offer-meta reveal">${icon('calendar')}${esc(fmtDate(e.date, lang))}${e.endDate ? ` → ${esc(fmtDate(e.endDate, lang))}` : ''}${tx(e.location, lang) ? ` · ${icon('pin')}${esc(tx(e.location, lang))}` : ''}</p>` : ''}
  ${tx(e.body, lang) ? `<div class="prose reveal">${paras(tx(e.body, lang))}</div>` : ''}
  ${B.mediaGallery(e.media, lang)}
  ${linked ? `<div class="center-cta"><a class="btn btn-gold" href="${href(lang, `offres/${linked.slug}`)}">${esc(tx(linked.title, lang))}${icon('arrow', 'ic arrow')}</a></div>` : ''}
  <p class="center-cta"><a class="btn btn-link" href="${href(lang, 'evenements')}">${esc(t('back', lang))}</a></p>
</div></section>`;
  return {
    route: `evenements/${e.slug}`,
    title: tx(e.seo?.title, lang) || `${tx(e.title, lang)} | ${data.settings.agencyName}`,
    description: tx(e.seo?.description, lang) || tx(e.excerpt, lang) || tx(e.body, lang).slice(0, 160),
    image: firstImage(e.media)?.url,
    body,
    jsonld: [S.breadcrumbLd(lang, crumbs), S.eventLd(e, lang)],
  };
}

/* ================= Suivi de dossier ================= */
export function suivi(data, lang) {
  const crumbs = [{ name: t('track_title', lang), url: href(lang, 'suivi') }];
  const title = { fr: t('track_title', 'fr'), en: t('track_title', 'en'), ar: t('track_title', 'ar') };
  const intro = { fr: t('track_intro', 'fr'), en: t('track_intro', 'en'), ar: t('track_intro', 'ar') };
  let body = B.pageHero({ title, body: intro }, lang, data, { crumbs });
  body += `<section class="sec"><div class="wrap narrow"><div class="book-card track-card reveal">${B.trackForm(lang)}</div></div></section>`;
  return { route: 'suivi', title: `${t('track_title', lang)} | ${data.settings.agencyName}`, description: t('track_intro', lang), body, noindex: false, jsonld: [S.breadcrumbLd(lang, crumbs)] };
}

/* ================= Mentions légales ================= */
export function legal(data, lang) {
  const p = data.pages['mentions-legales'];
  const crumbs = [{ name: t('nav_legal', lang), url: href(lang, 'mentions-legales') }];
  let body = B.pageHero(findSec(p, 'hero'), lang, data, { crumbs });
  const parts = (p?.sections || []).filter((s) => s.key !== 'hero' && s.visible !== false);
  body += `<section class="sec"><div class="wrap narrow legal">${parts
    .map(
      (s) =>
        `<article class="reveal"><h2>${esc(tx(s.title, lang))}</h2>${paras(tx(s.body, lang))}${
          (s.items || []).length
            ? s.items.some((i) => tx(i.text, lang))
              ? s.items.map((i) => `<h3>${esc(tx(i.title, lang))}</h3>${paras(tx(i.text, lang))}`).join('')
              : `<ul>${s.items.map((i) => `<li>${esc(tx(i.title, lang))}</li>`).join('')}</ul>`
            : ''
        }${tx(s.note, lang) ? `<p class="note">${esc(tx(s.note, lang))}</p>` : ''}</article>`
    )
    .join('')}</div></section>`;
  return { route: 'mentions-legales', ...seoOf(p, lang, t('nav_legal', lang)), body, jsonld: [S.breadcrumbLd(lang, crumbs)] };
}

/* ================= 404 ================= */
export function notFound(data, lang) {
  const body = `<section class="page-hero plain nf"><div class="pattern" aria-hidden="true"></div><div class="wrap page-hero-in center"><p class="kicker">404</p><h1 class="hero-title">${esc(t('not_found_title', lang))}</h1><div class="hero-lead"><p>${esc(t('not_found_text', lang))}</p></div><div class="ctas center"><a class="btn btn-gold" href="${href(lang)}">${esc(t('back_home', lang))}</a><a class="btn btn-line" href="${href(lang, 'contact')}">${esc(t('nav_contact', lang))}</a></div></div></section>`;
  return { route: '404', title: `${t('not_found_title', lang)} | ${data.settings.agencyName}`, description: t('not_found_text', lang), body, noindex: true };
}

export { abs };
