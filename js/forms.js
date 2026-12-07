// Formuliervalidatie (gedeeld door checkout en contact) en het contactformulier.

const RULES = {
  required: (v) => v.trim().length > 0 || 'Dit veld is verplicht.',
  name: (v) => v.trim().length >= 2 || 'Vul je volledige naam in.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Vul een geldig e-mailadres in.',
  postcode: (v) => /^[1-9][0-9]{3}\s?[a-zA-Z]{2}$/.test(v.trim()) || 'Vul een geldige postcode in, bijvoorbeeld 1234 AB.',
  min10: (v) => v.trim().length >= 10 || 'Schrijf een bericht van minimaal 10 tekens.',
};

function validateField(input) {
  const rules = (input.dataset.validate || '').split(' ').filter(Boolean);
  let message = '';
  for (const rule of rules) {
    const result = RULES[rule]?.(input.value);
    if (result !== true && result !== undefined) { message = result; break; }
  }
  const field = input.closest('.field');
  const error = field?.querySelector('.field-error');
  field?.classList.toggle('has-error', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (error) error.textContent = message;
  return !message;
}

/** Koppelt live validatie aan een formulier en geeft een validate()-functie terug. */
export function setupValidation(form) {
  const inputs = [...form.querySelectorAll('[data-validate]')];
  inputs.forEach((input) => {
    const error = input.closest('.field')?.querySelector('.field-error');
    if (error) {
      error.id = error.id || `${input.id}-error`;
      input.setAttribute('aria-describedby', error.id);
    }
    input.addEventListener('blur', () => { if (input.value) validateField(input); });
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') validateField(input); });
  });
  return function validate() {
    const results = inputs.map(validateField);
    const firstInvalid = inputs[results.indexOf(false)];
    firstInvalid?.focus();
    return results.every(Boolean);
  };
}

export function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

export function initContactForm({ settings }) {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  const validate = setupValidation(form);
  const status = document.querySelector('[data-contact-status]');
  const button = form.querySelector('button[type="submit"]');
  const endpoint = settings.forms?.contactEndpoint || '';

  const emailBlock = document.querySelector('[data-contact-email]');
  if (emailBlock && settings.contact?.email) {
    emailBlock.hidden = false;
    const link = emailBlock.querySelector('a');
    link.href = `mailto:${settings.contact.email}`;
    link.textContent = settings.contact.email;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validate()) return;
    button.disabled = true;
    try {
      if (endpoint) {
        // Koppel later een formulierdienst door "contactEndpoint" in data/settings.json in te vullen.
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData(form)),
        });
        if (!res.ok) throw new Error('Verzenden mislukt');
        status.innerHTML = '<strong>Bericht verzonden.</strong>Bedankt! We nemen zo snel mogelijk contact met je op.';
      } else {
        status.innerHTML = '<strong>Demonstratie voltooid.</strong>Je bericht is gecontroleerd maar niet verzonden: dit formulier is nog een demonstratie. Er zijn geen gegevens opgeslagen of gedeeld.';
      }
      status.hidden = false;
      form.reset();
      form.querySelectorAll('[aria-invalid]').forEach((i) => i.setAttribute('aria-invalid', 'false'));
    } catch {
      status.innerHTML = '<strong>Er ging iets mis.</strong>Je bericht kon niet worden verzonden. Probeer het later opnieuw.';
      status.hidden = false;
    } finally {
      button.disabled = false;
      status.focus();
    }
  });
}
