# AL AMINE BFS VOYAGES — site public

Site de l'agence (www.alaminebfsservices.com), en **français, anglais et arabe**.

Les pages sont générées en HTML statique à partir de l'API
(`https://api.alaminebfsservices.com`, dépôt `AL-AMINE-BFS-VOYAGES-Backend`) :
tout ce qui est modifié dans l'espace d'administration apparaît sur le site
à la construction suivante. Si l'API ne répond pas, la construction utilise
la copie de secours `site/data/snapshot.json`, et le site reste complet.

## Structure

```
site/
  build.mjs           construction du site → dist/
  lib/                gabarits (mise en page, blocs, pages, SEO, traductions de l'interface)
  static/app.css      design (émeraude et or, Times New Roman, RTL pour l'arabe)
  static/app.js       interactions : menu, animations, globe 3D, visionneuse,
                      réservation, devis, suivi de dossier, application (PWA)
  static/sw.js        service worker (version changée à chaque construction)
  data/snapshot.json  copie de secours des contenus
assets/               photos, icônes, vidéos et affiches (chemins conservés)
vercel.json           construction, redirections des anciennes adresses, en-têtes
```

Aucune dépendance npm : Node 24 suffit.

## Construire en local

```bash
node site/build.mjs              # contenus de l'API (copie de secours si injoignable)
OFFLINE=1 node site/build.mjs    # copie de secours uniquement
npx serve dist                   # aperçu
```

## Variables (Vercel → Settings → Environment Variables)

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `API_URL` | adresse de l'API | `https://api.alaminebfsservices.com` |
| `API_FALLBACK_URL` | adresse de secours de l'API | adresse Render |
| `SITE_URL` | adresse publique du site | `https://www.alaminebfsservices.com` |
| `GOOGLE_SITE_VERIFICATION` | code de validation Google Search Console | — |
| `OFFLINE` | `1` pour ignorer l'API | — |

## Pages

`/fr/`, `/en/`, `/ar/` puis, dans chaque langue : `oumra`, `hajj`, `offres`
(et une page par offre avec réservation), `services` (et une page par service
avec demande de devis), `evenements`, `photos`, `videos`, `agence`, `contact`,
`suivi`, `mentions-legales`.

Les anciennes adresses (`/omra.html`, `/contact.html`, …) redirigent vers les
nouvelles. La racine `/` redirige vers la langue du navigateur.

## Réservation et paiement

Aucun paiement en ligne. Le formulaire enregistre la réservation dans l'API
(référence `ABV-AAAA-NNNN`), puis ouvre WhatsApp avec un message prérempli
vers le numéro défini dans l'administration. Le client suit ensuite son
dossier sur `/suivi/` avec sa référence et son téléphone.

## SEO

Balises title et description par page et par langue, `canonical`, `hreflang`
(+ `x-default`), Open Graph et Twitter, données structurées (TravelAgency,
TouristTrip et Offer, Service, Event, FAQPage, BreadcrumbList, VideoObject,
ImageGallery), `sitemap.xml` avec les variantes de langue, `robots.txt`.
