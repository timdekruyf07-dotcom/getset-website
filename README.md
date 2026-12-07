# GetSet — officiële website en webshop

**GET READY. GET STARTED.**

Statische website en demonstratiewebshop voor GetSet, het merk dat complete sportpakketten samenstelt. Gebouwd met HTML, CSS en JavaScript (ES-modules), zonder frameworks of betaalde diensten, en gehost via GitHub Pages.

Live (na activeren van Pages): https://timdekruyf07-dotcom.github.io/getset-website/

---

## Pagina's

| Bestand | Inhoud |
|---|---|
| `index.html` | Homepage: hero, USP's, sportcategorieën, uitgelichte pakketten, concept, 3 stappen, brand statement, FAQ |
| `sportpakketten.html` | Collectie met zoeken, filter op sport en prijs, sorteren, actieve filters, lege weergave |
| `product.html?id=…` | Dynamische productpagina (galerij, inhoud, aantal, "voor wie", gerelateerde pakketten) |
| `checkout.html` | Demonstratie-checkout met formuliervalidatie |
| `over-ons.html` | Merkverhaal, missie, visie, merkwaarden, concept, toekomst |
| `contact.html` | Contactformulier (demonstratie, later te koppelen) |
| `privacy.html`, `verzending-retourneren.html` | Voorlopige informatiepagina's |
| `404.html` | Foutpagina, werkt ook op diepere paden |

Header, footer, winkelwagenpaneel en zoekpaneel worden door JavaScript opgebouwd, zodat ze op één plek staan (`js/navigation.js`, `js/cart.js`, `js/search.js`).

## Bestandsstructuur

```
css/        variables.css (huisstijl), style.css (layout + secties), components.css,
            animations.css, responsive.css
js/         main.js (startpunt), utils.js (gedeelde helpers), navigation.js, products.js,
            product-detail.js, cart.js, checkout.js, forms.js, search.js, animations.js
data/       products.json, categories.json, settings.json
assets/     logo/, icons/ (sprite.svg, favicon.svg), images/ (hero, products, categories, lifestyle)
```

Afwijkingen van de voorgestelde structuur: `js/utils.js` (gedeelde functies, voorkomt dubbele code), `js/forms.js` (validatie gedeeld door checkout en contact) en twee informatiepagina's waar de footer naar linkt. Er is geen `assets/fonts/`, omdat de lettertypen (Barlow Condensed en Inter) via Google Fonts worden geladen.

---

## Producten beheren

Alle producten staan in **`data/products.json`**. Een nieuw product toevoegen = een nieuw blok toevoegen; het verschijnt dan automatisch in de webshop, het zoeken, de filters en (als `featured: true`) op de homepage.

```json
{
  "id": "padel-starter-pack",          // uniek, alleen kleine letters en streepjes (komt in de URL)
  "slug": "padel-starter-pack",
  "name": "Padel Starter Pack",
  "category": "padel",                 // moet overeenkomen met een id in categories.json
  "price": 49.95,                      // getal, punt als decimaalteken
  "shortDescription": "…",             // op productkaarten
  "description": "…",                  // op de productpagina
  "images": ["assets/images/products/padel-starter-pack.svg", "…"],
  "contents": ["Padelracket", "Padelballen"],
  "audience": "Voor wie het pakket bedoeld is",
  "available": true,                   // false = "Binnenkort", niet bestelbaar
  "featured": true,                    // tonen op de homepage
  "sortOrder": 1                       // volgorde bij "Aanbevolen"
}
```

(De `//`-opmerkingen hierboven zijn uitleg; zet ze niet in het JSON-bestand.)

**Nieuwe sport toevoegen:** voeg een blok toe aan `data/categories.json` (`id`, `name`, `label`, `tagline`, `description`, `image`, `accent` = `yellow` of `turquoise`, `sortOrder`). De sport verschijnt automatisch in het menu, de footer, de filters en het categorieblok op de homepage. Let op: elke categorie krijgt een menu-item; bij veel sporten is het verstandig het menu aan te passen in `js/navigation.js` (`navItems`).

**Bedrijfsgegevens:** `data/settings.json`. Vul hier later in:
- `logo` – pad naar het logo (zie hieronder)
- `contact.email` – verschijnt dan op de contactpagina en in de footer
- `social.instagram` / `social.tiktok` – volledige URL; zolang leeg staat er "binnenkort"
- `forms.contactEndpoint` – URL van een formulierdienst (bijv. Formspree); daarna verstuurt het contactformulier echt

Na het opslaan en pushen naar `main` wordt de website automatisch opnieuw gepubliceerd.

---

## Afbeeldingen

De bijgevoegde afbeeldingen (logo, flyer, productfoto) waren niet beschikbaar tijdens de bouw. Daarom staan er **tijdelijke, merkgebonden SVG-placeholders** in de site (met de tekst "AFBEELDING VOLGT"). Er zijn geen kapotte afbeeldingen of verwijzingen naar niet-bestaande bestanden.

### Logo
1. Upload het definitieve logo als `assets/logo/getset-logo.png`.
2. Zet in `data/settings.json`: `"logo": "assets/logo/getset-logo.png"`.

Tot die tijd staat "GETSET" als tekst in de header en footer. Het logo zelf is niet nagemaakt of aangepast. De favicon (`assets/icons/favicon.svg`) is een neutraal merkaccent; vervang hem gerust door een versie van het logo.

### Benodigde foto's

