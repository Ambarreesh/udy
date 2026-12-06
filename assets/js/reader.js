import { site, chapters, chapterById, readMinutes, chapterLabel } from './content.js';
import { starSVG } from './star.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

$$('[data-store]').forEach((a) => (a.href = site.storeUrl));

const article = $('[data-chapter]');
const titleEl = $('[data-rbar-title]');
const bar = $('[data-rbar]');
const progressEl = $('[data-progress]');
const toast = $('[data-toast]');

let current = null;
let done = new Set(store.get('bb:done', []));

/* ---------- render ---------- */
const langAttr = (b) => (b.lang ? ` lang="${b.lang}"` : '');
const itemHTML = (it) => (Array.isArray(it) ? `<strong>${esc(it[0])}:</strong> ${esc(it[1])}` : esc(it));
function blockHTML(b) {
  if (typeof b === 'string') return `<p>${esc(b)}</p>`;
  if (b.h) return `<h2 class="rh"${langAttr(b)}>${esc(b.h)}</h2>`;
  if (b.verse) return `<p class="verse" lang="sa-Latn">${b.verse.map(esc).join('<br>')}</p>`;
  if (b.ul) return `<ul class="rlist"${langAttr(b)}>${b.ul.map((i) => `<li>${itemHTML(i)}</li>`).join('')}</ul>`;
  if (b.ol) return `<ol class="rlist rlist--num"${langAttr(b)}>${b.ol.map((i) => `<li>${itemHTML(i)}</li>`).join('')}</ol>`;
  if (b.q) return `<blockquote class="pull"><p>${esc(b.q)}</p></blockquote>`;
  if (b.call) return `<p class="call${b.big ? ' call--big' : ''}">${esc(b.call)}</p>`;
  if (b.note) return `<p class="note">${esc(b.note)}</p>`;
  return '';
}
function chapterHTML(c) {
  const i = chapters.indexOf(c);
  const next = chapters[i + 1];
  const prev = chapters[i - 1];
  const body = c.body.map(blockHTML).join('');
  const end = next
    ? `<a class="end__next" href="?c=${next.id}" data-go="${next.id}">
         <small>Next: ${esc(chapterLabel(next))}</small>
         <strong>${esc(next.title)}</strong>
       </a>
       <div class="end__row">
         ${prev ? `<a href="?c=${prev.id}" data-go="${prev.id}">Previous: ${esc(prev.title)}</a>` : '<span></span>'}
         <a href="index.html#contents">All chapters</a>
       </div>`
    : `<div class="end__fin">
         <h2>The end</h2>
         <p>Thank you for reading <em>Bharat Brahmee</em>.</p>
         <a class="btn btn--accent" href="${site.storeUrl}" target="_blank" rel="noopener">Buy the print edition</a>
         <a class="btn btn--dark" href="index.html#contact">Write to the author</a>
       </div>`;
  return `
    <header class="opener">
      <div class="opener__plate">${starSVG('opener__star')}</div>
      <p class="opener__label">${esc(chapterLabel(c))}</p>
      <h1>${esc(c.title)}</h1>
      ${c.subtitle ? `<p class="opener__sub">${esc(c.subtitle)}</p>` : ''}
      <p class="opener__theme">${readMinutes(c)} min read</p>
    </header>
    ${body}
    <footer class="end">
      <div class="end__orn" aria-hidden="true">${starSVG()}</div>
      ${end}
    </footer>`;
}

