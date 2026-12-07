// Scroll reveal, parallax en paginaovergangen. Alles op basis van IntersectionObserver,
// transform en opacity; uitgeschakeld bij prefers-reduced-motion.
import { prefersReducedMotion } from './utils.js';

const SELECTOR = '[data-reveal], [data-reveal-image], [data-reveal-text], [data-reveal-group]';
let observer;

export function observeReveal(root = document) {
  const elements = root.querySelectorAll(SELECTOR);
  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  if (!observer) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  }
  elements.forEach((el) => { if (!el.classList.contains('is-visible')) observer.observe(el); });
}

/** Geeft kinderen van [data-stagger] een oplopende vertraging. */
function applyStagger(root = document) {
  root.querySelectorAll('[data-stagger]').forEach((group) => {
    const step = Number(group.dataset.stagger) || 90;
    [...group.children].forEach((child, i) => child.style.setProperty('--delay', `${i * step}ms`));
  });
}

function initParallax() {
  const items = [...document.querySelectorAll('[data-parallax]')];
  if (!items.length || prefersReducedMotion()) return;
  const mq = window.matchMedia('(min-width: 961px)');
  let ticking = false;
  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
  });
  items.forEach((el) => io.observe(el));

  function update() {
    ticking = false;
    if (!mq.matches) { items.forEach((el) => { el.style.transform = ''; }); return; }
    const vh = window.innerHeight;
    visible.forEach((el) => {
      const rect = el.parentElement.getBoundingClientRect();
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh; // -1 … 1
      const speed = Number(el.dataset.parallax) || 0.12;
      el.style.transform = `translate3d(0, ${(progress * speed * 100).toFixed(2)}px, 0)`;
    });
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

function initPageTransitions() {
  if (prefersReducedMotion()) return;
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    if (url.href === location.href) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, 170);
  });
  // Terug-knop (bfcache): zorg dat de pagina weer zichtbaar is.
  window.addEventListener('pageshow', () => document.body.classList.remove('is-leaving'));
}

export function initAnimations() {
  applyStagger();
  observeReveal();
  initParallax();
  initPageTransitions();
}

export { applyStagger };
