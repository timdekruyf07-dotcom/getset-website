// Winkelwagen: opslag in localStorage, berekeningen en het uitschuifbare paneel.
import {
  formatPrice, toCents, fromCents, escapeHTML, icon, productUrl, categoryById, thumbSrc,
  toast, createFocusTrap, lockScroll, unlockScroll, showOverlay, hideOverlay,
} from './utils.js';

const STORAGE_KEY = 'getset:cart:v1';
const MAX_QTY = 20;

let products = [];
let categories = [];
let items = [];
const listeners = new Set();

/* ---------- Opslag ---------- */
function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.id === 'string' && i.qty > 0) : [];
  } catch {
    return [];
  }
}
function write() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* opslag niet beschikbaar */ }
  listeners.forEach((fn) => fn(getCart()));
}

const findProduct = (id) => products.find((p) => p.id === id);
const clampQty = (qty) => Math.max(1, Math.min(MAX_QTY, Math.round(Number(qty) || 1)));

/* ---------- Publieke API ---------- */
export function getCart() {
  const lines = items
    .map((item) => {
      const product = findProduct(item.id);
      if (!product) return null;
      const lineCents = toCents(product.price) * item.qty;
      return { product, qty: item.qty, lineTotal: fromCents(lineCents), lineCents };
    })
    .filter(Boolean);
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineCents, 0);
  // Verzendkosten en kortingen zijn nog niet vastgesteld; hier later toevoegen.
  const shippingCents = 0;
  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    subtotal: fromCents(subtotalCents),
    shipping: fromCents(shippingCents),
    total: fromCents(subtotalCents + shippingCents),
  };
}

export function addToCart(id, qty = 1, { silent = false } = {}) {
  const product = findProduct(id);
  if (!product || product.available === false) return;
  const existing = items.find((i) => i.id === id);
  if (existing) existing.qty = clampQty(existing.qty + Number(qty));
  else items.push({ id, qty: clampQty(qty) });
  write();
  bumpCounter();
  if (!silent) {
    toast(`${product.name} is toegevoegd aan je winkelwagen.`, { action: 'Bekijk', onAction: openCart });
  }
}

export function setQty(id, qty) {
  const item = items.find((i) => i.id === id);
  if (!item) return;
  item.qty = clampQty(qty);
  write();
}

export function removeFromCart(id) {
  items = items.filter((i) => i.id !== id);
  write();
}

export function clearCart() {
  items = [];
  write();
}

export function onCartChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* ---------- Paneel ---------- */
let drawer;
let trap;

function buildDrawer() {
  drawer = document.createElement('aside');
  drawer.className = 'cart-drawer';
  drawer.id = 'cart-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-labelledby', 'cart-title');
  drawer.innerHTML = `
    <div class="cart-head">
      <h2 class="display" id="cart-title">Winkelwagen <span data-cart-heading-count></span></h2>
      <button class="icon-btn" type="button" data-cart-close aria-label="Winkelwagen sluiten">${icon('close')}</button>
    </div>
    <div class="cart-body" data-cart-body></div>
    <div class="cart-foot" data-cart-foot></div>`;
  document.body.appendChild(drawer);
  trap = createFocusTrap(drawer, closeCart);

  drawer.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    const id = btn.closest('[data-id]')?.dataset.id;
    if (btn.matches('[data-cart-close], [data-continue]')) closeCart();
    else if (btn.matches('[data-inc], [data-dec]')) {
      const current = items.find((i) => i.id === id)?.qty || 1;
      const action = btn.matches('[data-inc]') ? 'data-inc' : 'data-dec';
      if (action === 'data-dec' && current <= 1) { removeLine(id); return; }
      setQty(id, current + (action === 'data-inc' ? 1 : -1));
      // Focus terugzetten na opnieuw renderen (toetsenbordgebruikers).
      drawer.querySelector(`.cart-item[data-id="${CSS.escape(id)}"] [${action}]`)?.focus();
    } else if (btn.matches('[data-remove]')) removeLine(id);
  });
  drawer.addEventListener('change', (event) => {
    const input = event.target.closest('input[data-qty]');
    if (input) setQty(input.closest('[data-id]').dataset.id, input.value);
  });
}

function removeLine(id) {
  const row = drawer.querySelector(`.cart-item[data-id="${CSS.escape(id)}"]`);
  const name = findProduct(id)?.name || 'Product';
  const finish = () => {
    removeFromCart(id);
    toast(`${name} is verwijderd.`);
    drawer.querySelector('[data-cart-close]')?.focus({ preventScroll: true });
  };
  if (row && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    row.classList.add('is-removing');
    row.addEventListener('animationend', finish, { once: true });
  } else finish();
}

