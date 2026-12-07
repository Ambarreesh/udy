import {
  site, chapters, tocChapters, motifs, journey, words, publication, author,
  chapterById, readMinutes, chapterLabel,
} from './content.js';
import { coverCanvas } from './covers.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const M = { vh: window.innerHeight, heroTop: 0, heroSpan: 1, jTop: 0, jSpan: 1, qTop: 0, qH: 0, links: [] };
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
  if (lenis || reduce || !window.Lenis) return;
  // wheel and trackpad only: touch keeps the phone's own scrolling, which is already smooth
  lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', onScroll);
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
// the Lenis script is deferred, so it is ready by DOMContentLoaded; no need to wait for every image
if (document.readyState !== 'loading') startLenis();
else document.addEventListener('DOMContentLoaded', startLenis);
window.addEventListener('load', startLenis);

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

const navLinks = $$('.nav__links a');
let lastY = 0;
let navCurrent;
function updateNav(y) {
  nav.classList.toggle('is-solid', y > M.vh * 0.9);
  nav.classList.toggle('is-hidden', y > lastY && y > M.heroTop + M.heroSpan + 200 && menu.hidden);
  lastY = y;
  let current = null;
  navLinks.forEach((a, i) => { if (M.links[i] - y < M.vh * 0.4) current = a; });
  if (current === navCurrent) return;
  navCurrent = current;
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
    const root = document.documentElement;
    book = createBook(canvas, {
      site, chapter: chapters[0], coverImg: await coverReady, reduce,
      // if the browser takes the graphics context away (low memory, GPU reset), show the cover picture instead
      onLost: () => root.classList.add('gl-lost'),
      onRestored: () => root.classList.remove('gl-lost'),
    });
    onScroll();
    await book.ready;
    root.classList.add('has-3d');
  } catch (err) {
    console.warn('3D book unavailable, using CSS book', err);
    document.documentElement.classList.add('no-3d');
  }
})();

// the book itself is clickable: it opens (scrolls to the end of the hero)
let hoverPt = null;
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !book) return;
  const queued = hoverPt;
  hoverPt = [e.clientX, e.clientY];
  if (queued) return;
  requestAnimationFrame(() => {
    if (!hoverPt) return;
    const over = book.hits(hoverPt[0], hoverPt[1]);
    hoverPt = null;
    book.setHover(over && heroProgress < 0.15);
    canvas.style.cursor = over ? 'pointer' : 'default';
  });
});
canvas.addEventListener('pointerleave', () => book?.setHover(false));
canvas.addEventListener('click', (e) => {
  if (!book?.hits(e.clientX, e.clientY)) return;
  if (heroProgress < 0.9) scrollToEl(hero.offsetTop + hero.offsetHeight - window.innerHeight);
  else location.href = 'read.html?c=prayer';
});

let heroProgress = -1;
function updateHero(y) {
  if (document.documentElement.classList.contains('no-3d')) return;
  const p = clamp((y - M.heroTop) / M.heroSpan);
  if (p === heroProgress) return;
  heroProgress = p;
  book?.setProgress(p);
  const fade = ss(0.03, 0.22, p);
  const end = ss(0.84, 0.96, p);
  stage.style.setProperty('--p', p.toFixed(4));
  stage.style.setProperty('--fade', fade.toFixed(3));
  stage.style.setProperty('--open', ss(0.02, 0.42, p).toFixed(3));
  stage.style.setProperty('--end', end.toFixed(3));
  heroCopy.toggleAttribute('inert', fade > 0.6);
  const count = String(Math.round(p * 100)).padStart(3, '0');
  if (heroCount.textContent !== count) heroCount.textContent = count;
  heroEnd.classList.toggle('is-on', end > 0.05);
}

/* ---------- contents: list + live preview card ---------- */
const toc = $('[data-toc]');
const done = (() => { try { return JSON.parse(localStorage.getItem('bb:done') || '[]'); } catch { return []; } })();
toc.innerHTML = tocChapters.map((c, i) => `
  <li data-i="${i}">
    <a href="read.html?c=${c.id}">
      <span class="toc__num" aria-hidden="true">${c.number ? String(c.number).padStart(2, '0') : '—'}</span>
      <span class="toc__title">${esc(c.title)}</span>
      <span class="toc__time">${readMinutes(c)} min${done.includes(c.id) ? '<span class="toc__state">Read</span>' : saved?.id === c.id ? '<span class="toc__state">Reading</span>' : ''}</span>
      <span class="toc__summary">${esc(chapterLabel(c))}: ${esc(c.summary)}</span>
    </a>
  </li>`).join('');

