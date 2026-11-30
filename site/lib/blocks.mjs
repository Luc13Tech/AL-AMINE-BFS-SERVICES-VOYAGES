import { t } from './ui.mjs';
import { esc, tx, paras, lines, href, ctaHref, picture, img, poster, money, fmtDate, sortBy, duration, firstImage, digits } from './core.mjs';
import { icon } from './icons.mjs';
import { waLink } from './layout.mjs';

/* ---------- Petits éléments ---------- */
export const kicker = (v, lang) => (tx(v, lang) ? `<p class="kicker">${esc(tx(v, lang))}</p>` : '');

export function sectionHead(sec, lang, { center = false, tag = 'h2' } = {}) {
  if (!sec) return '';
  const title = tx(sec.title, lang);
  const body = tx(sec.body, lang);
  if (!title && !body && !tx(sec.kicker, lang)) return '';
  return `<header class="sec-head${center ? ' center' : ''} reveal">${kicker(sec.kicker, lang)}${title ? `<${tag} class="sec-title">${esc(title)}</${tag}>` : ''}${
    body ? `<div class="sec-lead">${paras(body)}</div>` : ''
  }</header>`;
}

export function ctas(sec, lang, data, extra = '') {
  const list = sec?.ctas || [];
  if (!list.length) return '';
  const wa = waLink(data, lang);
  return `<div class="ctas ${extra}">${list
    .map((c) => {
      const url = ctaHref(c.url, lang, wa);
      const ext = /^https?:/.test(url);
      const cls = { primary: 'btn-gold', outline: 'btn-line', ghost: 'btn-ghost', dark: 'btn-dark', link: 'btn-link' }[c.style] || 'btn-gold';
      return `<a class="btn ${cls}" href="${esc(url)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${c.url === 'whatsapp' ? icon('whatsapp') : ''}${esc(tx(c.label, lang))}${c.style === 'link' ? icon('arrow', 'ic arrow') : ''}</a>`;
    })
    .join('')}</div>`;
}

export const section = (cls, inner, id = '') => `<section class="sec ${cls}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;

export const findSec = (page, key) => page?.sections?.find((s) => s.key === key && s.visible !== false);

/* ---------- Héros ---------- */
export function hero(sec, lang, data, { globe = false, extraClass = '', fallbackImage = '/assets/img/photos/tawaf.jpg', tag = 'h1' } = {}) {
  const m = firstImage(sec?.media) || { url: fallbackImage, alt: sec?.title };
  const bullets = (sec?.items || []).map((i) => `<li>${icon('check')}${esc(tx(i.title, lang))}</li>`).join('');
  return `<section class="hero ${extraClass}">
  <div class="hero-media" aria-hidden="true">${picture(m, lang, { width: 1800, eager: true, cls: 'kenburns', alt: '' })}</div>
  <div class="hero-veil" aria-hidden="true"></div>
  ${globe ? '<canvas class="globe" data-globe aria-hidden="true"></canvas>' : ''}
  <div class="wrap hero-in">
    <div class="hero-txt">
      ${kicker(sec?.kicker, lang)}
      <${tag} class="hero-title">${esc(tx(sec?.title, lang))}</${tag}>
      ${tx(sec?.body, lang) ? `<div class="hero-lead">${paras(tx(sec.body, lang))}</div>` : ''}
      ${bullets ? `<ul class="hero-points">${bullets}</ul>` : ''}
      ${ctas(sec, lang, data)}
    </div>
  </div>
  <div class="hero-scroll" aria-hidden="true"><span></span></div>
</section>`;
}

export function pageHero(sec, lang, data, { fallbackImage, crumbs = [] } = {}) {
  const m = firstImage(sec?.media) || (fallbackImage ? { url: fallbackImage } : null);
  return `<section class="page-hero${m ? '' : ' plain'}">
  ${m ? `<div class="hero-media" aria-hidden="true">${picture(m, lang, { width: 1800, eager: true, cls: 'kenburns', alt: '' })}</div><div class="hero-veil" aria-hidden="true"></div>` : '<div class="pattern" aria-hidden="true"></div>'}
  <div class="wrap page-hero-in">
    ${crumbs.length ? breadcrumbs(crumbs, lang) : ''}
    ${kicker(sec?.kicker, lang)}
    <h1 class="hero-title">${esc(tx(sec?.title, lang))}</h1>
    ${tx(sec?.body, lang) ? `<div class="hero-lead">${paras(tx(sec.body, lang))}</div>` : ''}
    ${ctas(sec, lang, data)}
  </div>
</section>`;
}