function show(id, { restore = false, push = true } = {}) {
  const c = chapterById(id) || chapters[0];
  const swap = () => {
    current = c;
    article.innerHTML = chapterHTML(c);
    document.title = `${c.title}: ${chapterLabel(c)} | Bharat Brahmee`;
    titleEl.textContent = `${chapterLabel(c)}: ${c.title}`;
    if (push) history.pushState({ id: c.id }, '', `?c=${c.id}`);
    renderToc();
    const saved = store.get('bb:progress', null);
    if (restore && saved?.id === c.id && saved.ratio > 0.02) {
      requestAnimationFrame(() => {
        window.scrollTo(0, saved.ratio * (document.documentElement.scrollHeight - innerHeight));
        showToast('Picked up where you left off.', 'Start of chapter', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
      });
    } else window.scrollTo(0, 0);
    save();
  };

  if (!current || reduce) {
    swap();
    article.focus({ preventScroll: true });
    return;
  }
  article.classList.add('is-leaving');
  setTimeout(() => {
    swap();
    article.classList.remove('is-leaving');
    article.classList.add('is-entering');
    requestAnimationFrame(() => requestAnimationFrame(() => article.classList.remove('is-entering')));
    article.focus({ preventScroll: true });
  }, 280);
}

/* ---------- navigation ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-go]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  toc.open && toc.close();
  show(a.dataset.go);
});
window.addEventListener('popstate', (e) => show(e.state?.id || new URLSearchParams(location.search).get('c'), { push: false }));
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const i = chapters.indexOf(current);
  if (e.key === 'ArrowRight' && chapters[i + 1]) show(chapters[i + 1].id);
  if (e.key === 'ArrowLeft' && chapters[i - 1]) show(chapters[i - 1].id);
});

/* ---------- contents drawer ---------- */
const toc = $('[data-toc]');
function renderToc() {
  const total = chapters.length;
  $('[data-toc-meta]').textContent = `${done.size} of ${total} read`;
  $('[data-toc-list]').innerHTML = chapters.map((c) => `
    <li><a href="?c=${c.id}" data-go="${c.id}" ${c === current ? 'aria-current="page"' : ''}>
      <span class="d-num" aria-hidden="true">${c.number ? String(c.number).padStart(2, '0') : '—'}</span>
      <span><span class="d-title">${esc(c.title)}</span><span class="d-theme">${esc(c.subtitle || c.theme)}</span></span>
      <span class="d-state ${done.has(c.id) ? 'is-done' : ''}">${done.has(c.id) ? 'Read' : `${readMinutes(c)} min`}</span>
    </a></li>`).join('');
}
$('[data-open-toc]').addEventListener('click', () => {
  toc.showModal();
  $('[aria-current="page"]', toc)?.scrollIntoView({ block: 'center' });
});
$('[data-close-toc]').addEventListener('click', () => toc.close());
toc.addEventListener('click', (e) => { if (e.target === toc) toc.close(); });

/* ---------- settings ---------- */
const prefs = { size: 2, spacing: 'normal', theme: 'night', ...store.get('bb:reader', {}) };
function applyPrefs() {
  root.style.setProperty('--rs', prefs.size);
  root.dataset.spacing = prefs.spacing;
  root.dataset.theme = prefs.theme;
  $('[data-size-out]').textContent = `${Math.round(((16 + prefs.size * 2) / 20) * 100)}%`;
  $('[data-size="-1"]').disabled = prefs.size <= 0;
  $('[data-size="1"]').disabled = prefs.size >= 4;
  $$('[data-spacing]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.spacing === prefs.spacing)));
  $$('[data-theme-btn]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.themeBtn === prefs.theme)));
  const meta = { paper: '#F6F0E7', dusk: '#1E1714', night: '#0A0909' }[prefs.theme];
  $('meta[name="theme-color"]').setAttribute('content', meta);
  store.set('bb:reader', prefs);
}
$$('[data-size]').forEach((b) => b.addEventListener('click', () => {
  const ratio = scrollRatio();
  prefs.size = Math.min(4, Math.max(0, prefs.size + +b.dataset.size));
  applyPrefs();
  window.scrollTo(0, ratio * (document.documentElement.scrollHeight - innerHeight));
}));
$$('[data-spacing]').forEach((b) => b.addEventListener('click', () => { prefs.spacing = b.dataset.spacing; applyPrefs(); }));
$$('[data-theme-btn]').forEach((b) => b.addEventListener('click', () => { prefs.theme = b.dataset.themeBtn; applyPrefs(); }));
applyPrefs();

/* ---------- progress, autosave, auto-hiding bar ---------- */
const scrollRatio = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
};
function save() {
  if (!current) return;
  const ratio = scrollRatio();
  store.set('bb:progress', { id: current.id, ratio, t: Date.now() });
  if (ratio > 0.92 && !done.has(current.id)) {
    done.add(current.id);
    store.set('bb:done', [...done]);
    renderToc();
  }
}
let lastY = scrollY, saveTimer = 0, ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const y = scrollY;
    progressEl.style.setProperty('--rp', scrollRatio().toFixed(4));
    const opener = $('.opener h1', article);
    titleEl.classList.toggle('is-on', !!opener && opener.getBoundingClientRect().bottom < 64);
    const nearEnd = scrollRatio() > 0.97;
    bar.classList.toggle('is-hidden', y > lastY + 2 && y > 200 && !nearEnd);
    if (y < lastY - 2) bar.classList.remove('is-hidden');
    lastY = y;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 400);
  });
}, { passive: true });
bar.addEventListener('focusin', () => bar.classList.remove('is-hidden'));

/* ---------- toast ---------- */
let toastTimer = 0;
function showToast(msg, action, fn) {
  toast.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}`;
  if (action) toast.querySelector('button').addEventListener('click', () => { fn(); hideToast(); });
  requestAnimationFrame(() => toast.classList.add('is-on'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 6000);
}
function hideToast() { toast.classList.remove('is-on'); }

/* ---------- start ---------- */
const param = new URLSearchParams(location.search).get('c');
const saved = store.get('bb:progress', null);
const startId = param || saved?.id || chapters[0].id;
history.replaceState({ id: startId }, '', `?c=${startId}`);
show(startId, { restore: !param || param === saved?.id, push: false });