const tocItems = $$('li', toc);
const tocCard = $('[data-toc-card]');
const tocPlate = $('.toc-card__plate', tocCard);
const tocPhoto = Object.assign(document.createElement('img'), { className: 'toc-card__photo', decoding: 'async', alt: '' });
tocPlate.prepend(tocPhoto);
let tocActive = -1;
function setActive(i) {
  if (i === tocActive) return;
  tocActive = i;
  const c = tocChapters[i];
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
  // the chapter's first photograph, if it has one
  const b = c.body.find((x) => x.img || x.row);
  const ph = b && (b.img || b.row[0]);
  tocPlate.classList.toggle('has-photo', !!ph);
  tocPhoto.classList.toggle('is-on', false);
  if (ph) {
    tocPhoto.onload = () => tocPhoto.classList.add('is-on');
    tocPhoto.src = ph.src;
    if (tocPhoto.complete) tocPhoto.classList.add('is-on');
  }
}
toc.addEventListener('pointerover', (e) => { const li = e.target.closest('li'); if (li) setActive(+li.dataset.i); });
toc.addEventListener('focusin', (e) => { const li = e.target.closest('li'); if (li) setActive(+li.dataset.i); });
setActive(0);
window.addEventListener('load', () => { const i = tocActive; tocActive = -1; setActive(i); });

