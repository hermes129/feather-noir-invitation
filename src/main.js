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
  // ...followed by where it sits on the two-column page, clear of the text.
  ['.hero', 1, 62, 82, -28, 1.0, 2, 58],
  ['.hero', 74, 64, 64, 22, 0.7, 76, 62],
  ['.hero', 42, 98, 44, 64, 0.4, 44, 98],
  ['.greeting', 78, 10, 58, -40, 0.8, 8, 30],
  ['.timing', 6, 4, 64, 18, 0.9, 46, 110],
  ['.timing', 82, 46, 52, -16, 0.5, 90, 98],
  ['.dress', 4, 70, 72, -50, 1.0, 4, 6],
  ['.countdown', 80, 6, 60, 34, 0.7, 49, 30],
  ['.countdown', 90, 88, 40, -8, 0.35, 86, 104],
];
const layer = $('#feathers');
const front = $('#feathers-front');
const feathers = FEATHERS.map(([sel, x, y, w, r, depth, wx, wy], i) => {
  const el = document.createElement('div');
  el.className = 'feather';
  el.innerHTML = `<img src="./assets/feather-${(i % 6) + 1}.webp" alt="" />`;
  el.style.setProperty('--x', `${x}%`);
  el.style.setProperty('--w', `calc(${w}px * var(--scale, 1))`);
  el.style.setProperty('--r', `${r}deg`);
  el.style.setProperty('--d', `${6 + (i % 4) * 1.4}s`);
  el.style.setProperty('--k', `${-i * 0.9}s`);
  // Smaller feathers sit further back: softer and fainter.
  el.style.setProperty('--blur', `${depth < 0.5 ? 1.4 : 0}px`);
  el.style.setProperty('--o', `${0.55 + depth * 0.4}`);
  (sel === '.hero' ? front : layer).append(el);
  return { el, sel, x, y, wx, wy, depth };
});

function place() {
  const card = $('#main').getBoundingClientRect();
  // Feathers grow with the card, so a wide page is not dotted with specks.
  $('#main').style.setProperty('--scale', Math.min(1.7, Math.max(1, card.width / 460)).toFixed(2));
  feathers.forEach((f) => {
    const s = $(f.sel).getBoundingClientRect();
    const wide = card.width >= 700;
    f.el.style.setProperty('--x', `${wide ? f.wx : f.x}%`);
    f.base = s.top - card.top + (s.height * (wide ? f.wy : f.y)) / 100;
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
    const reach = window.innerWidth >= 760 ? 60 : 120;
    const offset = Math.max(-reach, Math.min(reach, raw));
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

/* ── Reveal ─────────────────────────────────────────────────────────────
   Starts only once the cover has gone, so nothing finishes unseen behind it. */
function startReveal() {
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  window.addEventListener('scroll', () => {
    if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 8) return;
    document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => el.classList.add('is-in'));
  }, { passive: true });
}

/* ── Cover ────────────────────────────────────────────────────────────────
   A black card with the monogram. Opening it throws a handful of feathers up
   from the button and lifts the card away like a sheet of paper. */
const cover = $('#cover');
const openButton = $('#open-invitation');
const featherSrc = (n) => `./assets/feather-${(n % 6) + 1}.webp`;
const rand = (a, b) => a + Math.random() * (b - a);

// A few feathers sway on the cover while it waits.
[[7, 12, -30, 70], [80, 20, 24, 58], [12, 72, 50, 64], [78, 78, -12, 84]].forEach(([x, y, r, w], i) => {
  const img = new Image();
  img.src = featherSrc(i + 2);
  img.alt = '';
  img.className = 'cover__feather';
  img.style.cssText = `left:${x}%;top:${y}%;width:${w}px;--r:${r}deg;animation-delay:${-i * 1.7}s`;
  $('#cover-feathers').append(img);
});

document.body.classList.add('is-locked');

function finish() {
  cover.hidden = true;
  document.body.classList.remove('is-locked');
  $('#main').focus({ preventScroll: true });
  refresh();
  startReveal();
}

function open() {
  openButton.disabled = true;
  if (reduceMotion) {
    cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished.then(finish);
    return;
  }
  const b = openButton.getBoundingClientRect();
  const ox = b.left + b.width / 2;
  const oy = b.top + b.height / 2;
  const burst = document.createElement('div');
  burst.className = 'burst';
  document.body.append(burst);
  const flights = Array.from({ length: 26 }, (_, i) => {
    const img = new Image();
    img.src = featherSrc(i);
    img.alt = '';
    const size = rand(34, 92);
    img.style.width = `${size}px`;
    burst.append(img);
    const dx = rand(-0.62, 0.62) * innerWidth;
    const dy = -rand(0.55, 1.15) * innerHeight;
    const spin = rand(-260, 260);
    const x0 = ox - size / 2;
    const y0 = oy - size / 2;
    return img.animate([
      { transform: `translate(${x0}px, ${y0}px) rotate(${rand(-40, 40)}deg) scale(0.4)`, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { transform: `translate(${x0 + dx * 0.55}px, ${y0 + dy * 0.6}px) rotate(${spin * 0.6}deg) scale(1)`, offset: 0.55 },
      { transform: `translate(${x0 + dx}px, ${y0 + dy}px) rotate(${spin}deg) scale(0.9)`, opacity: 0 },
    ], { duration: rand(1500, 2300), delay: rand(0, 220), easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)', fill: 'forwards' }).finished;
  });
  cover.querySelector('.cover__inner').animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-24px) scale(1.04)' }],
    { duration: 600, easing: 'ease-in', fill: 'forwards' },
  );
  // The sheet lifts away once the feathers are in the air.
  cover.animate(
    [{ transform: 'translateY(0)' }, { transform: 'translateY(-104%)' }],
    { duration: 1150, delay: 420, easing: 'cubic-bezier(0.7, 0, 0.25, 1)', fill: 'forwards' },
  ).finished.then(finish);
  Promise.all(flights).then(() => burst.remove());
}
openButton.addEventListener('click', open);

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