export function breadcrumbs(crumbs, lang) {
  return `<nav class="crumbs" aria-label="breadcrumb"><ol><li><a href="${href(lang)}">${esc(t('breadcrumb_home', lang))}</a></li>${crumbs
    .map((c, i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${esc(c.url)}">${esc(c.name)}</a></li>`))
    .join('')}</ol></nav>`;
}

/* ---------- Chiffres clés ---------- */
export function stats(data, lang) {
  const list = data.settings?.stats || [];
  if (!list.length) return '';
  return `<section class="stats"><div class="wrap stats-in">${list
    .map(
      (s) =>
        `<div class="stat reveal"><b class="stat-num"${s.display ? '' : ` data-count="${Number(s.value) || 0}" data-suffix="${esc(s.suffix || '')}"`}>${esc(s.display || `${s.value}${s.suffix || ''}`)}</b><span>${esc(tx(s.label, lang))}</span></div>`
    )
    .join('')}</div></section>`;
}

/* ---------- Offres ---------- */
export function offerCard(o, lang, data) {
  const m = firstImage(o.media);
  const price = o.priceFrom ?? Math.min(...(o.packages || []).map((p) => p.price));
  const dates =
    o.departureDate && o.returnDate
      ? `${fmtDate(o.departureDate, lang, { day: 'numeric', month: 'short' })} → ${fmtDate(o.returnDate, lang, { day: 'numeric', month: 'short', year: 'numeric' })}`
      : tx(o.dateLabel, lang);
  const badge = tx(o.badge, lang) || tx(o.kicker, lang);
  const seats = o.seatsLeft;
  return `<article class="offer-card tilt reveal">
  <a class="offer-media" href="${href(lang, `offres/${o.slug}`)}" tabindex="-1" aria-hidden="true">${m ? picture(m, lang, { width: 900, sizes: '(max-width: 760px) 100vw, 33vw', alt: '' }) : ''}${badge ? `<span class="badge">${esc(badge)}</span>` : ''}${
    o.status === 'full' || seats === 0 ? `<span class="badge badge-dark">${esc(t('sold_out', lang))}</span>` : seats ? `<span class="badge badge-light" data-seats="${o._id}">${seats} ${esc(t('seats_left', lang))}</span>` : ''
  }</a>
  <div class="offer-body">
    <p class="offer-meta">${icon('calendar')}${esc(dates)}${tx(o.durationLabel, lang) ? ` · ${esc(tx(o.durationLabel, lang))}` : ''}</p>
    <h3 class="offer-title"><a href="${href(lang, `offres/${o.slug}`)}">${esc(tx(o.title, lang))}${o.season ? ` <span class="season">${esc(o.season)}</span>` : ''}</a></h3>
    ${tx(o.summary, lang) ? `<p class="offer-sum">${esc(tx(o.summary, lang))}</p>` : ''}
    <div class="offer-foot">
      ${Number.isFinite(price) ? `<p class="price"><small>${esc(t('from', lang))}</small><b>${money(price, lang, data.settings.currency)}</b><small>${esc(t('per_person', lang))}</small></p>` : ''}
      <a class="btn btn-dark btn-sm" href="${href(lang, `offres/${o.slug}`)}">${esc(t('see_offer', lang))}${icon('arrow', 'ic arrow')}</a>
    </div>
  </div>