| Bestand (aanbevolen) | Gebruikt in | Aanbevolen formaat | Placeholder nu |
|---|---|---|---|
| `assets/images/hero/hero-getset.webp` | Hero homepage (productfoto geopend pakket) | 2000 × 1400 | `hero/hero-getset.svg` |
| `assets/images/categories/category-padel.webp` | Categorieblok + galerij | 1200 × 1500 (4:5) | `categories/category-padel.svg` |
| `assets/images/categories/category-running.webp` | Categorieblok + galerij | 1200 × 1500 (4:5) | `categories/category-running.svg` |
| `assets/images/lifestyle/lifestyle-padel.webp` | Concept-sectie, Over ons, galerij | 1200 × 1500 (4:5) | `lifestyle/lifestyle-padel.svg` |
| `assets/images/lifestyle/lifestyle-running.webp` | Over ons, galerij | 1500 × 1200 (5:4) | `lifestyle/lifestyle-running.svg` |
| `assets/images/lifestyle/brand-statement.webp` | Brand statement (fullscreen) | 2400 × 1500 | `lifestyle/brand-statement.svg` |
| `assets/images/products/padel-starter-pack.webp` | Productkaart, productpagina | 1200 × 1200 (1:1) | `products/padel-starter-pack.svg` |
| `assets/images/products/padel-pro-pack.webp` | idem | 1200 × 1200 | `products/padel-pro-pack.svg` |
| `assets/images/products/running-starter-pack.webp` | idem | 1200 × 1200 | `products/running-starter-pack.svg` |
| `assets/images/products/running-performance-pack.webp` | idem | 1200 × 1200 | `products/running-performance-pack.svg` |

**Vervangen:** upload de `.webp` en pas het pad aan:
- productfoto's en galerij → `images` in `data/products.json`
- categoriefoto's → `image` in `data/categories.json`
- hero, concept, brand statement en Over ons → het `src`-attribuut in `index.html` / `over-ons.html`

Tip: comprimeer foto's (bijv. via squoosh.app) tot ongeveer 150–300 kB per stuk.

---

## Publiceren met GitHub Pages (eenmalig)

1. Ga naar de repository op GitHub → **Settings** → **Pages**.
2. Kies bij **Build and deployment → Source** voor **Deploy from a branch**.
3. Kies bij **Branch** voor `main` en map `/ (root)` en klik op **Save**.
4. Na een tot twee minuten staat de site op `https://timdekruyf07-dotcom.github.io/getset-website/` (de status zie je bovenaan dezelfde pagina en onder het tabblad **Actions**).

Daarna wordt elke push naar `main` automatisch opnieuw gepubliceerd. Het bestand `.nojekyll` zorgt dat GitHub de bestanden ongewijzigd serveert. Controleer na het aanpassen van een JSON-bestand of het nog geldig is (bijv. via jsonlint.com); een tikfout laat de producten niet laden.

**Eigen domein later:** Settings → Pages → Custom domain. Alle paden zijn relatief, dus er hoeft niets aan de code te veranderen.

**Lokaal bekijken:** de site laadt JSON via `fetch`, dus open hem via een lokale server, niet door het HTML-bestand te dubbelklikken. Bijvoorbeeld: `python3 -m http.server` in de projectmap en daarna `http://localhost:8000`.

---

## Wat is (nog) demonstratie

- **Checkout:** valideert de gegevens en toont een bevestiging, maar er wordt niets betaald, verzonden of opgeslagen. Een betaalprovider (Mollie, Stripe) koppel je in `js/checkout.js` via de functie `submitOrder()`. Daarvoor is een kleine serverless functie nodig (bijv. Netlify/Vercel/Cloudflare), omdat GitHub Pages alleen statische bestanden host.
- **Contactformulier:** verstuurt pas echt als `forms.contactEndpoint` is ingevuld.
- **Verzendkosten:** staan op "nog niet vastgesteld"; de berekening staat klaar in `getCart()` in `js/cart.js`.
- **Producten en prijzen:** voorlopige demonstratiegegevens.
- **Privacy- en verzendpagina:** voorlopige tekst zonder beloften over levertijden of retouren.

## Techniek in het kort

- Winkelwagen in `localStorage` (`getset:cart:v1`), synchroon tussen pagina's en tabbladen, bedragen in centen berekend.
- Animaties met CSS en `IntersectionObserver`; alleen `transform`/`opacity`; volledig uitgeschakeld bij `prefers-reduced-motion`.
- Toegankelijk: skiplink, zichtbare focus, toetsenbordbediening, focus binnen panelen, Escape sluit panelen, aria-attributen op menu, accordion en winkelwagen.
- Geen externe JavaScript-bibliotheken. Enige externe bron: Google Fonts (overweeg later zelf hosten in verband met privacy).

## Getest

Lokaal getest met Playwright (Chromium) onder het pad `/getset-website/`, op 360, 390, 768, 1024, 1440 en 1920 px: geen consolefouten, geen kapotte afbeeldingen, geen horizontale overflow. Functioneel getest: navigatie, mobiel menu, zoeken, filters, sorteren, lege weergave, productpagina's, winkelwagen (toevoegen, aantallen, verwijderen, totalen, localStorage tussen pagina's), checkout- en contactvalidatie, 404 op diepere paden en reduced motion. Lighthouse is niet gemeten.

## Mogelijke uitbreidingen

Meer sporten en pakketten (alleen JSON), losse accessoires (nieuwe categorie of `type`-veld), productvarianten, voorraad, kortingscodes, verzendkosten, betaalprovider, orderbevestiging per e-mail, klantaccounts, een CMS (bijv. Decap CMS dat `data/*.json` bewerkt) en meertaligheid.
