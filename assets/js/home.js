import {
  site, chapters, motifs, journey, words, publication, author,
  chapterById, readMinutes, chapterLabel,
} from './content.js';
import { coverCanvas } from './covers.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- static bits from content ---------- */
$$('[data-brahmi]').forEach((el) => (el.textContent = site.brahmi));
$$('[data-author-name]').forEach((el) => (el.textContent = author.name));
$$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
$$('[data-store]').forEach((el) => (el.href = site.storeUrl));
$$('[data-email]').forEach((el) => { el.href = `mailto:${site.email}`; el.textContent = site.email; });

/* ---------- resume reading ---------- */
const saved = (() => { try { return JSON.parse(localStorage.getItem('bb:progress') || 'null'); } catch { return null; } })();
if (saved && chapterById(saved.id)) {
  const c = chapterById(saved.id);
  $$('[data-resume-link]').forEach((a) => {
    a.href = `read.html?c=${c.id}`;
    a.textContent = a.hasAttribute('data-resume-long') ? `Continue: ${c.title}` : 'Continue reading';
  });
}

/* ---------- smooth scroll ---------- */
let lenis = null;
function startLenis() {
  if (reduce || !window.Lenis) return;
  lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
if (document.readyState === 'complete') startLenis();
else window.addEventListener('load', startLenis);

function scrollToEl(target, offset = 0) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else (typeof target === 'number' ? window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  const el = id === '#top' ? document.body : $(id);
  if (!el) return;
  e.preventDefault();
  closeMenu();
  scrollToEl(id === '#top' ? 0 : el);
  history.replaceState(null, '', id === '#top' ? location.pathname : id);
});

/* ---------- nav ---------- */
const nav = $('.nav');
const menuBtn = $('.nav__menu');
const menu = $('#menu');
function openMenu() {
  menu.hidden = false;
  requestAnimationFrame(() => menu.classList.add('is-open'));
  menuBtn.setAttribute('aria-expanded', 'true');
  lenis?.stop();
}
function closeMenu() {
  if (menu.hidden) return;
  menu.classList.remove('is-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  lenis?.start();
  setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 700);
}
menuBtn.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