</article>`;
}

export function offersGrid(offers, lang, data) {
  if (!offers.length) return `<p class="empty">${esc(t('no_offers', lang))}</p>`;
  return `<div class="offers-grid">${offers.map((o) => offerCard(o, lang, data)).join('')}</div>`;
}

/* ---------- Cartes, étapes, listes ---------- */
const CARD_ICONS = ['users', 'hotel', 'globe', 'shield', 'heart', 'star'];

export function cards(sec, lang) {
  const items = (sec.items || []).filter((i) => i.visible !== false);
  return `<div class="cards">${items
    .map(
      (i, n) =>
        `<article class="card reveal" style="--d:${n * 80}ms"><span class="card-ic">${icon(i.icon || CARD_ICONS[n % CARD_ICONS.length])}</span><h3>${esc(tx(i.title, lang))}</h3>${tx(i.text, lang) ? `<p>${esc(tx(i.text, lang))}</p>` : ''}</article>`
    )
    .join('')}</div>`;
}

export function steps(sec, lang, { labels } = {}) {
  const items = (sec.items || []).filter((i) => i.visible !== false);
  return `<ol class="steps">${items
    .map(
      (i, n) =>
        `<li class="step reveal" style="--d:${n * 70}ms"><span class="step-n">${labels ? esc(labels[n] || n + 1) : String(n + 1).padStart(2, '0')}</span><div><h3>${esc(tx(i.title, lang))}</h3>${tx(i.text, lang) ? `<p>${esc(tx(i.text, lang))}</p>` : ''}</div></li>`
    )
    .join('')}</ol>`;
}

export function checklist(items, lang, cls = '') {
  return `<ul class="checklist ${cls}">${items.map((i) => `<li>${icon('check')}<span>${esc(typeof i === 'string' ? i : tx(i.title ?? i, lang))}</span></li>`).join('')}</ul>`;
}

/** Section texte + image (ou citation) côte à côte. */
export function feature(sec, lang, data, { reverse = false, dark = false } = {}) {
  const m = firstImage(sec.media);
  const items = (sec.items || []).filter((i) => tx(i.title, lang));
  const quote = tx(sec.subtitle, lang);
  const quoteMode = !m && quote;
  const body = tx(sec.body, lang);
  const isArabicQuote = /[\u0600-\u06FF]/.test(quote);
  return `<section class="sec feature${dark ? ' dark' : ''}"><div class="wrap feature-in${reverse ? ' reverse' : ''}">
  <div class="feature-txt reveal">
    ${kicker(sec.kicker, lang)}
    ${tx(sec.title, lang) ? `<h2 class="sec-title">${esc(tx(sec.title, lang))}</h2>` : ''}
    ${!quoteMode && quote ? `<p class="quote-line">${esc(quote)}</p>` : ''}
    ${!quoteMode && body ? `<div class="prose">${paras(body)}</div>` : ''}
    ${items.length ? checklist(items, lang) : ''}
    ${!quoteMode && tx(sec.note, lang) ? `<p class="note">${esc(tx(sec.note, lang))}</p>` : ''}
    ${ctas(sec, lang, data)}
  </div>
  ${
    m
      ? `<figure class="feature-media reveal parallax">${picture(m, lang, { width: 1100, sizes: '(max-width: 900px) 100vw, 50vw' })}<span class="frame" aria-hidden="true"></span></figure>`
      : quoteMode
        ? `<blockquote class="feature-quote reveal"><p class="${isArabicQuote ? 'arabic' : ''}"${isArabicQuote ? ' lang="ar" dir="rtl"' : ''}>${esc(quote)}</p>${body && !(lang === 'ar' && isArabicQuote) ? `<p class="q-tr">${esc(body)}</p>` : ''}${tx(sec.note, lang) ? `<cite>${esc(tx(sec.note, lang))}</cite>` : ''}</blockquote>`
        : ''
  }
