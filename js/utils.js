// Gedeelde hulpfuncties: data laden, prijsopmaak, iconen, meldingen en focusbeheer.

const cache = new Map();

/** Laadt een JSON-bestand (relatief pad) één keer per pagina. */
export function loadJSON(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(path, { cache: 'no-cache' }).then((res) => {
      if (!res.ok) throw new Error(`Kon ${path} niet laden (${res.status})`);
      return res.json();
    }));
  }
  return cache.get(path);
}

export async function loadData() {
  const [products, categories, settings] = await Promise.all([
    loadJSON('data/products.json'),
    loadJSON('data/categories.json'),
    loadJSON('data/settings.json'),
  ]);
  products.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  categories.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  return { products, categories, settings };
}

const priceFormatter = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
export const formatPrice = (value) => priceFormatter.format(Number(value) || 0);

/** Rekent in centen om afrondingsfouten te voorkomen. */
export const toCents = (value) => Math.round(Number(value) * 100);
export const fromCents = (cents) => cents / 100;

export function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function icon(name, className = '') {
  return `<svg class="${className}" aria-hidden="true" focusable="false"><use href="assets/icons/sprite.svg#${name}"></use></svg>`;
}

export function normalize(text = '') {
  return String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

/**
 * Responsive afbeelding: bij een .webp-foto hoort altijd een kleinere variant "<naam>-sm.webp".
 * Geeft de attributen src, srcset en sizes terug (andere formaten krijgen alleen src).
 */
export function responsiveImg(src = '', { widths = [512, 1024], sizes = '100vw' } = {}) {
  if (!/\.webp$/i.test(src)) return `src="${escapeHTML(src)}"`;
  const sm = thumbSrc(src);
  return `src="${escapeHTML(src)}" srcset="${escapeHTML(sm)} ${widths[0]}w, ${escapeHTML(src)} ${widths[1]}w" sizes="${sizes}"`;
}

/** Kleine variant voor miniaturen (winkelwagen, zoeken, galerij). */
export const thumbSrc = (src = '') => (/\.webp$/i.test(src) ? src.replace(/\.webp$/i, '-sm.webp') : src);

export function productUrl(product) {
  return `product.html?id=${encodeURIComponent(product.slug || product.id)}`;
}

export function categoryById(categories, id) {
  return categories.find((c) => c.id === id);
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Meldingen ---------- */
let toastRegion;
export function toast(message, { action, onAction, duration = 4200 } = {}) {
  if (!toastRegion) {
    toastRegion = document.createElement('div');
    toastRegion.className = 'toast-region';
    toastRegion.setAttribute('role', 'status');
    toastRegion.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastRegion);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${icon('check')}<p>${escapeHTML(message)}</p>${action ? `<button type="button">${escapeHTML(action)}</button>` : ''}`;
  toastRegion.appendChild(el);
  const remove = () => {
    if (!el.isConnected) return;
    el.classList.add('is-leaving');
    el.addEventListener('animationend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 400);
  };
  if (action) el.querySelector('button').addEventListener('click', () => { onAction?.(); remove(); });
  setTimeout(remove, duration);
  while (toastRegion.children.length > 3) toastRegion.firstElementChild.remove();
}

/* ---------- Focusbeheer voor panelen ---------- */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function createFocusTrap(container, onEscape) {
  let previous = null;
  function onKey(event) {
    if (event.key === 'Escape') { event.preventDefault(); onEscape?.(); return; }
    if (event.key !== 'Tab') return;
    const items = [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  return {
    activate(focusTarget) {
      previous = document.activeElement;
      document.addEventListener('keydown', onKey);
      requestAnimationFrame(() => (focusTarget || container.querySelector(FOCUSABLE))?.focus({ preventScroll: true }));
    },
    deactivate() {
      document.removeEventListener('keydown', onKey);
      if (previous && previous.isConnected) previous.focus({ preventScroll: true });
    },
  };
}

/* ---------- Scroll lock (houdt rekening met meerdere panelen) ---------- */
let locks = 0;
export function lockScroll() { locks += 1; document.body.classList.add('is-locked'); }
export function unlockScroll() { locks = Math.max(0, locks - 1); if (!locks) document.body.classList.remove('is-locked'); }

/* ---------- Gedeelde overlay ---------- */
let overlay;
let overlayHandler = null;
export function showOverlay(onClick) {
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.addEventListener('click', () => overlayHandler?.());
    document.body.appendChild(overlay);
  }
  overlayHandler = onClick;
  requestAnimationFrame(() => overlay.classList.add('is-open'));
}
export function hideOverlay() {
  overlay?.classList.remove('is-open');
  overlayHandler = null;
}
