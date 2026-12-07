// Productkaarten, categorieblokken en de collectiepagina (filteren, sorteren, zoeken).
import {
  escapeHTML, icon, formatPrice, productUrl, categoryById, responsiveImg,
  createFocusTrap, lockScroll, unlockScroll, showOverlay, hideOverlay,
} from './utils.js';
import { matchesQuery } from './search.js';
import { observeReveal, applyStagger } from './animations.js';
import { updateActiveNav } from './navigation.js';

export function productCard(product, categories, { headingLevel = 3, lazy = true } = {}) {
  const cat = categoryById(categories, product.category);
  const url = productUrl(product);
  const available = product.available !== false;
  const h = `h${headingLevel}`;
  return `
    <article class="product-card" data-accent="${escapeHTML(cat?.accent || 'yellow')}" data-reveal>
      <div class="product-card-visual">
        <a class="product-card-media" href="${url}" tabindex="-1" aria-hidden="true">
          <img ${responsiveImg(product.images?.[0], { widths: [512, 1024], sizes: '(max-width: 560px) 100vw, (max-width: 1180px) 50vw, 25vw' })} alt="" width="1024" height="1024" ${lazy ? 'loading="lazy"' : ''} decoding="async">
        </a>
        ${available ? `<button class="product-card-quick" type="button" data-add-to-cart="${escapeHTML(product.id)}" aria-label="${escapeHTML(product.name)} toevoegen aan winkelwagen">${icon('bag-plus')}</button>` : ''}
      </div>
      <div class="product-card-body">
        <span class="product-card-cat">${escapeHTML(cat?.name || '')}</span>
        <${h} class="product-card-title"><a href="${url}">${escapeHTML(product.name)}</a></${h}>
        <p class="product-card-desc">${escapeHTML(product.shortDescription || '')}</p>
        <div class="product-card-foot">
          <span class="product-card-price">${formatPrice(product.price)}</span>
          <div class="product-card-actions">
            <a class="text-btn" href="${url}">Details</a>
            ${available
              ? `<button class="text-btn text-btn--primary" type="button" data-add-to-cart="${escapeHTML(product.id)}">+ In winkelwagen</button>`
              : '<span class="text-btn" aria-disabled="true">Binnenkort</span>'}
          </div>
        </div>
      </div>
    </article>`;
}

export function renderFeatured({ products, categories }) {
  const grid = document.querySelector('[data-featured-grid]');
  if (!grid) return;
  const featured = products.filter((p) => p.featured);
  grid.innerHTML = (featured.length ? featured : products).slice(0, 8).map((p) => productCard(p, categories)).join('');
  applyStagger(grid.parentElement);
  observeReveal(grid);
}

export function renderCategoryCards({ products, categories }) {
  const grid = document.querySelector('[data-categories-grid]');
  if (!grid) return;
  grid.innerHTML = categories.map((c) => {
    const count = products.filter((p) => p.category === c.id).length;
    return `
      <a class="cat-card" data-accent="${escapeHTML(c.accent || 'yellow')}" href="sportpakketten.html?categorie=${encodeURIComponent(c.id)}" data-reveal>
        <img ${responsiveImg(c.image, { widths: [600, 1024], sizes: '(max-width: 720px) 100vw, 50vw' })} alt="" width="1024" height="1280" loading="lazy" decoding="async">
        <span class="cat-card-slash" aria-hidden="true"></span>
        <div class="cat-card-body">
          <p class="eyebrow cat-card-label">${escapeHTML(c.tagline || '')}</p>
          <h3 class="display">${escapeHTML(c.label || c.name)}</h3>
          <p>${escapeHTML(c.description || '')}</p>
          <span class="link-arrow"><span>Bekijk ${escapeHTML(c.name.toLowerCase())} · ${count} ${count === 1 ? 'pakket' : 'pakketten'}</span> ${icon('arrow-right')}</span>
        </div>
      </a>`;
  }).join('');
  applyStagger(grid.parentElement);
  observeReveal(grid);
}

/* ==========================================================================
   Collectiepagina
   ========================================================================== */
