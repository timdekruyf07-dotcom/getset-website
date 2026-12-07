// Demonstratie-checkout. Er worden geen betaalgegevens gevraagd en niets wordt verzonden.
import { escapeHTML, icon, formatPrice, thumbSrc } from './utils.js';
import { getCart, onCartChange, clearCart } from './cart.js';
import { setupValidation, formData } from './forms.js';

/**
 * Integratiepunt voor een echte betaalprovider (bijv. Mollie of Stripe Checkout).
 * Vervang deze functie later door een aanroep naar je eigen serverless functie
 * die een betaling aanmaakt en de klant doorstuurt. GitHub Pages zelf kan dat niet.
 */
async function submitOrder(order) {
  return { orderNumber: `DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`, order };
}

function renderSummary(container) {
  const cart = getCart();
  if (!cart.lines.length) {
    container.innerHTML = `<h2 class="display">Besteloverzicht</h2><p>Je winkelwagen is leeg.</p>`;
    return cart;
  }
  container.innerHTML = `
    <h2 class="display">Besteloverzicht</h2>
    <div>${cart.lines.map(({ product, qty, lineTotal }) => `
      <div class="summary-item">
        <img src="${escapeHTML(thumbSrc(product.images?.[0]))}" alt="" width="64" height="64" loading="lazy">
        <div><strong>${escapeHTML(product.name)}</strong><span>Aantal: ${qty} × ${formatPrice(product.price)}</span></div>
        <span class="price">${formatPrice(lineTotal)}</span>
      </div>`).join('')}
    </div>
    <div class="totals">
      <div class="totals-row"><span>Subtotaal</span><span>${formatPrice(cart.subtotal)}</span></div>
      <div class="totals-row"><span>Verzending</span><span>Nog niet vastgesteld</span></div>
      <div class="totals-row totals-row--total"><span>Totaal</span><span>${formatPrice(cart.total)}</span></div>
    </div>`;
  return cart;
}

export function initCheckout() {
  const root = document.querySelector('[data-checkout]');
  if (!root) return;
  const form = root.querySelector('[data-checkout-form]');
  const summary = root.querySelector('[data-order-summary]');
  const emptyView = root.querySelector('[data-checkout-empty]');
  const mainView = root.querySelector('[data-checkout-main]');
  const doneView = root.querySelector('[data-checkout-done]');
  const validate = setupValidation(form);
  let completed = false;

  function update() {
    if (completed) return;
    const cart = renderSummary(summary);
    const empty = !cart.lines.length;
    emptyView.hidden = !empty;
    mainView.hidden = empty;
  }
  update();
  onCartChange(update);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validate()) return;
    const cart = getCart();
    if (!cart.lines.length) return;
    const customer = formData(form);
    const { orderNumber } = await submitOrder({
      customer,
      lines: cart.lines.map((l) => ({ id: l.product.id, qty: l.qty, price: l.product.price })),
      total: cart.total,
    });
    completed = true;
    clearCart();
    mainView.hidden = true;
    emptyView.hidden = true;
    doneView.hidden = false;
    doneView.innerHTML = `
      <div class="confirmation">
        <div class="check-big">${icon('check')}</div>
        <h2 class="display">Demo voltooid.</h2>
        <p>Bedankt, ${escapeHTML(customer.name.split(' ')[0])}. Je demonstratiebestelling van ${formatPrice(cart.total)} is gecontroleerd.</p>
        <p>Er is niets betaald, niets verzonden en er zijn geen gegevens opgeslagen of gedeeld. Je winkelwagen is geleegd.</p>
        <p class="order-no">Demonstratienummer: ${escapeHTML(orderNumber)}</p>
        <a class="btn" href="sportpakketten.html">Verder winkelen ${icon('arrow-right')}</a>
      </div>`;
    doneView.setAttribute('tabindex', '-1');
    doneView.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
