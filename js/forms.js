// ==========================================================
// GETSET - FORMULIEREN EN VALIDATIE
// Bestand: js/forms.js
// ==========================================================

// ==========================================================
// 1. VALIDATIEREGELS
// ==========================================================

const RULES = {

  required: (value) =>
    value.trim().length > 0 ||
    'Dit veld is verplicht.',

  name: (value) =>
    value.trim().length >= 2 ||
    'Vul je volledige naam in.',

  email: (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ||
    'Vul een geldig e-mailadres in.',

  postcode: (value) =>
    /^[1-9][0-9]{3}\s?[a-zA-Z]{2}$/.test(value.trim()) ||
    'Vul een geldige postcode in, bijvoorbeeld 1234 AB.',

  min10: (value) =>
    value.trim().length >= 10 ||
    'Schrijf een bericht van minimaal 10 tekens.',

  phone: (value) =>
    !value.trim() ||
    /^[+\d\s().-]{6,25}$/.test(value.trim()) ||
    'Vul een geldig telefoonnummer in.',

  checked: (value, input) =>
    input.checked ||
    'Je moet dit veld bevestigen.'

};


// ==========================================================
// 2. INDIVIDUELE VELDEN CONTROLEREN
// ==========================================================

function validateField(input) {

  if (input.disabled) return true;

  const rules = (
    input.dataset.validate || ''
  )
    .split(' ')
    .filter(Boolean);

  let message = '';

  for (const rule of rules) {

    const validator = RULES[rule];

    if (!validator) continue;

    const result = validator(
      input.value,
      input
    );

    if (
      result !== true &&
      result !== undefined
    ) {

      message = result;
      break;

    }

  }

  if (
    !message &&
    input.maxLength > 0 &&
    input.value.length > input.maxLength
  ) {

    message =
      `Gebruik maximaal ${input.maxLength} tekens.`;

  }

  const field = input.closest('.field');

  const error = field?.querySelector(
    '.field-error'
  );

  field?.classList.toggle(
    'has-error',
    Boolean(message)
  );

  input.setAttribute(
    'aria-invalid',
    message ? 'true' : 'false'
  );

  if (error) {

    error.textContent = message;

  }

  return !message;

}


// ==========================================================
// 3. FORMULIERVALIDATIE INSTELLEN
// ==========================================================

export function setupValidation(form) {

  const inputs = [
    ...form.querySelectorAll('[data-validate]')
  ];

  inputs.forEach((input) => {

    const error = input
      .closest('.field')
      ?.querySelector('.field-error');

    if (error) {

      error.id =
        error.id || `${input.id}-error`;

      input.setAttribute(
        'aria-describedby',
        error.id
      );

    }

    input.addEventListener('blur', () => {

      if (input.value) {

        validateField(input);

      }

    });

    input.addEventListener('input', () => {

      if (
        input.getAttribute('aria-invalid') === 'true'
      ) {

        validateField(input);

      }

    });

    input.addEventListener('change', () => {

      if (
        input.getAttribute('aria-invalid') === 'true'
      ) {

        validateField(input);

      }

    });

  });

  return function validate() {

    const results = inputs.map(
      validateField
    );

    const firstInvalid = inputs[
      results.indexOf(false)
    ];

    firstInvalid?.focus();

    return results.every(Boolean);

  };

}


// ==========================================================
// 4. FORMULIERGEGEVENS VERZAMELEN
// ==========================================================

export function formData(form) {

  return Object.fromEntries(
    new FormData(form).entries()
  );

}


// ==========================================================
// 5. VALIDATIE RESETTEN
// ==========================================================

function resetValidation(form) {

  form.querySelectorAll(
    '[aria-invalid]'
  ).forEach((input) => {

    input.setAttribute(
      'aria-invalid',
      'false'
    );

  });

  form.querySelectorAll(
    '.has-error'
  ).forEach((field) => {

    field.classList.remove(
      'has-error'
    );

  });

  form.querySelectorAll(
    '.field-error'
  ).forEach((error) => {

    error.textContent = '';

  });

}


// ==========================================================
// 6. CONTACTGEGEVENS WEERGEVEN
// ==========================================================

function renderContactDetails(settings) {

  const contact = settings.contact || {};

  const emailBlock = document.querySelector(
    '[data-contact-email]'
  );

  const phoneBlock = document.querySelector(
    '[data-contact-phone]'
  );

  // E-mailadres

  if (
    emailBlock &&
    typeof contact.email === 'string' &&
    RULES.email(contact.email) === true
  ) {

    const email = contact.email.trim();

    const link = emailBlock.querySelector('a');

    if (link) {

      link.href = `mailto:${email}`;

      link.textContent = email;

    }

    emailBlock.hidden = false;

  }

  // Telefoonnummer

  if (
    phoneBlock &&
    typeof contact.phone === 'string' &&
    contact.phone.trim() &&
    RULES.phone(contact.phone) === true
  ) {

    const phone = contact.phone.trim();

    const link = phoneBlock.querySelector('a');

    if (link) {

      link.href = `tel:${phone.replace(/[^\d+]/g, '')}`;

      link.textContent = phone;

    }

    phoneBlock.hidden = false;

  }

}


// ==========================================================
// 7. ENDPOINT CONTROLEREN
// ==========================================================

function getContactEndpoint(settings) {

  const endpoint =
    settings.forms?.contactEndpoint;

  if (
    typeof endpoint !== 'string' ||
    !endpoint.trim()
  ) {

    return null;

  }

  try {

    const url = new URL(
      endpoint.trim(),
      document.baseURI
    );

    const isLocalhost = [
      'localhost',
      '127.0.0.1'
    ].includes(url.hostname);

    const isSecure =

      url.protocol === 'https:' ||

      (
        isLocalhost &&
        url.protocol === 'http:'
      );

    if (!isSecure) {

      console.warn(
        'GetSet: contactendpoint moet HTTPS gebruiken.'
      );

      return null;

    }

    if (url.username || url.password) {

      return null;

    }

    return url.href;

  } catch {

    console.warn(
      'GetSet: ongeldig contactendpoint.'
    );

    return null;

  }

}


// ==========================================================
// 8. STATUSMELDINGEN
// ==========================================================

function showStatus(
  status,
  title,
  message,
  type = 'info'
) {

  if (!status) return;

  const heading = document.createElement(
    'strong'
  );

  heading.textContent = title;

  const description = document.createElement(
    'p'
  );

  description.textContent = message;

  status.replaceChildren(
    heading,
    description
  );

  status.dataset.status = type;

  status.hidden = false;

  status.focus();

}


function hideStatus(status) {

  if (!status) return;

  status.hidden = true;

  status.replaceChildren();

  delete status.dataset.status;

}


// ==========================================================
// 9. CONTACTGEGEVENS VOORBEREIDEN
// ==========================================================

function createContactPayload(form) {

  const data = formData(form);

  return {

    name: String(
      data.name || ''
    ).trim(),

    email: String(
      data.email || ''
    ).trim(),

    subject: String(
      data.subject || ''
    ).trim(),

    orderNumber: String(
      data.orderNumber || ''
    ).trim(),

    message: String(
      data.message || ''
    ).trim()

  };

}


// ==========================================================
// 10. CONTACTBERICHT VERZENDEN
// ==========================================================

async function sendContactMessage(
  endpoint,
  payload
) {

  const controller = new AbortController();

  const timeout = setTimeout(() => {

    controller.abort();

  }, 15000);

  try {

    const response = await fetch(endpoint, {

      method: 'POST',

      credentials: 'omit',

      redirect: 'error',

      headers: {

        'Content-Type': 'application/json',

        'Accept': 'application/json'

      },

      body: JSON.stringify(payload),

      signal: controller.signal

    });

    if (response.status === 429) {

      throw new Error('RATE_LIMIT');

    }

    if (!response.ok) {

      throw new Error('SEND_FAILED');

    }

    const result = await response.json();

    if (result?.success !== true) {

      throw new Error('SEND_FAILED');

    }

    return result;

  } finally {

    clearTimeout(timeout);

  }

}


// ==========================================================
// 11. CONTACTFORMULIER INITIALISEREN
// ==========================================================

export function initContactForm({ settings }) {

  renderContactDetails(settings);

  const form = document.querySelector(
    '[data-contact-form]'
  );

  if (!form) return;

  if (form.dataset.initialized === 'true') {

    return;

  }

  form.dataset.initialized = 'true';

  const validate = setupValidation(form);

  const status = document.querySelector(
    '[data-contact-status]'
  );

  const button = form.querySelector(
    'button[type="submit"]'
  );

  const demoBanner = document.querySelector(
    '[data-contact-demo-banner]'
  );

  if (!button) return;

  const endpoint = getContactEndpoint(
    settings
  );

  const contactEnabled = Boolean(

    endpoint &&

    settings.demoMode === false

  );

  let submitting = false;

  const originalButtonHTML = button.innerHTML;

  // Activeer het formulier uitsluitend wanneer
  // een endpoint is ingesteld en de demonstratiemodus
  // is uitgeschakeld.

  button.disabled = !contactEnabled;

  if (demoBanner) {

    demoBanner.hidden = contactEnabled;

  }

  // ========================================================
  // FORMULIER VERZENDEN
  // ========================================================

  form.addEventListener(
    'submit',
    async (event) => {

      event.preventDefault();

      if (submitting) return;

      hideStatus(status);

      // Geen verzending tijdens demonstratiemodus.

      if (!contactEnabled) {

        showStatus(

          status,

          'Contactformulier nog niet beschikbaar.',

          'Er zijn geen gegevens verzonden. ' +
          'Het contactformulier wordt geactiveerd ' +
          'zodra de webshop gereed is.',

          'info'

        );

        return;

      }

      // Controleer alle verplichte velden.

      if (!validate()) {

        return;

      }

      const payload = createContactPayload(
        form
      );

      // Extra controle van de gegevens.

      if (

        !payload.name ||

        !payload.email ||

        !payload.subject ||

        payload.message.length < 10

      ) {

        showStatus(

          status,

          'Controleer je gegevens.',

          'Vul alle verplichte velden correct in.',

          'error'

        );

        return;

      }

      submitting = true;

      button.disabled = true;

      button.textContent = 'Bericht verzenden...';

      form.setAttribute(
        'aria-busy',
        'true'
      );

      try {

        await sendContactMessage(

          endpoint,

          payload

        );

        // Formulier pas wissen na bevestiging
        // van succesvolle verzending.

        form.reset();

        resetValidation(form);

        showStatus(

          status,

          'Bericht verzonden.',

          'Bedankt voor je bericht! ' +
          'We nemen zo snel mogelijk contact met je op.',

          'success'

        );

      } catch (error) {

        if (error.message === 'RATE_LIMIT') {

          showStatus(

            status,

            'Te veel verzoeken.',

            'Probeer het over enkele minuten opnieuw.',

            'error'

          );

        } else if (error.name === 'AbortError') {

          showStatus(

            status,

            'Geen verzendbevestiging ontvangen.',

            'De server reageerde niet op tijd. ' +
            'Je bericht is mogelijk ontvangen. ' +
            'Controleer dit voordat je het opnieuw verstuurt.',

            'error'

          );

        } else {

          showStatus(

            status,

            'Verzending niet bevestigd.',

            'We konden de ontvangst van je bericht ' +
            'niet bevestigen. Je ingevulde gegevens ' +
            'zijn in het formulier behouden.',

            'error'

          );

        }

      } finally {

        submitting = false;

        button.disabled = !contactEnabled;

        button.innerHTML = originalButtonHTML;

        form.removeAttribute(
          'aria-busy'
        );

      }

    }

  );

}
