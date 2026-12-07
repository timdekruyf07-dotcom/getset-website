// Header, mobiel menu en footer. Navigatie wordt opgebouwd uit settings.json en categories.json,
// zodat een nieuwe sportcategorie automatisch in menu en footer verschijnt.
import { escapeHTML, icon, createFocusTrap, lockScroll, unlockScroll } from './utils.js';

function brandMarkup(settings, extraClass = '') {
  const name = escapeHTML(settings.companyName || 'GetSet');
  const inner = settings.logo
    ? `<img src="${escapeHTML(settings.logo)}" alt="${name}" width="160" height="44" data-logo>`
    : `<span class="brand-fallback">${name}</span>`;
  return `<a class="brand ${extraClass}" href="index.html" aria-label="${name} — naar de homepage">${inner}</a>`;
}

function navItems(categories) {
  return [
    { key: 'home', label: 'Home', href: 'index.html' },
    { key: 'shop', label: 'Sportpakketten', href: 'sportpakketten.html' },
    ...categories.map((c) => ({ key: `cat:${c.id}`, label: c.name, href: `sportpakketten.html?categorie=${encodeURIComponent(c.id)}` })),
    { key: 'about', label: 'Over ons', href: 'over-ons.html' },
    { key: 'contact', label: 'Contact', href: 'contact.html' },
  ];
}

/** Bepaalt welk menu-item actief is op basis van de pagina en eventueel geselecteerde categorie. */
function activeKey() {
  const page = document.body.dataset.page;
  if (page === 'shop') {
    const cats = (new URLSearchParams(location.search).get('categorie') || '').split(',').filter(Boolean);
    return cats.length === 1 ? `cat:${cats[0]}` : 'shop';
  }
  if (page === 'product') return document.body.dataset.category ? `cat:${document.body.dataset.category}` : 'shop';
  return page;
}