const SORTS = {
  featured: { label: 'Aanbevolen', fn: (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) },
  'price-asc': { label: 'Prijs: laag naar hoog', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Prijs: hoog naar laag', fn: (a, b) => b.price - a.price },
  'name-asc': { label: 'Naam: A–Z', fn: (a, b) => a.name.localeCompare(b.name, 'nl') },
  'name-desc': { label: 'Naam: Z–A', fn: (a, b) => b.name.localeCompare(a.name, 'nl') },
};

export function initShop({ products, categories }) {
  const root = document.querySelector('[data-shop]');
  if (!root) return;

  const prices = products.map((p) => p.price);
  const priceMin = Math.floor(Math.min(...prices) / 5) * 5;
  const priceMax = Math.ceil(Math.max(...prices) / 5) * 5;

  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q') || '',
    cats: new Set((params.get('categorie') || '').split(',').filter((id) => categories.some((c) => c.id === id))),
    max: Math.min(priceMax, Number(params.get('max')) || priceMax),
    sort: SORTS[params.get('sort')] ? params.get('sort') : 'featured',
  };

  const el = {
    filters: root.querySelector('[data-filters]'),
    grid: root.querySelector('[data-shop-grid]'),
    count: root.querySelector('[data-result-count]'),
    chips: root.querySelector('[data-active-chips]'),
    search: root.querySelector('[data-shop-search]'),
    sort: root.querySelector('[data-shop-sort]'),
    catList: root.querySelector('[data-cat-filters]'),
    range: root.querySelector('[data-price-range]'),
    rangeOut: root.querySelector('[data-price-output]'),
    rangeScale: root.querySelector('[data-price-scale]'),
    clear: root.querySelectorAll('[data-clear-filters]'),
    toggle: root.querySelector('[data-filters-toggle]'),
    title: document.querySelector('[data-shop-title]'),
    intro: document.querySelector('[data-shop-intro]'),
  };

  // Opbouw van de filters.
  el.catList.innerHTML = categories.map((c) => `
    <li><label class="check">
      <input type="checkbox" value="${escapeHTML(c.id)}" ${state.cats.has(c.id) ? 'checked' : ''}>
      <span class="check-box">${icon('check')}</span>${escapeHTML(c.name)}
      <span class="check-count">${products.filter((p) => p.category === c.id).length}</span>
    </label></li>`).join('');
  el.sort.innerHTML = Object.entries(SORTS).map(([key, s]) => `<option value="${key}" ${key === state.sort ? 'selected' : ''}>${s.label}</option>`).join('');
  Object.assign(el.range, { min: priceMin, max: priceMax, step: 5, value: state.max });
  el.rangeScale.innerHTML = `<span>${formatPrice(priceMin)}</span><span>${formatPrice(priceMax)}</span>`;
  el.search.value = state.q;

  function isFiltered() {
    return Boolean(state.q || state.cats.size || state.max < priceMax);
  }

  function syncUrl() {
    const p = new URLSearchParams();
    if (state.cats.size) p.set('categorie', [...state.cats].join(','));
    if (state.q) p.set('q', state.q);
    if (state.max < priceMax) p.set('max', String(state.max));
    if (state.sort !== 'featured') p.set('sort', state.sort);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
    updateActiveNav();
  }

  function updateHeading() {
    if (!el.title) return;
    const only = state.cats.size === 1 ? categoryById(categories, [...state.cats][0]) : null;
    el.title.textContent = only ? only.name : 'Sportpakketten';
    if (el.intro) el.intro.textContent = only ? only.description : 'Complete pakketten, samengesteld voor jouw start. Kies je sport, vergelijk de pakketten en ga van start.';
    document.title = `${only ? `${only.name} sportpakketten` : 'Sportpakketten'} — GetSet`;
    updateBanner(only);
  }

  // Fotografische header voor een enkele sport (alleen als de categorie een banner heeft).
  const hero = document.querySelector('[data-shop-hero]');
  const bannerImg = document.querySelector('[data-shop-banner]');
  function updateBanner(cat) {
    if (!hero || !bannerImg) return;
    const show = Boolean(cat?.banner);
    hero.classList.toggle('page-hero--banner', show);
    hero.dataset.accent = cat?.accent || '';
    bannerImg.hidden = !show;
    if (!show) return;
    const sm = cat.banner.replace(/\.webp$/i, '-sm.webp');
    if (bannerImg.getAttribute('src') !== cat.banner) {
      bannerImg.srcset = `${sm} 900w, ${cat.banner} 1792w`;
      bannerImg.src = cat.banner;
      bannerImg.alt = cat.bannerAlt || '';
    }
  }

  function renderChips() {
    const chips = [];
    state.cats.forEach((id) => chips.push({ type: 'cat', id, label: categoryById(categories, id)?.name }));
    if (state.q) chips.push({ type: 'q', label: `“${state.q}”` });
    if (state.max < priceMax) chips.push({ type: 'max', label: `Tot ${formatPrice(state.max)}` });
    el.chips.innerHTML = chips.map((c) => `<button type="button" class="chip" data-chip="${c.type}" data-id="${escapeHTML(c.id || '')}" aria-label="Filter ${escapeHTML(c.label)} verwijderen">${escapeHTML(c.label)} ${icon('close')}</button>`).join('');
  }

  function render() {
    const result = products
      .filter((p) => !state.cats.size || state.cats.has(p.category))
      .filter((p) => p.price <= state.max)
      .filter((p) => matchesQuery(p, state.q, categories))
      .sort(SORTS[state.sort].fn);

    el.count.innerHTML = `<strong>${result.length}</strong> ${result.length === 1 ? 'pakket' : 'pakketten'} gevonden`;
    el.rangeOut.textContent = state.max >= priceMax ? 'Alle prijzen' : `Tot ${formatPrice(state.max)}`;
    el.clear.forEach((b) => { b.hidden = !isFiltered(); });

    el.grid.innerHTML = result.length
      ? result.map((p) => productCard(p, categories, { headingLevel: 2 })).join('')
      : `<div class="empty-state">
          <p class="display">Niets gevonden.</p>
          <p>Er zijn geen pakketten die aan je zoekopdracht of filters voldoen. Pas je filters aan of bekijk alle pakketten.</p>
          <button type="button" class="btn" data-clear-filters>Filters wissen ${icon('arrow-right')}</button>
        </div>`;
    el.grid.querySelectorAll('[data-reveal]').forEach((card, i) => card.style.setProperty('--delay', `${Math.min(i, 8) * 60}ms`));
    observeReveal(el.grid);
    renderChips();
    updateHeading();
    syncUrl();
  }

  function clearAll() {
    state.q = '';
    state.cats.clear();
    state.max = priceMax;
    el.search.value = '';
    el.range.value = priceMax;
    el.catList.querySelectorAll('input').forEach((i) => { i.checked = false; });
    render();
  }

  // Events
  let searchTimer;
  el.search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = el.search.value.trim(); render(); }, 160);
  });
  el.search.closest('form')?.addEventListener('submit', (e) => { e.preventDefault(); state.q = el.search.value.trim(); render(); });
  el.catList.addEventListener('change', (e) => {
    const input = e.target;
    if (input.checked) state.cats.add(input.value); else state.cats.delete(input.value);
    render();
  });
  el.range.addEventListener('input', () => { state.max = Number(el.range.value); render(); });
  el.sort.addEventListener('change', () => { state.sort = el.sort.value; render(); });
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-clear-filters]')) { clearAll(); return; }
    const chip = e.target.closest('[data-chip]');
    if (!chip) return;
    if (chip.dataset.chip === 'cat') {
      state.cats.delete(chip.dataset.id);
      const box = el.catList.querySelector(`input[value="${CSS.escape(chip.dataset.id)}"]`);
      if (box) box.checked = false;
    } else if (chip.dataset.chip === 'q') { state.q = ''; el.search.value = ''; }
    else if (chip.dataset.chip === 'max') { state.max = priceMax; el.range.value = priceMax; }
    render();
  });

  // Filters als paneel op kleine schermen.
  const trap = createFocusTrap(el.filters, closeFilters);
  function openFilters() {
    el.filters.classList.add('is-open');
    el.toggle.setAttribute('aria-expanded', 'true');
    showOverlay(closeFilters);
    lockScroll();
    trap.activate(el.filters.querySelector('[data-filters-close]'));
  }
  function closeFilters() {
    if (!el.filters.classList.contains('is-open')) return;
    el.filters.classList.remove('is-open');
    el.toggle.setAttribute('aria-expanded', 'false');
    hideOverlay();
    unlockScroll();
    trap.deactivate();
  }
  el.toggle.addEventListener('click', openFilters);
  el.filters.querySelectorAll('[data-filters-close]').forEach((b) => b.addEventListener('click', closeFilters));
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) closeFilters(); });

  render();
}
