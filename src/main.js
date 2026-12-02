import '@fontsource/poiret-one/latin-400.css';
import '@fontsource/bodoni-moda/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import './styles.css';

const $ = (s, r = document) => r.querySelector(s);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Feathers ─────────────────────────────────────────────────────────────
   Placed only over the dark stretches of the card, where white feathers
   read. Each drifts at its own rate as the page scrolls (the nearer, larger
   ones faster), and sways on its own clock. Positions are fractions of the
   card's height, so they hold at any width. */
const FEATHERS = [
  // [section selector, x %, y % within section, width px, rotation, depth]
  ['.hero', 1, 62, 82, -28, 1.0],
  ['.hero', 74, 64, 64, 22, 0.7],
  ['.hero', 42, 98, 44, 64, 0.4],
  ['.greeting', 78, 10, 58, -40, 0.8],
  ['.timing', 6, 4, 64, 18, 0.9],
  ['.timing', 82, 46, 52, -16, 0.5],
  ['.dress', 4, 70, 72, -50, 1.0],
  ['.countdown', 80, 6, 60, 34, 0.7],
  ['.countdown', 90, 88, 40, -8, 0.35],
];
const layer = $('#feathers');
const front = $('#feathers-front');
const feathers = FEATHERS.map(([sel, x, y, w, r, depth], i) => {
  const el = document.createElement('div');
  el.className = 'feather';
  el.innerHTML = `<img src="./assets/feather-${(i % 6) + 1}.webp" alt="" />`;
  el.style.setProperty('--x', `${x}%`);
  el.style.setProperty('--w', `${w}px`);
  el.style.setProperty('--r', `${r}deg`);
  el.style.setProperty('--d', `${6 + (i % 4) * 1.4}s`);
  el.style.setProperty('--k', `${-i * 0.9}s`);
  // Smaller feathers sit further back: softer and fainter.
  el.style.setProperty('--blur', `${depth < 0.5 ? 1.4 : 0}px`);
  el.style.setProperty('--o', `${0.55 + depth * 0.4}`);
  (sel === '.hero' ? front : layer).append(el);
  return { el, sel, y, depth };
});

function place() {
  const card = $('#main').getBoundingClientRect();
  feathers.forEach((f) => {
    const s = $(f.sel).getBoundingClientRect();
    f.base = s.top - card.top + (s.height * f.y) / 100;
    f.el.style.setProperty('--y', `${f.base}px`);
  });
}

function drift() {
  if (reduceMotion) return;
  const mid = window.scrollY + window.innerHeight / 2;
  const cardTop = $('#main').getBoundingClientRect().top + window.scrollY;
  feathers.forEach((f) => {
    // Feathers fall: they move down a little faster than the page scrolls.
    // Clamped, so a feather never strays far from the section it belongs to.
    const raw = (mid - (cardTop + f.base)) * 0.14 * f.depth;
    const offset = Math.max(-120, Math.min(120, raw));
    f.el.style.setProperty('--drift', `${offset.toFixed(1)}px`);
  });
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { drift(); ticking = false; });
}, { passive: true });
const refresh = () => { place(); drift(); };
document.fonts.ready.then(refresh);
window.addEventListener('load', refresh);
new ResizeObserver(refresh).observe($('#main'));

/* ── Reveal ───────────────────────────────────────────────────────────── */
if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

/* ── Countdown ────────────────────────────────────────────────────────── */
const target = new Date('2027-06-05T16:00:00+01:00').getTime();
const out = Object.fromEntries(['days', 'hours', 'minutes', 'seconds'].map((k) => [k, $(`[data-count="${k}"]`)]));
const pad = (n) => String(n).padStart(2, '0');
const tick = () => {
  const left = Math.max(0, target - Date.now());
  out.days.textContent = String(Math.floor(left / 86_400_000));
  out.hours.textContent = pad(Math.floor((left / 3_600_000) % 24));
  out.minutes.textContent = pad(Math.floor((left / 60_000) % 60));
  out.seconds.textContent = pad(Math.floor((left / 1000) % 60));
};
tick();
window.setInterval(tick, 1000);