</div></section>`;
}

/* ---------- Galeries ---------- */
export function photoGrid(list, lang, { limit, cls = '' } = {}) {
  const items = (limit ? list.slice(0, limit) : list).filter((m) => m.url);
  return `<div class="masonry ${cls}" data-gallery>${items
    .map((m, i) => {
      const cap = tx(m.caption, lang) || tx(m.title, lang);
      return `<a class="m-item reveal${m.tall ? ' tall' : ''}" href="${esc(img(m.url, 2000))}" data-lb="image" data-caption="${esc(cap)}" style="--d:${(i % 6) * 60}ms" aria-label="${esc(t('enlarge', lang))} : ${esc(cap)}">${picture(m, lang, { width: 900, sizes: '(max-width: 760px) 50vw, 33vw' })}${cap ? `<span class="m-cap">${esc(cap)}</span>` : ''}</a>`;
    })
    .join('')}</div>`;
}

export function videoGrid(list, lang, { limit } = {}) {
  const items = (limit ? list.slice(0, limit) : list).filter((m) => m.url);
  return `<div class="video-grid" data-gallery>${items
    .map((m, i) => {
      const title = tx(m.title, lang) || tx(m.caption, lang);
      const p = poster(m);
      return `<a class="v-card reveal" href="${esc(m.url)}" data-lb="video" data-poster="${esc(p)}" data-caption="${esc(title)}" style="--d:${(i % 6) * 60}ms" aria-label="${esc(t('play', lang))} : ${esc(title)}">
  <span class="v-thumb">${p ? `<img src="${esc(img(p, 700))}" alt="${esc(tx(m.alt, lang) || title)}" loading="lazy" decoding="async">` : `<video src="${esc(m.url)}#t=0.5" preload="metadata" muted playsinline></video>`}<span class="v-play">${icon('play')}</span>${m.duration ? `<span class="v-dur">${duration(m.duration)}</span>` : ''}</span>
  <span class="v-info"><b>${esc(title)}</b>${tx(m.place, lang) ? `<small>${icon('pin')}${esc(tx(m.place, lang))}</small>` : ''}</span>
</a>`;
    })
    .join('')}</div>`;
}

/** Médias d'un contenu (offre, événement…) : photos et vidéos mélangées. */
export function mediaGallery(list, lang) {
  const items = (list || []).filter((m) => m.url);
  if (!items.length) return '';
  return `<div class="media-grid" data-gallery>${items
    .map((m) => {
      const cap = tx(m.caption, lang) || tx(m.alt, lang);
      if (m.type === 'video') {
        const p = poster(m);
        return `<a class="mg-item video" href="${esc(m.url)}" data-lb="video" data-poster="${esc(p)}" data-caption="${esc(cap)}" aria-label="${esc(t('play', lang))}">${p ? `<img src="${esc(img(p, 800))}" alt="${esc(cap)}" loading="lazy">` : `<video src="${esc(m.url)}#t=0.5" preload="metadata" muted playsinline></video>`}<span class="v-play">${icon('play')}</span></a>`;
      }
      return `<a class="mg-item" href="${esc(img(m.url, 2000))}" data-lb="image" data-caption="${esc(cap)}" aria-label="${esc(t('enlarge', lang))}">${picture(m, lang, { width: 800, sizes: '(max-width: 760px) 50vw, 25vw' })}</a>`;
    })
    .join('')}</div>`;
}

/* ---------- Témoignages, FAQ, CTA ---------- */
export function testimonials(list, lang) {
  if (!list.length) return '';
  return `<div class="testi" data-slider>${sortBy(list)
    .map(
      (x, i) =>
        `<figure class="testi-card reveal" style="--d:${i * 90}ms"><span class="q-mark" aria-hidden="true">“</span><blockquote>${esc(tx(x.text, lang))}</blockquote><figcaption><span class="avatar" aria-hidden="true">${esc(
          (x.name || '?').trim()[0]
        )}</span><span><b>${esc(x.name)}</b>${tx(x.trip, lang) || tx(x.city, lang) ? `<small>${esc([tx(x.trip, lang), tx(x.city, lang)].filter(Boolean).join(' · '))}</small>` : ''}</span></figcaption></figure>`
    )
    .join('')}</div>`;
}

export function faq(list, lang) {
  if (!list.length) return '';
  return `<div class="faq">${sortBy(list)
    .map((f) => `<details class="faq-item reveal"><summary>${esc(tx(f.question, lang))}<span class="faq-ic" aria-hidden="true"></span></summary><div class="faq-a">${paras(tx(f.answer, lang))}</div></details>`)
    .join('')}</div>`;
}

export function ctaBand(sec, lang, data) {
  if (!sec) return '';
  return `<section class="cta-band"><div class="cta-bg" aria-hidden="true"></div><div class="wrap cta-in reveal">${kicker(sec.kicker, lang)}<h2 class="sec-title">${esc(tx(sec.title, lang))}</h2>${
    tx(sec.body, lang) ? `<div class="sec-lead">${paras(tx(sec.body, lang))}</div>` : ''
  }${ctas(sec, lang, data)}</div></section>`;
}

/* ---------- Services ---------- */
// Icônes au choix dans l'administration (champ « Icône » d'un service).
const SERVICE_ICON = Object.fromEntries(['mosque', 'kaaba', 'plane', 'passport', 'hotel', 'users', 'globe', 'shield', 'calendar', 'star', 'heart'].map((k) => [k, k]));
export function serviceCard(s, lang, data) {
  return `<article class="service-card reveal">
  <span class="svc-ic">${icon(SERVICE_ICON[s.icon] || 'globe')}</span>
  <h3><a href="${href(lang, `services/${s.slug}`)}">${esc(tx(s.title, lang))}</a></h3>
  <p>${esc(tx(s.description, lang) || tx(s.summary, lang))}</p>
  ${(s.features || []).length ? checklist(s.features.map((f) => tx(f, lang)), lang, 'small') : ''}
  <dl class="svc-meta">
    ${tx(s.delayValue, lang) ? `<div><dt>${esc(tx(s.delayLabel, lang))}</dt><dd>${esc(tx(s.delayValue, lang))}</dd></div>` : ''}
    <div><dt>${esc(tx(s.priceLabel, lang) || t('from', lang))}</dt><dd>${Number.isFinite(s.price) ? `${money(s.price, lang, data.settings.currency)}${tx(s.note, lang) ? ` <small>· ${esc(tx(s.note, lang))}</small>` : ''}` : esc(t('on_quote', lang))}</dd></div>
  </dl>
  <a class="btn btn-link" href="${href(lang, `services/${s.slug}`)}">${esc(t('read_more', lang))}${icon('arrow', 'ic arrow')}</a>