function renderDrawer() {
  if (!drawer) return;
  const cart = getCart();
  drawer.querySelector('[data-cart-heading-count]').textContent = cart.count ? `(${cart.count})` : '';
  const body = drawer.querySelector('[data-cart-body]');
  const foot = drawer.querySelector('[data-cart-foot]');

  if (!cart.lines.length) {
    body.innerHTML = `
      <div class="cart-empty">
        ${icon('bag')}
        <p class="display">Nog leeg.</p>
        <p>Kies een sportpakket en zet de eerste stap.</p>
        <a class="btn" href="sportpakketten.html">Bekijk de pakketten ${icon('arrow-right')}</a>
      </div>`;
    foot.hidden = true;
    return;
  }

  foot.hidden = false;
  body.innerHTML = cart.lines.map(({ product, qty, lineTotal }) => {
    const cat = categoryById(categories, product.category);
    return `
      <div class="cart-item" data-id="${escapeHTML(product.id)}">
        <div class="cart-item-img"><img src="${escapeHTML(thumbSrc(product.images?.[0]))}" alt="" width="84" height="84" loading="lazy"></div>
        <div>
          <span class="cart-item-cat">${escapeHTML(cat?.name || '')}</span>
          <a class="cart-item-name" href="${productUrl(product)}">${escapeHTML(product.name)}</a>
          <div class="qty qty--sm">
            <button type="button" data-dec aria-label="Aantal ${escapeHTML(product.name)} verlagen">${icon('minus')}</button>
            <input type="number" inputmode="numeric" min="1" max="${MAX_QTY}" value="${qty}" data-qty aria-label="Aantal ${escapeHTML(product.name)}">
            <button type="button" data-inc aria-label="Aantal ${escapeHTML(product.name)} verhogen">${icon('plus')}</button>
          </div>
        </div>
        <div class="cart-item-right">
          <span class="cart-item-price">${formatPrice(lineTotal)}</span>
          <button type="button" class="cart-remove" data-remove>Verwijderen</button>
        </div>
      </div>`;
  }).join('');

  foot.innerHTML = `
    <div class="totals">
      <div class="totals-row"><span>Subtotaal</span><span>${formatPrice(cart.subtotal)}</span></div>
      <div class="totals-row"><span>Verzending</span><span>Nog niet vastgesteld</span></div>
      <div class="totals-row totals-row--total"><span>Totaal</span><span>${formatPrice(cart.total)}</span></div>
    </div>
    <a class="btn btn--block" href="checkout.html">Naar afrekenen ${icon('arrow-right')}</a>
    <button type="button" class="btn btn--ghost btn--block" data-continue>Verder winkelen</button>
    <p class="cart-foot-note">Demonstratiewebshop: er worden nog geen echte bestellingen verwerkt.</p>`;
}

function updateCounters() {
  const { count } = getCart();
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = count > 99 ? '99+' : String(count);
    el.dataset.count = String(count);
  });
  document.querySelectorAll('[data-cart-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', `Winkelwagen openen, ${count} ${count === 1 ? 'artikel' : 'artikelen'}`);
  });
}

function bumpCounter() {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.classList.remove('is-bumped');
    void el.offsetWidth; // herstart animatie
    el.classList.add('is-bumped');
  });
}

export function openCart() {
  if (!drawer || drawer.classList.contains('is-open')) return;
  renderDrawer();
  drawer.classList.add('is-open');
  document.querySelectorAll('[data-cart-toggle]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
  showOverlay(closeCart);
  lockScroll();
  trap.activate(drawer.querySelector('[data-cart-close]'));
}

export function closeCart() {
  if (!drawer?.classList.contains('is-open')) return;
  drawer.classList.remove('is-open');
  document.querySelectorAll('[data-cart-toggle]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  hideOverlay();
  unlockScroll();
  trap.deactivate();
}

export function initCart(data) {
  products = data.products;
  categories = data.categories;
  // Verwijder producten die niet meer in products.json staan.
  items = read().filter((i) => findProduct(i.id)).map((i) => ({ id: i.id, qty: clampQty(i.qty) }));
  buildDrawer();
  renderDrawer();
  updateCounters();
  onCartChange(() => { renderDrawer(); updateCounters(); });

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-cart-toggle]');
    if (toggle) { event.preventDefault(); openCart(); return; }
    const add = event.target.closest('[data-add-to-cart]');
    if (add) {
      event.preventDefault();
      addToCart(add.dataset.addToCart, Number(add.dataset.qty || 1));
    }
  });

  // Synchroniseer tussen tabbladen.
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    items = read().filter((i) => findProduct(i.id));
    listeners.forEach((fn) => fn(getCart()));
  });
}