export function updateActiveNav() {
  const key = activeKey();
  document.querySelectorAll('[data-nav-key]').forEach((link) => {
    if (link.dataset.navKey === key) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

export function renderHeader({ settings, categories }) {
  const slot = document.querySelector('[data-site-header]');
  if (!slot) return;
  const items = navItems(categories);
  slot.outerHTML = `
    <div class="site-header-slot" aria-hidden="true"></div>
    <header class="site-header" data-header>
      <div class="container header-inner">
        ${brandMarkup(settings)}
        <nav class="main-nav" aria-label="Hoofdnavigatie">
          <ul>${items.map((i) => `<li><a class="nav-link" href="${i.href}" data-nav-key="${i.key}">${escapeHTML(i.label)}</a></li>`).join('')}</ul>
        </nav>
        <div class="header-actions">
          <button class="icon-btn" type="button" data-search-toggle aria-label="Zoeken" aria-expanded="false" aria-controls="search-panel">${icon('search')}</button>
          <button class="icon-btn" type="button" data-cart-toggle aria-label="Winkelwagen openen" aria-expanded="false" aria-controls="cart-drawer">
            ${icon('bag')}<span class="cart-count" data-cart-count data-count="0">0</span>
          </button>
          <button class="icon-btn menu-toggle" type="button" data-menu-toggle aria-label="Menu openen" aria-expanded="false" aria-controls="mobile-menu">
            <span class="bars" aria-hidden="true"><span></span><span></span><span></span></span>
          </button>
        </div>
      </div>
    </header>
    <div class="mobile-menu" id="mobile-menu" data-mobile-menu aria-label="Mobiel menu">
      <nav aria-label="Mobiele navigatie">
        <ul>${items.map((i) => `<li><a href="${i.href}" data-nav-key="${i.key}">${escapeHTML(i.label)} ${icon('arrow-right')}</a></li>`).join('')}</ul>
      </nav>
      <div class="mobile-menu-foot">
        <strong>${escapeHTML(settings.slogan || '')}</strong>
        <p>${escapeHTML(settings.description || '')}</p>
      </div>
    </div>`;

  // Logo-bestand ontbreekt? Toon dan de tekstnaam in plaats van een kapotte afbeelding.
  document.querySelectorAll('img[data-logo]').forEach((img) => {
    img.addEventListener('error', () => {
      img.replaceWith(Object.assign(document.createElement('span'), { className: 'brand-fallback', textContent: settings.companyName || 'GetSet' }));
    }, { once: true });
  });

  updateActiveNav();
  initHeaderScroll();
  initMobileMenu();
}

function initHeaderScroll() {
  const header = document.querySelector('[data-header]');
  let ticking = false;
  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

function initMobileMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  const header = document.querySelector('[data-header]');
  if (!toggle || !menu) return;
  // Header + menu samen als focusgebied, zodat de sluitknop bereikbaar blijft.
  const trapRoot = { querySelectorAll: (sel) => [...header.querySelectorAll(sel), ...menu.querySelectorAll(sel)] };
  const trap = createFocusTrap(trapRoot, close);
  let open = false;

  function openMenu() {
    open = true;
    menu.classList.add('is-open');
    header.classList.add('is-scrolled');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Menu sluiten');
    lockScroll();
    trap.activate(menu.querySelector('a'));
  }
  function close() {
    if (!open) return;
    open = false;
    menu.classList.remove('is-open');
    header.classList.toggle('is-scrolled', window.scrollY > 40);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Menu openen');
    unlockScroll();
    trap.deactivate();
  }
  toggle.addEventListener('click', () => (open ? close() : openMenu()));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  window.matchMedia('(min-width: 1181px)').addEventListener('change', (e) => { if (e.matches) close(); });
  document.addEventListener('getset:close-menus', close);
}

export function renderFooter({ settings, categories }) {
  const slot = document.querySelector('[data-site-footer]');
  if (!slot) return;
  const social = settings.social || {};
  const contact = settings.contact || {};
  const socialLink = (key, label) => social[key]
    ? `<a href="${escapeHTML(social[key])}" target="_blank" rel="noopener">${label}</a>`
    : `<span class="soon">${label}<em>binnenkort</em></span>`;
  const year = new Date().getFullYear();

  slot.outerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand">
            ${brandMarkup(settings)}
            <p>${escapeHTML(settings.description || '')}</p>
            <p class="footer-slogan">Get ready. <span>Get started.</span></p>
          </div>
          <div class="footer-col">
            <h2>Sportpakketten</h2>
            <ul>
              <li><a href="sportpakketten.html">Alle pakketten</a></li>
              ${categories.map((c) => `<li><a href="sportpakketten.html?categorie=${encodeURIComponent(c.id)}">${escapeHTML(c.name)}</a></li>`).join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h2>Navigatie</h2>
            <ul>
              <li><a href="index.html">Home</a></li>
              <li><a href="over-ons.html">Over ons</a></li>
              <li><a href="contact.html">Contact</a></li>
              <li><a href="checkout.html">Afrekenen</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h2>Klantenservice</h2>
            <ul>
              <li><a href="index.html#faq">Veelgestelde vragen</a></li>
              <li><a href="contact.html">Contact</a></li>
              <li><a href="verzending-retourneren.html">Verzending en retourneren</a></li>
              <li><a href="privacy.html">Privacyverklaring</a></li>
              ${contact.email ? `<li><a href="mailto:${escapeHTML(contact.email)}">${escapeHTML(contact.email)}</a></li>` : ''}
            </ul>
          </div>
          <div class="footer-col">
            <h2>Volg GetSet</h2>
            <ul>
              <li>${socialLink('instagram', 'Instagram')}</li>
              <li>${socialLink('tiktok', 'TikTok')}</li>
            </ul>
          </div>
        </div>
        <div class="footer-mega" aria-hidden="true">Get ready. Get started.</div>
        <div class="footer-bottom">
          <span>© ${year} ${escapeHTML(settings.companyName || 'GetSet')}. Alle rechten voorbehouden.</span>
          <span>Producten, prijzen en pakketsamenstellingen zijn voorlopig.</span>
        </div>
      </div>
    </footer>`;
}
