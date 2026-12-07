// Zoekpaneel in de header en de gedeelde zoekfunctie voor de collectiepagina.
import {
  escapeHTML, icon, normalize, formatPrice, productUrl, categoryById, thumbSrc,
  createFocusTrap, lockScroll, unlockScroll, showOverlay, hideOverlay,
} from './utils.js';

/** Geeft true als een product overeenkomt met de zoekterm (naam, categorie, omschrijving, inhoud). */
export function matchesQuery(product, query, categories = []) {
  const q = normalize(query);
  if (!q) return true;
  const cat = categoryById(categories, product.category);
  const haystack = normalize([
    product.name, product.shortDescription, product.description,
    cat?.name, cat?.label, ...(product.contents || []),
  ].join(' '));
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export function initSearch({ products, categories }) {
  const toggle = document.querySelector('[data-search-toggle]');
  if (!toggle) return;

  const panel = document.createElement('div');
  panel.className = 'search-panel';
  panel.id = 'search-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Zoeken naar sportpakketten');
  panel.innerHTML = `
    <div class="container">
      <form class="search-row" role="search" action="sportpakketten.html">
        ${icon('search')}
        <label class="sr-only" for="site-search">Zoek een sportpakket</label>
        <input id="site-search" name="q" type="search" autocomplete="off" placeholder="Zoek een pakket…" aria-describedby="search-hint" aria-controls="search-results">
        <button class="icon-btn" type="button" data-search-close aria-label="Zoeken sluiten">${icon('close')}</button>
      </form>
      <div class="search-results" id="search-results" aria-live="polite"></div>
      <p class="search-hint" id="search-hint"></p>
    </div>`;
  document.body.appendChild(panel);

  const input = panel.querySelector('input');
  const results = panel.querySelector('.search-results');
  const hint = panel.querySelector('.search-hint');
  const trap = createFocusTrap(panel, close);
  let isOpen = false;

  function render() {
    const q = input.value.trim();
    if (!q) {
      results.innerHTML = '';
      hint.innerHTML = `Populair: ${categories.map((c) => `<a href="sportpakketten.html?categorie=${encodeURIComponent(c.id)}">${escapeHTML(c.name)}</a>`).join(' · ')} · <a href="sportpakketten.html">Alle pakketten</a>`;
      return;
    }
    const found = products.filter((p) => matchesQuery(p, q, categories)).slice(0, 6);
    results.innerHTML = found.map((p) => `
      <a class="search-result" href="${productUrl(p)}">
        <img src="${escapeHTML(thumbSrc(p.images?.[0]))}" alt="" width="56" height="56" loading="lazy">
        <div><strong>${escapeHTML(p.name)}</strong><span>${escapeHTML(categoryById(categories, p.category)?.name || '')}</span></div>
        <span>${formatPrice(p.price)}</span>
      </a>`).join('');
    hint.innerHTML = found.length
      ? `Druk op Enter om alle resultaten voor “${escapeHTML(q)}” te bekijken.`
      : `Geen pakketten gevonden voor “${escapeHTML(q)}”. <a href="sportpakketten.html">Bekijk alle pakketten</a>.`;
  }

  function open() {
    if (isOpen) return;
    document.dispatchEvent(new CustomEvent('getset:close-menus'));
    isOpen = true;
    panel.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    showOverlay(close);
    lockScroll();
    render();
    trap.activate(input);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    panel.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    hideOverlay();
    unlockScroll();
    trap.deactivate();
  }

  toggle.addEventListener('click', open);
  panel.querySelector('[data-search-close]').addEventListener('click', close);
  input.addEventListener('input', render);
  panel.querySelector('form').addEventListener('submit', (e) => {
    if (!input.value.trim()) e.preventDefault();
  });
  // Sneltoets: "/" opent zoeken.
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !e.target.closest('input, textarea, select, [contenteditable]')) { e.preventDefault(); open(); }
  });
}