</article>`;
}

/* ---------- Événements ---------- */
export function eventCard(e, lang) {
  const m = firstImage(e.media);
  const photos = (e.media || []).filter((x) => x.type === 'image').length;
  const videos = (e.media || []).filter((x) => x.type === 'video').length;
  return `<article class="event-card reveal">
  <a class="event-media" href="${href(lang, `evenements/${e.slug}`)}" tabindex="-1" aria-hidden="true">${m ? picture(m, lang, { width: 800, sizes: '(max-width: 760px) 100vw, 33vw', alt: '' }) : '<span class="pattern"></span>'}<span class="badge">${esc(t(`event_type_${e.type}`, lang))}</span></a>
  <div class="event-body">
    ${e.date ? `<p class="offer-meta">${icon('calendar')}${esc(fmtDate(e.date, lang))}${tx(e.location, lang) ? ` · ${esc(tx(e.location, lang))}` : ''}</p>` : ''}
    <h3><a href="${href(lang, `evenements/${e.slug}`)}">${esc(tx(e.title, lang))}</a></h3>
    ${tx(e.excerpt, lang) ? `<p>${esc(tx(e.excerpt, lang))}</p>` : ''}
    <p class="ev-count">${photos ? `${photos} ${esc(t('photos_count', lang))}` : ''}${photos && videos ? ' · ' : ''}${videos ? `${videos} ${esc(t('videos_count', lang))}` : ''}</p>
  </div>
