import { SITE_URL, abs, href, img, tx, poster, digits, isoDate } from './core.mjs';
import { HTML_LANG, t } from './ui.mjs';

const AGENCY_ID = `${SITE_URL}/#agence`;

/** Fiche de l'agence pour Google (agence de voyage locale). */
export function agencyLd(data, lang) {
  const s = data.settings;
  const tel = digits(s.phones?.[0]?.number || s.whatsappNumber);
  const socials = Object.values(s.socials || {}).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': AGENCY_ID,
    name: s.agencyName,
    alternateName: s.shortName,
    url: `${SITE_URL}${href(lang)}`,
    logo: abs(s.logo?.url || '/assets/img/photos/logo-al-amine.png'),
    image: abs('/assets/img/photos/tawaf.jpg'),
    description: tx(s.seo?.description, lang),
    telephone: tel ? `+${tel.length === 9 ? `221${tel}` : tel}` : undefined,
    email: s.email || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Rond Point Pompiers-Central Park',
      addressLocality: s.city || 'Dakar',
      addressCountry: 'SN',
    },
    geo: s.map?.lat ? { '@type': 'GeoCoordinates', latitude: s.map.lat, longitude: s.map.lng } : undefined,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '10:00', closes: '16:00' },
    ],
    areaServed: [{ '@type': 'Country', name: 'Senegal' }],
    knowsLanguage: ['fr', 'en', 'ar', 'wo'],
    priceRange: '$$',
    currenciesAccepted: 'XOF',
    paymentAccepted: 'Wave, Orange Money, Cash, Bank transfer',
    sameAs: socials.length ? socials : undefined,
  };
}

export const websiteLd = (data, lang) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#site`,
  name: data.settings.agencyName,
  url: `${SITE_URL}${href(lang)}`,
  inLanguage: HTML_LANG[lang],
  publisher: { '@id': AGENCY_ID },
});

export const breadcrumbLd = (lang, crumbs) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: t('breadcrumb_home', lang), url: href(lang) }, ...crumbs].map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: abs(c.url),
  })),
});

export const faqLd = (faqs, lang) =>
  faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: tx(f.question, lang),
          acceptedAnswer: { '@type': 'Answer', text: tx(f.answer, lang) },
        })),
      }
    : null;

const CURRENCY = (c) => (/fcfa|xof/i.test(c || '') ? 'XOF' : c || 'XOF');

/** Offre de pèlerinage : voyage organisé avec ses prix. */
export function tripLd(o, data, lang) {
  const url = abs(href(lang, `offres/${o.slug}`));
  const images = (o.media || []).filter((m) => m.type === 'image').map((m) => abs(img(m.url, 1200)));
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tx(o.title, lang),
    description: tx(o.summary, lang) || tx(o.description, lang),
    url,
    image: images.length ? images : undefined,
    touristType: o.category === 'hajj' ? 'Hajj' : o.category === 'oumra' ? 'Umrah' : undefined,
    provider: { '@id': AGENCY_ID },
    itinerary: (o.program || []).length
      ? { '@type': 'ItemList', itemListElement: o.program.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: tx(p.title, lang), description: tx(p.text, lang) })) }
      : undefined,
    offers: (o.packages || [])
      .filter((p) => p.active !== false)
      .map((p) => ({
        '@type': 'Offer',
        name: tx(p.name, lang),
        price: p.price,
        priceCurrency: CURRENCY(data.settings.currency),
        availability: p.soldOut || o.status === 'full' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
        url,
        validThrough: o.departureDate ? isoDate(o.departureDate) : undefined,
        seller: { '@id': AGENCY_ID },
      })),
    subjectOf: o.departureDate
      ? {
          '@type': 'Event',
          name: tx(o.title, lang),
          startDate: isoDate(o.departureDate),
          endDate: o.returnDate ? isoDate(o.returnDate) : undefined,
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          location: { '@type': 'Place', name: tx(o.destinations, lang) || 'Mecca', address: { '@type': 'PostalAddress', addressCountry: 'SA' } },
          organizer: { '@id': AGENCY_ID },
        }
      : undefined,
  };
}

export const serviceLd = (s, data, lang) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: tx(s.title, lang),
  description: tx(s.description, lang) || tx(s.summary, lang),
  url: abs(href(lang, `services/${s.slug}`)),
  provider: { '@id': AGENCY_ID },
  areaServed: { '@type': 'Country', name: 'Senegal' },
  offers: Number.isFinite(s.price) ? { '@type': 'Offer', price: s.price, priceCurrency: CURRENCY(data.settings.currency) } : undefined,
});

export function eventLd(e, lang) {
  if (!e.date) return null;
  const images = (e.media || []).filter((m) => m.type === 'image').map((m) => abs(img(m.url, 1200)));
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: tx(e.title, lang),
    description: tx(e.excerpt, lang) || tx(e.body, lang).slice(0, 300),
    startDate: isoDate(e.date),
    endDate: e.endDate ? isoDate(e.endDate) : undefined,
    image: images.length ? images : undefined,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: tx(e.location, lang) || 'Dakar', address: { '@type': 'PostalAddress', addressLocality: tx(e.location, lang) || 'Dakar' } },
    organizer: { '@id': AGENCY_ID },
    url: abs(href(lang, `evenements/${e.slug}`)),
  };
}

export function videosLd(videos, lang, fallbackDate) {
  const items = videos.filter((v) => v.url && poster(v));
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((v, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'VideoObject',
        name: tx(v.title, lang) || tx(v.caption, lang),
        description: tx(v.alt, lang) || tx(v.title, lang),
        thumbnailUrl: abs(img(poster(v), 1200)),
        contentUrl: abs(v.url),
        uploadDate: v.createdAt || fallbackDate,
        duration: v.duration ? `PT${Math.floor(v.duration / 60)}M${Math.round(v.duration % 60)}S` : undefined,
      },
    })),
  };
}

export const galleryLd = (photos, lang, name) =>
  photos.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'ImageGallery',
        name,
        image: photos.slice(0, 30).map((p) => ({ '@type': 'ImageObject', contentUrl: abs(img(p.url, 1600)), caption: tx(p.caption, lang) || tx(p.alt, lang) })),
      }
    : null;