const toned = $$('[data-tone]').filter((el) => el !== nav);
const navLinks = $$('.nav__links a');
let lastY = 0;
function updateNav(y) {
  const probe = 40;
  const sec = toned.find((el) => { const r = el.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
  nav.classList.toggle('is-solid', y > window.innerHeight * 0.9);
  const heroEnd = $('.hero').offsetHeight - window.innerHeight;
  nav.classList.toggle('is-hidden', y > lastY && y > heroEnd + 200 && menu.hidden);
  lastY = y;
  let current = null;
  for (const a of navLinks) {
    const t = $(a.getAttribute('href'));
    if (t && t.getBoundingClientRect().top < window.innerHeight * 0.4) current = a;
  }
  navLinks.forEach((a) => a.toggleAttribute('aria-current', a === current));
}


/* ---------- marquee of themes ---------- */
const themes = motifs;
const group = `<div class="marquee__group">${themes.map((t) => `<span class="marquee__item">${esc(t)}<svg aria-hidden="true"><use href="#i-star"/></svg></span>`).join('')}</div>`;
$('[data-marquee]').innerHTML = group + group;

/* ---------- hero: 3D book ---------- */
const hero = $('.hero');
const stage = $('.hero__stage');
const heroCopy = $('.hero__copy');
const heroEnd = $('.hero__end');
const canvas = $('.hero__canvas');
const heroCount = $('[data-hero-count]');
let book = null;

async function fontsReady() {
  const loads = [
    document.fonts.load('400 80px "Rozha One"'),
    document.fonts.load('400 32px Literata'),
    document.fonts.load('600 32px Literata'),
    document.fonts.load('700 80px Geist'),
    document.fonts.load('italic 300 32px Literata'),
    document.fonts.load('400 60px "Noto Sans Brahmi"', site.brahmi),
  ];
  await Promise.race([Promise.allSettled(loads), new Promise((r) => setTimeout(r, 2500))]);
}

const COVER_SRC = 'assets/img/cover.jpg';
const coverImg = new Image();
coverImg.src = COVER_SRC;
const coverReady = coverImg.decode().then(() => coverImg, () => null);

async function cssBookCover() {
  const img = await coverReady;
  const url = img ? COVER_SRC : coverCanvas(site, 'color').toDataURL('image/jpeg', 0.86);
  $('.hero__fallback').style.backgroundImage = `url(${url})`;
  $$('.cssbook__front').forEach((el) => (el.style.backgroundImage = `url(${url})`));
}

(async () => {
  await fontsReady();
  await cssBookCover();
  const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (reduce || !webgl) { document.documentElement.classList.add('no-3d'); return; }
  try {
    const { createBook } = await import('./book3d.js');
    book = createBook(canvas, { site, chapter: chapters[0], coverImg: await coverReady, reduce });
    document.documentElement.classList.add('has-3d');
    onScroll();
  } catch (err) {
    console.warn('3D book unavailable, using CSS book', err);
    document.documentElement.classList.add('no-3d');
  }
})();

// the book itself is clickable: it opens (scrolls to the end of the hero)
canvas.addEventListener('pointermove', (e) => {
  const over = book?.hits(e.clientX, e.clientY);
  book?.setHover(over && heroProgress < 0.15);
  canvas.style.cursor = over ? 'pointer' : 'default';
});
canvas.addEventListener('pointerleave', () => book?.setHover(false));
canvas.addEventListener('click', (e) => {
  if (!book?.hits(e.clientX, e.clientY)) return;
  if (heroProgress < 0.9) scrollToEl(hero.offsetTop + hero.offsetHeight - window.innerHeight);
  else location.href = 'read.html?c=prayer';
});

let heroProgress = 0;
function updateHero() {
  if (document.documentElement.classList.contains('no-3d')) return;
  const r = hero.getBoundingClientRect();
  const total = hero.offsetHeight - window.innerHeight;
  const p = clamp(-r.top / total);
  heroProgress = p;
  book?.setProgress(p);
  const fade = ss(0.03, 0.22, p);
  const end = ss(0.84, 0.96, p);
  stage.style.setProperty('--p', p.toFixed(4));
  stage.style.setProperty('--fade', fade.toFixed(3));
  stage.style.setProperty('--open', ss(0.02, 0.42, p).toFixed(3));
  stage.style.setProperty('--end', end.toFixed(3));
  heroCopy.toggleAttribute('inert', fade > 0.6);
  heroCount.textContent = String(Math.round(p * 100)).padStart(3, '0');
  heroEnd.classList.toggle('is-on', end > 0.05);
}

/* ---------- contents: list + live preview card ---------- */
const toc = $('[data-toc]');
const done = (() => { try { return JSON.parse(localStorage.getItem('bb:done') || '[]'); } catch { return []; } })();
toc.innerHTML = chapters.map((c, i) => `
  <li data-i="${i}">
    <a href="read.html?c=${c.id}">
      <span class="toc__num" aria-hidden="true">${c.number ? String(c.number).padStart(2, '0') : '—'}</span>
      <span class="toc__title">${esc(c.title)}</span>
      <span class="toc__time">${readMinutes(c)} MIN${done.includes(c.id) ? '<span class="toc__state">READ</span>' : saved?.id === c.id ? '<span class="toc__state">IN PROGRESS</span>' : ''}</span>
      <span class="toc__summary">${esc(chapterLabel(c))}: ${esc(c.summary)}</span>
    </a>
  </li>`).join('');

const tocItems = $$('li', toc);
const tocCard = $('[data-toc-card]');
let tocActive = -1;
function setActive(i) {
  if (i === tocActive) return;
  tocActive = i;
  const c = chapters[i];
  tocItems.forEach((li, k) => li.classList.toggle('is-active', k === i));
  const li = tocItems[i];
  toc.style.setProperty('--mk-y', `${li.offsetTop + 10}px`);
  toc.style.setProperty('--mk-h', `${li.offsetHeight - 20}px`);
  $('[data-toc-num]').textContent = String(c.number).padStart(2, '0');
  $('[data-toc-sub]').textContent = c.subtitle || '';
  if (!reduce) { tocCard.classList.remove('is-swap'); void tocCard.offsetWidth; tocCard.classList.add('is-swap'); }
  $('[data-toc-meta]').textContent = c.number ? `${chapterLabel(c)}, ${c.theme}` : chapterLabel(c);
  $('[data-toc-title]').textContent = c.title;
  $('[data-toc-summary]').textContent = c.summary;
}
toc.addEventListener('pointerover', (e) => { const li = e.target.closest('li'); if (li) setActive(+li.dataset.i); });
toc.addEventListener('focusin', (e) => { const li = e.target.closest('li'); if (li) setActive(+li.dataset.i); });
setActive(0);
window.addEventListener('load', () => { const i = tocActive; tocActive = -1; setActive(i); });

/* ---------- journey ---------- */
const track = $('[data-journey]');
track.innerHTML = journey.map((j, i) => `
  <li class="journey__item">
    <div class="plate" data-tone="${j.tone}" aria-hidden="true"><span class="plate__day">${esc(j.abbr)}</span></div>
    <div class="journey__meta"><span class="journey__step">${String(i + 1).padStart(2, '0')} / ${String(journey.length).padStart(2, '0')}</span><span class="label label--plain">${esc(j.era)}</span></div>
    <h3>${esc(j.title)}</h3>
    <p>${esc(j.text)}</p>
  </li>`).join('') + `
  <li class="journey__item journey__item--cta">
    <p class="label label--plain">Chapter 5</p>
    <h3>Seven Days of Worship</h3>
    <p>Each day, its prayer, and the Upanishad teaching Aham Brahmasmi.</p>
    <a class="btn btn--dark" href="read.html?c=seven-days">Read the chapter <svg class="arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>
  </li>`;

const jSec = $('.journey');
const jProgress = $('.journey__progress');
const jCount = $('[data-journey-count]');
$('[data-journey-total]').textContent = String(journey.length).padStart(2, '0');
let hScroll = false;
function layoutJourney() {
  hScroll = !reduce && window.innerWidth > 900;
  jSec.classList.toggle('is-hscroll', hScroll);
  if (hScroll) {
    const dist = track.scrollWidth - window.innerWidth;
    jSec.style.height = `${window.innerHeight + Math.max(0, dist)}px`;
    jSec.dataset.dist = dist;
  } else {
    jSec.style.height = '';
    track.style.transform = '';
  }
}
function updateJourney() {
  if (!hScroll) return;
  const r = jSec.getBoundingClientRect();
  const total = jSec.offsetHeight - window.innerHeight;
  const p = clamp(-r.top / total);
  track.style.transform = `translate3d(${-p * +jSec.dataset.dist}px,0,0)`;
  jProgress.style.setProperty('--jp', p.toFixed(4));
  jCount.textContent = String(Math.min(journey.length, 1 + Math.floor(p * journey.length))).padStart(2, '0');
}

/* ---------- words ---------- */
const quote = $('[data-reveal-words]');
quote.innerHTML = words.feature.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
const wordEls = $$('.w', quote);
$('[data-feature-link]').href = `read.html?c=${words.featureFrom}`;
$('[data-words]').innerHTML = words.more.map((q) => {
  const c = chapterById(q.from);
  return `<li><q>${esc(q.text)}</q><a class="link" href="read.html?c=${c.id}">${esc(chapterLabel(c))}: ${esc(c.title)}</a></li>`;
}).join('');
function updateWords() {
  if (reduce) return;
  const r = quote.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = clamp((vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.25 + r.height * 0.4));
  const n = wordEls.length;
  wordEls.forEach((w, i) => {
    const v = clamp(p * n * 1.15 - i);
    w.style.setProperty('--o', (0.14 + 0.86 * v).toFixed(3));
    w.classList.toggle('is-hot', v > 0.05 && v < 1 && p < 0.98);
  });
}

/* ---------- author ---------- */
$('[data-author-bio]').innerHTML = author.bio.map((p) => `<p>${esc(p)}</p>`).join('');
$('[data-interests]').innerHTML = author.interests.map((i) => `<li>${esc(i)}</li>`).join('');

/* ---------- publication ---------- */
$('[data-publication]').innerHTML = publication.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
const cssbook = $('[data-cssbook]');
const pubBook = $('.publication__book');
pubBook.addEventListener('pointermove', (e) => {
  const r = pubBook.getBoundingClientRect();
  cssbook.style.setProperty('--rx', (((e.clientX - r.left) / r.width - 0.5) * 40).toFixed(1));
  cssbook.style.setProperty('--ry', (((e.clientY - r.top) / r.height - 0.5) * -14).toFixed(1));
});
pubBook.addEventListener('pointerleave', () => { cssbook.style.setProperty('--rx', 0); cssbook.style.setProperty('--ry', 0); });

$('[data-share]').addEventListener('click', async (e) => {
  const data = { title: 'Bharat Brahmee', text: site.tagline, url: location.origin + location.pathname };
  const btn = e.currentTarget;
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); btn.textContent = 'Link copied'; setTimeout(() => (btn.textContent = 'Share this book'), 2400); }
  } catch { /* share sheet dismissed */ }
});