</article>`;
}

/* ---------- Formulaires ---------- */
export function quoteForm(lang, data, { preset = 'oumra', subject = '' } = {}) {
  const types = ['oumra', 'hajj', 'billet', 'visa_qatar', 'visa_dubai', 'ziarra', 'autre'];
  return `<form class="form" data-quote novalidate>
  <div class="field"><label for="q-type">${esc(t('quote_type', lang))}</label><select id="q-type" name="type">${types
    .map((x) => `<option value="${x.replace('_', '-')}"${x === preset ? ' selected' : ''}>${esc(t(`type_${x}`, lang))}</option>`)
    .join('')}</select></div>
  <div class="field-row">
    <div class="field"><label for="q-name">${esc(t('full_name', lang))} *</label><input id="q-name" name="fullName" autocomplete="name" required minlength="2" maxlength="120"></div>
    <div class="field"><label for="q-phone">${esc(t('phone', lang))} *</label><input id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required dir="ltr" placeholder="+221 77 000 00 00"></div>
  </div>
  <div class="field-row">
    <div class="field"><label for="q-trav">${esc(t('persons', lang))}</label><input id="q-trav" name="travelers" type="number" min="1" max="200" value="1"></div>
    <div class="field"><label for="q-period">${esc(t('period', lang))}</label><input id="q-period" name="period" maxlength="120"></div>
  </div>
  <div class="field"><label for="q-email">${esc(t('email', lang))}</label><input id="q-email" name="email" type="email" autocomplete="email" dir="ltr"></div>
  <div class="field"><label for="q-msg">${esc(t('message', lang))}</label><textarea id="q-msg" name="message" rows="4" maxlength="3000"></textarea></div>
  <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  ${subject ? `<input type="hidden" name="subject" value="${esc(subject)}">` : ''}
  <button class="btn btn-gold btn-block" type="submit">${icon('whatsapp')}${esc(t('send_whatsapp', lang))}</button>
  <p class="form-msg" role="status" aria-live="polite"></p>
</form>`;
}

export function bookingForm(o, lang, data) {
  const pkgs = sortBy(o.packages).filter((p) => p.active !== false);
  return `<form class="form booking" data-booking data-offer="${esc(o._id)}" data-currency="${esc(data.settings.currency)}" data-deposit="${Number.isFinite(o.depositPercent) ? o.depositPercent : data.settings.depositPercent ?? 30}" novalidate>
  <fieldset class="pkg-choice"><legend>${esc(t('choose_package', lang))}</legend>${pkgs
    .map(
      (p, i) => `<label class="pkg${p.soldOut ? ' is-out' : ''}"><input type="radio" name="packageId" value="${esc(p._id)}" data-price="${p.price}"${(p.highlighted || i === 0) && !p.soldOut ? ' checked' : ''}${p.soldOut ? ' disabled' : ''}><span class="pkg-in"><b>${esc(tx(p.name, lang))}</b><small>${esc(tx(p.description, lang) || tx(p.board, lang))}</small><em>${money(p.price, lang, data.settings.currency)}</em>${
        `<small class="pkg-seats" data-pkg-seats="${esc(p._id)}">${p.soldOut ? esc(t('sold_out', lang)) : p.seatsLeft != null ? `${p.seatsLeft} ${esc(t('seats_left', lang))}` : ''}</small>`
      }</span></label>`
    )
    .join('')}</fieldset>
  <div class="field-row">
    <div class="field"><label for="b-trav">${esc(t('travelers', lang))} *</label><div class="stepper"><button type="button" data-step="-1" aria-label="-">−</button><input id="b-trav" name="travelersCount" type="number" min="1" max="60" value="1" inputmode="numeric"><button type="button" data-step="1" aria-label="+">+</button></div></div>
    <div class="field"><label for="b-name">${esc(t('full_name', lang))} *</label><input id="b-name" name="fullName" autocomplete="name" required minlength="2" maxlength="120"></div>
  </div>
  <div class="field-row">
    <div class="field"><label for="b-phone">${esc(t('phone', lang))} *</label><input id="b-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required dir="ltr" placeholder="+221 77 000 00 00"></div>
    <div class="field"><label for="b-email">${esc(t('email', lang))}</label><input id="b-email" name="email" type="email" autocomplete="email" dir="ltr"></div>
  </div>
  <div class="field"><label for="b-msg">${esc(t('message', lang))}</label><textarea id="b-msg" name="message" rows="3" maxlength="2000"></textarea></div>
  <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <div class="summary"><div><span>${esc(t('total', lang))}</span><b data-total>—</b></div><div><span>${esc(t('deposit', lang))}</span><b data-deposit-amount>—</b></div></div>
  <button class="btn btn-gold btn-block" type="submit"${o.bookingOpen === false ? ' disabled' : ''}>${icon('whatsapp')}${esc(t('submit_booking', lang))}</button>
  <p class="secure">${icon('shield')}${esc(t('secure_note', lang))}</p>
  <p class="form-msg" role="status" aria-live="polite"></p>