/* ---------- journey ---------- */
const track = $('[data-journey]');
track.innerHTML = journey.map((j, i) => `
  <li class="journey__item">
    <div class="plate plate--photo"><img src="${j.img.src}" alt="${esc(j.img.alt)}" width="${j.img.w}" height="${j.img.h}" loading="lazy" decoding="async"><span class="plate__day" aria-hidden="true">${esc(j.era)}</span></div>
    <div class="journey__meta"><span class="journey__step">${String(i + 1).padStart(2, '0')} / ${String(journey.length).padStart(2, '0')}</span><span class="label label--plain">${esc(j.era)}</span></div>
    <h3><a href="read.html?c=${j.chapter}">${esc(j.title)}</a></h3>
    <p>${esc(j.text)}</p>
  </li>`).join('') + `
  <li class="journey__item journey__item--cta">
    <p class="label label--plain">Chapters 7 to 13</p>
    <h3>Seven Days of Worship</h3>
    <p>Each day has its deity, a mantra in Sanskrit and Tamil, and what the mantra means.</p>
    <a class="btn btn--dark" href="read.html?c=monday">Start with Monday <svg class="arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>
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
  journeyP = -1;
}
let journeyP = -1;
function updateJourney(y) {
  if (!hScroll) return;
  const p = clamp((y - M.jTop) / M.jSpan);
  if (p === journeyP) return;
  journeyP = p;
  track.style.transform = `translate3d(${(-p * +jSec.dataset.dist).toFixed(1)}px,0,0)`;
  jProgress.style.setProperty('--jp', p.toFixed(4));
  const n = String(Math.min(journey.length, 1 + Math.floor(p * journey.length))).padStart(2, '0');
  if (jCount.textContent !== n) jCount.textContent = n;
}

/* ---------- words ---------- */
const quote = $('[data-reveal-words]');
quote.innerHTML = words.feature.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
const wordEls = $$('.w', quote);
{
  const fc = chapterById(words.featureFrom);
  const fl = $('[data-feature-link]');
  fl.href = `read.html?c=${fc.id}`;
  fl.textContent = `${chapterLabel(fc)}: ${fc.title}`;
}
$('[data-words]').innerHTML = words.more.map((q) => {
  const c = chapterById(q.from);
  return `<li><q>${esc(q.text)}</q><a class="link" href="read.html?c=${c.id}">${esc(chapterLabel(c))}: ${esc(c.title)}</a></li>`;
}).join('');
let wordsP = -1;
function updateWords(y) {
  if (reduce) return;
  const vh = M.vh;
  const top = M.qTop - y;
  const p = clamp((vh * 0.85 - top) / (vh * 0.85 - vh * 0.25 + M.qH * 0.4));
  if (p === wordsP) return; // off screen, or nothing moved: leave the words alone
  wordsP = p;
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
if (author.portrait) {
  const p = author.portrait;
  $('[data-portrait]').innerHTML = `<img src="${p.src}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async">`;
}
$$('[data-chapter-count]').forEach((el) => (el.textContent = tocChapters.length));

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
// only links that go somewhere: placeholder '#' links stay hidden until real ones are added
const social = site.social.filter((s) => s.href && s.href !== '#');
$('[data-social]').innerHTML = social.map((s) => `<li><a class="link" href="${s.href}" target="_blank" rel="noopener">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></li>`).join('');
$('[data-social]').hidden = !social.length;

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
  if (data._honey) return; // a bot filled the hidden field
  delete data._honey;
  const btn = form.querySelector('[type=submit]');
  const label = btn.innerHTML;
  const first = data.name.trim().split(/\s+/)[0];
  if (!site.contactEndpoint) { openMail(data); return; }

  btn.disabled = true;
  btn.textContent = 'Sending…';
  setStatus('', '');
  try {
    await sendMessage(data);
    form.reset();
    setStatus('is-ok', `Thank you, ${esc(first)}. Your message has been sent to ${esc(author.name)}.`);
  } catch (err) {
    // the message is kept in the form, and can go by email in one step
    const why = /activat/i.test(err.message)
      ? 'The contact form is waiting to be switched on (a one-time step in Meenakshi’s inbox).'
      : 'The form couldn’t reach the mail service just now.';
    setStatus('is-error', `${why} Your message is still here. <button type="button" class="btn btn--accent form__fallback">Send it by email instead</button>`);
    status.querySelector('button').addEventListener('click', () => openMail(data));
  } finally {
    btn.disabled = false;
    btn.innerHTML = label;
  }
});

function setStatus(cls, html) {
  status.className = `form__status ${cls}`.trim();
  status.innerHTML = html;
}

/** Sends the message through FormSubmit to the author's inbox. Rejects on any failure. */
async function sendMessage(data) {
  const clip = (v, max = 4000) => String(v || '').trim().slice(0, max);
  const body = {
    name: clip(data.name, 200), email: clip(data.email, 200), subject: clip(data.subject, 200), message: clip(data.message),
    _subject: `Bharat Brahmee website: ${clip(data.subject, 200) || `a message from ${clip(data.name, 200)}`}`,
    _replyto: clip(data.email, 200), _template: 'table', _captcha: 'false',
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(site.contactEndpoint, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || String(out.success) === 'false') throw new Error(out.message || `HTTP ${res.status}`);
  } finally {
    clearTimeout(timer);
  }
}

/** Opens the visitor's own email app with the message written out, addressed to the author. */
function openMail(data) {
  const subject = data.subject || `A message from ${data.name}`;
  const body = `${data.message}\n\n${data.name}\n${data.email}`;
  location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  setStatus('', 'Your email app should now open with the message ready. Press Send there to deliver it.');
}

/* ---------- scroll reveals ---------- */
// Each block rises gently into place as it comes into view, and blocks arriving together follow one another.
// Once in, the reveal classes come off, so every element's own hover and transitions apply again.
const REVEAL = [
  '.about .label', '.about__statement', '.about__prose', '.about__expect > li',
  '.contents .section-head > *', '.toc > li', '.toc-card',
  '.journey__head > *',
  '.words .wrap > .label', '.words__feature figcaption', '.words__list > li',
  '.author__portrait', '.author__text > *',
  '.publication__book', '.publication__text > *', '.stats > div', '.publication__details > div',
  '.contact__intro > *', '.form',
  '.footer__brahmi', '.footer__row > *',
];
if (!reduce && 'IntersectionObserver' in window) {
  const items = $$(REVEAL.join(','));
  const settle = (el) => { el.classList.remove('rv', 'is-in'); el.style.removeProperty('--rv-d'); };
  const revealIO = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, k) => {
      const el = e.target;
      revealIO.unobserve(el);
      const delay = Math.min(k, 7) * 85;
      el.style.setProperty('--rv-d', `${delay}ms`);
      el.classList.add('is-in');
      setTimeout(() => settle(el), 1300 + delay);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  items.forEach((el) => { el.classList.add('rv'); revealIO.observe(el); });
}

/* ---------- scroll + resize loop ---------- */
// Positions are measured once (and again whenever the page changes size), so each scroll frame
// is only arithmetic and style writes: no layout reads, no forced reflow.
function measure() {
  const y = window.scrollY;
  const top = (el) => el.getBoundingClientRect().top + y;
  M.vh = window.innerHeight;
  M.heroTop = top(hero);
  M.heroSpan = Math.max(1, hero.offsetHeight - M.vh);
  M.jTop = top(jSec);
  M.jSpan = Math.max(1, jSec.offsetHeight - M.vh);
  M.qTop = top(quote);
  M.qH = quote.offsetHeight;
  M.links = navLinks.map((a) => { const t = $(a.getAttribute('href')); return t ? top(t) : Infinity; });
  heroProgress = journeyP = wordsP = -1; // redraw everything at the new positions
}
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const y = window.scrollY;
    updateHero(y);
    updateNav(y);
    updateJourney(y);
    updateWords(y);
  });
}
function relayout() {
  layoutJourney();
  measure();
  onScroll();
}
let resizeRaf = 0;
const queueRelayout = () => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(relayout); };
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', queueRelayout);
// fonts, photos and the journey's height can all move things: re-measure when the page's height changes
new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
relayout();
window.addEventListener('load', () => { relayout(); lenis?.resize?.(); });
