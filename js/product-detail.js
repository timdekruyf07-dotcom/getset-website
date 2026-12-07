// Dynamische productdetailpagina: product.html?id=<product-id>
import { escapeHTML, icon, formatPrice, categoryById, responsiveImg, thumbSrc } from './utils.js';
import { addToCart } from './cart.js';
import { productCard } from './products.js';
import { observeReveal } from './animations.js';
import { updateActiveNav } from './navigation.js';

function setMeta(name, content) {
  document.querySelector(`meta[name="${name}"]`)?.setAttribute('content', content);
  document.querySelector(`meta[property="og:${name === 'description' ? 'description' : name}"]`)?.setAttribute('content', content);
}

function renderNotFound(root) {
  document.title = 'Pakket niet gevonden — GetSet';
  root.innerHTML = `
    <div class="empty-state">
      <p class="display">Pakket niet gevonden.</p>
      <p>Dit sportpakket bestaat niet (meer) of de link is onvolledig.</p>
      <a class="btn" href="sportpakketten.html">Bekijk alle pakketten ${icon('arrow-right')}</a>
    </div>`;
}

export function initProductDetail({ products, categories }) {
  const root = document.querySelector('[data-pdp]');
  if (!root) return;
  const id = new URLSearchParams(location.search).get('id');
  const product = products.find((p) => p.id === id || p.slug === id);
  if (!product) { renderNotFound(root); return; }

  const cat = categoryById(categories, product.category);
  const images = product.images?.length ? product.images : [];
  const available = product.available !== false;
  document.body.dataset.category = product.category;
  updateActiveNav();

  document.title = `${product.name} — GetSet`;
  setMeta('description', `${product.shortDescription} ${product.name} van GetSet: ${product.contents.join(', ')}.`);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', `${product.name} — GetSet`);

  const crumb = document.querySelector('[data-breadcrumb-current]');
  if (crumb) crumb.textContent = product.name;
  const crumbCat = document.querySelector('[data-breadcrumb-cat]');
  if (crumbCat && cat) { crumbCat.textContent = cat.name; crumbCat.href = `sportpakketten.html?categorie=${encodeURIComponent(cat.id)}`; }

  root.innerHTML = `
    <div class="pdp">
      <div class="pdp-gallery" data-reveal="fade">
        <div class="gallery-main">
          <img ${responsiveImg(images[0], { widths: [512, 1024], sizes: '(max-width: 960px) 100vw, 55vw' })} alt="${escapeHTML(product.imageAlts?.[0] || product.name)}" width="1024" height="1024" fetchpriority="high" data-gallery-main>
        </div>
        ${images.length > 1 ? `
        <div class="gallery-thumbs" role="group" aria-label="Productafbeeldingen">
          ${images.map((src, i) => `
            <button type="button" class="gallery-thumb" data-gallery-thumb="${i}" aria-label="Toon afbeelding ${i + 1} van ${images.length}" ${i === 0 ? 'aria-current="true"' : ''}>
              <img src="${escapeHTML(thumbSrc(src))}" alt="" width="200" height="200" loading="lazy">
            </button>`).join('')}
        </div>` : ''}
      </div>

      <div class="pdp-info">
        <p class="eyebrow pdp-cat ${cat?.accent === 'turquoise' ? 'eyebrow--turq' : ''}">${escapeHTML(cat?.name || '')} · Sportpakket</p>
        <h1 class="display pdp-title">${escapeHTML(product.name)}</h1>
        <p class="pdp-price">${formatPrice(product.price)}</p>
        <p class="pdp-desc">${escapeHTML(product.description)}</p>

        <div class="pdp-block">
          <h2>Inhoud van het pakket</h2>
          <ul class="pdp-contents">${product.contents.map((c) => `<li>${icon('check')}${escapeHTML(c)}</li>`).join('')}</ul>
        </div>

        <div class="pdp-block">
          <h2>Aantal</h2>
          <div class="pdp-buy">
            <div class="qty">
              <button type="button" data-qty-dec aria-label="Aantal verlagen">${icon('minus')}</button>
              <input type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="Aantal" data-qty-input>
              <button type="button" data-qty-inc aria-label="Aantal verhogen">${icon('plus')}</button>
            </div>
            <button type="button" class="btn" data-pdp-add ${available ? '' : 'disabled'}>
              ${available ? `In winkelwagen ${icon('bag-plus')}` : 'Binnenkort beschikbaar'}
            </button>
          </div>
          <p class="pdp-note">Prijzen en pakketsamenstelling zijn voorlopig. Bestellen gebeurt nu als demonstratie.</p>
        </div>

        <div class="pdp-block">
          <h2>Voor wie is dit pakket?</h2>
          <p class="pdp-audience">${escapeHTML(product.audience || '')}</p>
        </div>
      </div>
    </div>`;

  // Galerij
  const main = root.querySelector('[data-gallery-main]');
  root.querySelectorAll('[data-gallery-thumb]').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const i = Number(thumb.dataset.galleryThumb);
      const src = images[i];
      if (/\.webp$/i.test(src)) main.srcset = `${thumbSrc(src)} 512w, ${src} 1024w`;
      else main.removeAttribute('srcset');
      main.src = src;
      main.alt = product.imageAlts?.[i] || product.name;
      main.style.animation = 'none'; void main.offsetWidth; main.style.animation = '';
      root.querySelectorAll('[data-gallery-thumb]').forEach((t) => t.removeAttribute('aria-current'));
      thumb.setAttribute('aria-current', 'true');
    });
  });

  // Aantal
  const qtyInput = root.querySelector('[data-qty-input]');
  const setQty = (v) => { qtyInput.value = String(Math.max(1, Math.min(20, Math.round(Number(v) || 1)))); };
  root.querySelector('[data-qty-dec]').addEventListener('click', () => setQty(Number(qtyInput.value) - 1));
  root.querySelector('[data-qty-inc]').addEventListener('click', () => setQty(Number(qtyInput.value) + 1));
  qtyInput.addEventListener('change', () => setQty(qtyInput.value));
  root.querySelector('[data-pdp-add]').addEventListener('click', () => {
    addToCart(product.id, Number(qtyInput.value));
    setQty(1);
  });

  // Gerelateerde producten: eerst dezelfde sport, daarna overige.
  const related = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.id !== product.id && p.category !== product.category),
  ].slice(0, 3);
  const relatedWrap = document.querySelector('[data-related]');
  if (relatedWrap) {
    if (related.length) {
      relatedWrap.querySelector('[data-related-grid]').innerHTML = related.map((p) => productCard(p, categories)).join('');
      relatedWrap.hidden = false;
    }
  }
  observeReveal(document);
}