</form>`;
}

export function trackForm(lang) {
  return `<form class="form track" data-track novalidate>
  <div class="field"><label for="t-ref">${esc(t('reference', lang))} *</label><input id="t-ref" name="reference" required dir="ltr" autocapitalize="characters" placeholder="ABV-2027-0042" maxlength="30"></div>
  <div class="field"><label for="t-phone">${esc(t('phone', lang))} *</label><input id="t-phone" name="phone" type="tel" inputmode="tel" required dir="ltr" placeholder="+221 77 000 00 00"></div>
  <button class="btn btn-gold btn-block" type="submit">${icon('search')}${esc(t('track_btn', lang))}</button>
  <p class="form-msg" role="status" aria-live="polite"></p>
</form>
<div class="track-result" data-track-result hidden></div>`;
}

export function appShare(sec, lang) {
  return `<div class="app-card reveal">
  <span class="card-ic">${icon('download')}</span>
  <div><h3>${esc(tx(sec?.title, lang) || t('install_app', lang))}</h3>${tx(sec?.body, lang) ? `<p>${esc(tx(sec.body, lang))}</p>` : ''}
  <div class="ctas"><button type="button" class="btn btn-gold btn-sm" data-install>${icon('download')}<span>${esc(t('install_app', lang))}</span></button><button type="button" class="btn btn-line-dark btn-sm" data-copy>${icon('copy')}${esc(t('copy_link', lang))}</button><button type="button" class="btn btn-line-dark btn-sm" data-share>${icon('share')}${esc(t('share', lang))}</button></div>
  <p class="app-help" data-app-help hidden></p></div>
</div>`;
}

const waDisplay = (n) => {
  const d = digits(n);
  if (!d) return '';
  const m = d.match(/^221(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+221 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : `+${d}`;
};

export function contactCards(data, lang) {
  const s = data.settings;
  const wa = waLink(data, lang);
  const phone = s.phones?.[0]?.number;
  const tel = digits(phone);
  return `<div class="contact-cards">
  <a class="c-card reveal" href="https://www.openstreetmap.org/?mlat=${s.map?.lat}&mlon=${s.map?.lng}#map=17/${s.map?.lat}/${s.map?.lng}" target="_blank" rel="noopener">${icon('pin')}<span><small>${esc(t('address', lang))}</small><b>${esc(tx(s.address, lang))}</b></span></a>
  ${phone ? `<a class="c-card reveal" href="tel:${tel.length === 9 ? `+221${tel}` : `+${tel}`}">${icon('phone')}<span><small>${esc(t('phone_label', lang))}</small><b dir="ltr">${esc(phone)}</b></span></a>` : ''}
  ${wa ? `<a class="c-card reveal" href="${esc(wa)}" target="_blank" rel="noopener">${icon('whatsapp')}<span><small>WhatsApp</small><b dir="ltr">${esc(waDisplay(s.whatsappNumber) || t('whatsapp', lang))}</b></span></a>` : ''}
  ${s.email ? `<a class="c-card reveal" href="mailto:${esc(s.email)}">${icon('mail')}<span><small>${esc(t('email_label', lang))}</small><b>${esc(s.email)}</b></span></a>` : ''}
  ${tx(s.hours, lang) ? `<div class="c-card reveal">${icon('clock')}<span><small>${esc(t('hours', lang))}</small><b>${esc(tx(s.hours, lang)).replace(/\n/g, '<br>')}</b></span></div>` : ''}
</div>`;
}

export const included = (o, lang) =>
  `<div class="incl-grid">${(o.included || []).length ? `<div class="incl reveal"><h3>${icon('check')}${esc(t('included', lang))}</h3>${checklist(o.included.map((x) => tx(x, lang)), lang)}</div>` : ''}${
    (o.excluded || []).length ? `<div class="incl excl reveal"><h3>${icon('x')}${esc(t('not_included', lang))}</h3><ul class="checklist minus">${o.excluded.map((x) => `<li>${icon('x')}<span>${esc(tx(x, lang))}</span></li>`).join('')}</ul></div>` : ''
  }</div>`;

export { lines };