/* ---------- social + contact ---------- */
$('[data-social]').innerHTML = site.social.map((s) => `<li><a class="link" href="${s.href}" rel="noopener">${esc(s.label)}</a></li>`).join('');

const form = $('[data-contact]');
const status = $('[data-form-status]');
const rules = {
  name: (v) => (v.trim() ? '' : 'Enter your name.'),
  email: (v) => (!v.trim() ? 'Enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'),
  message: (v) => (v.trim().length >= 10 ? '' : 'Write a message of at least 10 characters.'),
};
function check(field) {
  const msg = rules[field.name]?.(field.value) ?? '';
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  const err = $(`#e-${field.name}`);
  if (err) err.textContent = msg;
  return !msg;
}
form.addEventListener('blur', (e) => { if (rules[e.target.name] && e.target.value) check(e.target); }, true);
form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fields = ['name', 'email', 'message'].map((n) => form.elements[n]);
  const ok = fields.map(check).every(Boolean);
  if (!ok) { fields.find((f) => f.getAttribute('aria-invalid') === 'true')?.focus(); status.textContent = ''; return; }
  const data = Object.fromEntries(new FormData(form));
  const btn = form.querySelector('[type=submit]');
  if (site.contactEndpoint) {
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const res = await fetch(site.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Message sent. Thank you for writing.';
    } catch {
      status.textContent = `Your message wasn’t sent. Check your connection and try again, or email ${site.email}.`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send message';
    }
  } else {
    const subject = data.subject || `A message from ${data.name}`;
    const body = `${data.message}\n\n${data.name}\n${data.email}`;
    location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Your email app should open with the message ready to send.';
  }
});

/* ---------- scroll + resize loop ---------- */
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const y = window.scrollY;
    updateHero();
    updateNav(y);
    updateJourney();
    updateWords();
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => { layoutJourney(); onScroll(); });
layoutJourney();
onScroll();
window.addEventListener('load', () => { layoutJourney(); onScroll(); lenis?.resize?.(); });
