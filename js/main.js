// Startpunt van iedere pagina. Laadt de centrale data en start de onderdelen
// die op de huidige pagina (body[data-page]) nodig zijn.
import { loadData } from './utils.js';
import { renderHeader, renderFooter } from './navigation.js';
import { initCart } from './cart.js';
import { initSearch } from './search.js';
import { initAnimations } from './animations.js';

document.documentElement.classList.add('js');

function initAccordions() {
  document.querySelectorAll('[data-accordion]').forEach((acc) => {
    acc.querySelectorAll('.acc-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.acc-item');
        const open = !item.classList.contains('is-open');
        item.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', String(open));
        const panel = document.getElementById(trigger.getAttribute('aria-controls'));
        if (panel) panel.setAttribute('aria-hidden', String(!open));
      });
    });
  });
}

async function start() {
  const page = document.body.dataset.page;
  initAccordions();
  let data;
  try {
    data = await loadData();
  } catch (error) {
    console.error(error);
    document.querySelectorAll('[data-load-error]').forEach((el) => { el.hidden = false; });
    initAnimations();
    return;
  }

  renderHeader(data);
  renderFooter(data);
  initCart(data);
  initSearch(data);

  if (page === 'home') {
    const { renderFeatured, renderCategoryCards } = await import('./products.js');
    renderCategoryCards(data);
    renderFeatured(data);
  } else if (page === 'shop') {
    const { initShop } = await import('./products.js');
    initShop(data);
  } else if (page === 'product') {
    const { initProductDetail } = await import('./product-detail.js');
    initProductDetail(data);
  } else if (page === 'checkout') {
    const { initCheckout } = await import('./checkout.js');
    initCheckout(data);
  } else if (page === 'contact') {
    const { initContactForm } = await import('./forms.js');
    initContactForm(data);
  }

  initAnimations();

  // Ankerlinks (bijv. index.html#faq) na dynamische opbouw correct laten scrollen.
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

start();
