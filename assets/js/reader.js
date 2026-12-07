/*
  The paged reader.
  1. Geometry: the page size comes from the window: two pages side by side on
     wide screens, one page on phones and portrait tablets.
  2. Pagination: every block of the book is poured into an offscreen page of
     the same size; paragraphs split by words, lists and verses by lines, photos
     move whole. Each page remembers where it starts (chapter, block, word), so
     a change of text size or window keeps the reader on the same passage.
  3. Turning: a leaf with the current page on its front and the next one on its
     back rotates about the spine, with shading on both faces and a shadow cast
     on the pages beneath. It follows a finger or the mouse when dragged.
*/
import { site, chapters } from './content.js';
import { starSVG } from './star.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('[data-stage]');
const book = $('[data-book]');
const slotL = $('[data-slot="l"]');
const slotR = $('[data-slot="r"]');

/* ---------- preferences ---------- */
// text sizes in px; the default (19px) is chosen for comfortable reading at any age
const SIZES = [16, 17.5, 19, 21, 23.5];
const prefs = { size: 2, spacing: 'normal', theme: 'paper', turn: reduce ? 'fade' : 'curl', ...store.get('bb:reader', {}) };
if (prefs.theme === 'dusk') prefs.theme = 'sepia';
if (!['paper', 'sepia', 'night'].includes(prefs.theme)) prefs.theme = 'paper';
if (!(prefs.size >= 0 && prefs.size <= 4)) prefs.size = 2;
prefs.size = Math.round(prefs.size);
root.dataset.theme = prefs.theme;
root.dataset.spacing = prefs.spacing;

const done = new Set(store.get('bb:done', []));

/* ---------- geometry ---------- */
let single = false;
let geo = { W: 0, H: 0 };
const safeTop = (() => {
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.append(p);
  const cs = getComputedStyle(p);
  const v = { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 };
  p.remove();
  return v;
})();

function computeGeometry() {
  const W = root.clientWidth;
  const H = window.innerHeight;
  single = !(W >= 860 && W / H >= 1.15);
  const phone = single && W < 600;
  let pw, ph, top = 0, bottom = 0;
  if (!single) {
    top = 76; bottom = 70;
    const availH = H - top - bottom - 20;
    const availW = W - 2 * 80;
    ph = Math.min(availH, 1040);
    pw = Math.min(ph * 0.7, availW / 2);
    ph = Math.min(ph, pw / 0.6);
  } else if (phone) {
    pw = W; ph = H;
  } else {
    ph = H - 48;
    pw = Math.min(W - 48, ph * 0.76);
  }
  pw = Math.floor(pw); ph = Math.floor(ph);
  const px = Math.round(clamp(pw * 0.085, 20, 58));
  const pt = Math.round(clamp(ph * 0.024, 12, 26)) + (phone ? Math.max(safeTop.top, safeTop.bottom) : 0);
  const fs = SIZES[prefs.size] * (pw < 380 ? 0.94 : 1);
  const hh = Math.round(clamp(fs * 1.7, 24, 34));
  const bh = ph - 2 * pt - 2 * hh;
  geo = { W, H, pw, ph, px, pt, hh, bh, bw: pw - 2 * px, fs };
  const s = root.style;
  s.setProperty('--pw', `${pw}px`);
  s.setProperty('--ph', `${ph}px`);
  s.setProperty('--px', `${px}px`);
  s.setProperty('--pt', `${pt}px`);
  s.setProperty('--hh', `${hh}px`);
  s.setProperty('--bh', `${bh}px`);
  s.setProperty('--fs', `${fs}px`);
  s.setProperty('--stage-top', `${top}px`);
  s.setProperty('--stage-bottom', `${bottom}px`);
  root.classList.toggle('is-single', single);
}

/* ---------- blocks ---------- */
const imgTag = (p, w, h) =>
  `<img data-src="${p.src}" alt="${esc(p.alt)}" width="${Math.round(w)}" height="${Math.round(h)}" style="width:${Math.round(w)}px;height:${Math.round(h)}px" decoding="async" draggable="false">`;

function figure(b, next, room) {
  const { bw, bh } = geo;
  if (b.row) {
    const gap = 8;
    const sum = b.row.reduce((n, p) => n + p.w / p.h, 0);
    const h = Math.min(bh * 0.44, (bw - gap * (b.row.length - 1)) / sum);
    return `<figure class="fig fig--row">${b.row.map((p) => imgTag(p, (p.w / p.h) * h, h)).join('')}</figure>`;
  }
  const p = b.img;
  const a = p.w / p.h;
  const capNext = next && next.caption;
  const maxH = room || (b.full ? bh * (capNext ? 0.82 : 0.97) : b.small ? bh * 0.28 : bh * 0.6);
  const w = Math.min(bw, maxH * a);
  return `<figure class="fig${b.full ? ' fig--full' : ''}">${imgTag(p, w, w / a)}</figure>`;
}

const html = (s) => {
  const t = document.createElement('template');
  t.innerHTML = s.trim();
  return t.content.firstElementChild;
};
const itemHTML = (i) => (Array.isArray(i) ? `<b>${esc(i[0])}</b> – ${esc(i[1])}` : esc(i));

/** A block becomes one of: a paragraph (splits by words), lines (splits between lines) or an atom (moves whole). */
function makeBlock(b, next) {
  if (typeof b === 'string') return { type: 'para', text: b };
  if (b.h) return { type: 'atom', el: html(`<h3 class="kwn">${esc(b.h)}</h3>`) };
  if (b.q) return { type: 'atom', el: html(`<div class="q">${starSVG()}<span>${esc(b.q)}</span></div>`) };
  if (b.call) return { type: 'atom', el: html(`<div class="call">${esc(b.call)}</div>`) };
  if (b.img && b.fill) return { type: 'fill', b };
  if (b.img || b.row) return { type: 'atom', el: html(figure(b, next)) };
  const lines = (cls, items, tag = 'div', itemTag = 'span', lineCls = 'ln') => ({
    type: 'lines',
    n: items.length,
    together: tag === 'div' && items.length <= 6,
    box: (i) => {
      const el = document.createElement(tag);
      el.className = cls;
      if (tag === 'ol' && i) el.start = i + 1;
      return el;
    },
    item: (i) => {
      const el = document.createElement(itemTag);
      if (lineCls) el.className = lineCls;
      el.innerHTML = itemHTML(items[i]);
      return el;
    },
  });
  if (b.verse) return lines(`verse${b.lang === 'ta' ? ' verse--ta' : ''}`, b.verse);
  if (b.meaning) return lines('verse verse--meaning', b.meaning);
  if (b.sign) return lines('call sign', b.sign);
  if (b.caption) return lines(`cap kwp${b.lang === 'ta' ? ' cap--ta' : ''}`, b.caption);
  if (b.ul) return lines('', b.ul, 'ul', 'li', '');
  if (b.ol) return lines('', b.ol, 'ol', 'li', '');
  if (b.affirm) return lines('affirm', b.affirm, 'ul', 'li', '');
  return null;
}

/* ---------- pagination ---------- */
let pages = [];
let chapterStart = [];
const measure = document.createElement('div');
measure.className = 'measure';
measure.setAttribute('aria-hidden', 'true');
measure.innerHTML = '<article class="pg pg--right"><header class="pg__head"></header><div class="pg__body"></div><footer class="pg__foot"></footer></article>';
document.body.append(measure);
const mBody = $('.pg__body', measure);

const fits = () => mBody.scrollHeight <= mBody.clientHeight + 1;

function openerHTML(c) {
  const eyebrow = c.banner ? c.group : `Chapter ${c.number}`;
  return `<header class="op${c.banner ? ' op--banner' : ''}" data-b="-1">
    <img class="op__emblem" data-src="${site.emblem}" alt="" width="64" height="64">
    <p class="op__eyebrow">${esc(eyebrow)}</p>
    <h2 class="op__title">${esc(c.title)}</h2>
    ${c.subtitle ? `<p class="op__sub">${esc(c.subtitle)}</p>` : ''}
  </header>`;
}

function paginate() {
  pages = [{ kind: 'cover', c: -1, a: [-1, 0, 0] }];
  chapterStart = [];

  chapters.forEach((ch, ci) => {
    chapterStart[ci] = pages.length;
    mBody.innerHTML = '';

    const commit = () => {
      if (!mBody.childElementCount) return;
      const first = mBody.firstElementChild;
      const kids = [...mBody.children];
      pages.push({
        kind: 'text',
        c: ci,
        a: [ci, +first.dataset.b, +(first.dataset.w || 0)],
        html: mBody.innerHTML,
        opener: !!mBody.querySelector('.op'),
        center: kids.every((k) => k.matches('.fig, .cap')),
      });
      mBody.innerHTML = '';
    };
    // start a new page, taking along what must not be stranded at the bottom:
    // a photo whose caption comes next, and a heading
    const breakPage = (keepWithPrev) => {
      const carry = [];
      const last = () => mBody.lastElementChild;
      const take = () => { const el = last(); el.remove(); carry.unshift(el); };
      if (keepWithPrev && mBody.childElementCount > 1 && last().matches('.fig')) take();
      while (mBody.childElementCount > 1 && last().matches('.kwn')) take();
      commit();
      carry.forEach((e) => mBody.append(e));
    };

    if (ch.title && !ch.plain) mBody.append(html(openerHTML(ch)));

    ch.body.forEach((b, bi) => {
      const blk = makeBlock(b, ch.body[bi + 1]);
      if (!blk) return;

      // a photo that fills what is left of the page (or a fresh page, if little is left)
      if (blk.type === 'fill') {
        const probe = document.createElement('div');
        mBody.append(probe);
        const room = mBody.getBoundingClientRect().bottom - probe.getBoundingClientRect().top - geo.fs * 1.6;
        probe.remove();
        if (room < geo.bh * 0.5) commit();
        blk.type = 'atom';
        blk.el = html(figure(b, null, room < geo.bh * 0.5 ? geo.bh * 0.97 : room));
      }

      if (blk.type === 'atom') {
        const el = blk.el;
        el.dataset.b = bi;
        mBody.append(el);
        if (fits()) return;
        el.remove();
        if (!mBody.childElementCount) { mBody.append(el); return; }
        breakPage(false);
        mBody.append(el);
        if (!fits() && mBody.childElementCount > 1) {
          el.remove();
          commit();
          mBody.append(el);
        }
        return;
      }

      if (blk.type === 'para') {
        const words = blk.text.split(/\s+/);
        let w0 = 0;
        for (let guard = 0; guard < 200; guard++) {
          const p = document.createElement('p');
          p.dataset.b = bi;
          p.dataset.w = w0;
          if (w0) p.className = 'cont';
          p.textContent = words.slice(w0).join(' ');
          mBody.append(p);
          if (fits()) return;
          let lo = 0;
          let hi = words.length - w0;
          while (hi - lo > 1) {
            const mid = (lo + hi) >> 1;
            p.textContent = words.slice(w0, w0 + mid).join(' ');
            if (fits()) lo = mid; else hi = mid;
          }
          let k = lo;
          const rest = words.length - w0 - k;
          if (rest > 0 && rest < 3 && k > 8) k -= 3 - rest; // no lone word at the top of the next page
          if (k < 5 && mBody.childElementCount > 1) {
            p.remove();
            breakPage(false);
            continue;
          }
          if (k === 0) { p.textContent = words.slice(w0).join(' '); return; }
          p.textContent = words.slice(w0, w0 + k).join(' ');
          p.classList.add('split');
          commit();
          w0 += k;
        }
        return;
      }

      // lines
      let i = 0;
      for (let guard = 0; i < blk.n && guard < 200; guard++) {
        const box = blk.box(i);
        box.dataset.b = bi;
        box.dataset.w = i;
        mBody.append(box);
        let placed = 0;
        while (i < blk.n) {
          const it = blk.item(i);
          box.append(it);
          if (fits()) { i++; placed++; continue; }
          it.remove();
          break;
        }
        if (i >= blk.n) return;
        // a short verse or caption stays in one piece; a list never leaves one item behind
        const keep = blk.together ? placed < blk.n : placed === 1 && blk.n > 2;
        if (keep && placed > 0 && mBody.childElementCount > 1) {
          box.remove();
          i -= placed;
          placed = 0;
        }
        if (placed === 0) {
          box.remove();
          if (!mBody.childElementCount) {
            box.append(blk.item(i)); // one line taller than a page: let it be clipped
            mBody.append(box);
            i++;
            commit();
            continue;
          }
          breakPage(box.classList.contains('kwp'));
          continue;
        }
        commit();
      }
    });
    commit();
    if (pages.length === chapterStart[ci]) pages.push({ kind: 'text', c: ci, a: [ci, 0, 0], html: '', opener: false, center: false });
  });

  pages.push({ kind: 'end', c: chapters.length, a: [chapters.length, 0, 0] });
}

const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
function pageForAnchor(a) {
  let found = 0;
  for (let i = 0; i < pages.length; i++) if (cmp(pages[i].a, a) <= 0) found = i;
  return found;
}
const lastPage = () => pages.length - 1;
const chapterEnd = (ci) => (ci + 1 < chapters.length ? chapterStart[ci + 1] : lastPage()) - 1;

/* ---------- spreads ---------- */
// spread mode: spread 0 is the closed cover on the right; spread s shows pages 2s-1 and 2s
let cur = 0;
const spreadOf = (i) => (single ? i : Math.floor((i + 1) / 2));
const maxSpread = () => spreadOf(lastPage());
const viewPages = (s) => (single ? [s] : [2 * s - 1, 2 * s].filter((i) => i >= 0 && i <= lastPage()));

function endHTML() {
  return `<img class="end__emblem" src="${site.emblem}" alt="" width="72" height="72">
    <h2 class="end__h">Thank you for reading Bharat Brahmee</h2>
    <p class="end__by">by ${esc(site.author)}</p>
    <div class="end__links">
      <a class="is-primary" href="${esc(site.storeUrl)}" target="_blank" rel="noopener">Buy the print edition<span class="visually-hidden"> (opens in a new tab)</span></a>
      <a href="index.html#contact">Write to ${esc(site.author)}</a>
      <button type="button" data-restart>Read again from the cover</button>
    </div>`;
}

function pageEl(i, side) {
  const art = document.createElement('article');
  if (i == null || i < 0 || i > lastPage()) {
    art.className = 'pg pg--empty';
    return art;
  }
  const p = pages[i];
  art.className = `pg pg--${side === 'left' ? 'left' : 'right'}`;
  art.dataset.i = i;
  art.dataset.v = layoutV;
  if (p.kind === 'cover') {
    art.classList.add('pg--cover');
    art.innerHTML = `<img src="${site.cover}" alt="Cover of Bharat Brahmee, from ${esc(site.author)}" draggable="false">`;
    return art;
  }
  const ch = chapters[p.c];
  const head = p.kind === 'end' ? '' : side === 'left' ? site.title : (ch && ch.title) || site.title;
  if (p.kind === 'end') art.classList.add('pg--end');
  if (p.opener) art.classList.add('pg--opener');
  if (p.center) art.classList.add('pg--center');
  const body = p.kind === 'end' ? endHTML() : p.html.replace(/ data-src=/g, ' src=');
  art.innerHTML = `<header class="pg__head"><span>${esc(head)}</span></header><div class="pg__body">${body}</div><footer class="pg__foot">${i}</footer>`;
  return art;
}
const blankEl = () => Object.assign(document.createElement('article'), { className: 'pg pg--blank' });

// Put page i in a slot. The page already there, or one carried by the leaf that just landed, is kept
// rather than rebuilt: rebuilding re-decodes its photographs, which flickers at the end of a turn.
function placePage(slot, i, side, pool = []) {
  const match = (el) => el && el.dataset.i === String(i) && el.dataset.v === String(layoutV) && el.classList.contains(`pg--${side}`);
  if (slot.children.length === 1 && match(slot.firstElementChild)) return;
  slot.replaceChildren(pool.find(match) || pageEl(i, side));
}

function setClosed(s) {
  if (single) { delete book.dataset.closed; return; }
  if (s === 0) book.dataset.closed = 'front';
  else if (2 * s > lastPage()) book.dataset.closed = 'back';
  else delete book.dataset.closed;
}

function setStacks(s) {
  const vp = viewPages(s);
  const f = lastPage() ? vp[0] / lastPage() : 0;
  const layers = (n, dir) => {
    const out = [];
    for (let k = 1; k <= n; k++) out.push(`${dir * k * 1.5}px ${k * 0.6}px 0 -0.5px var(${k % 2 ? '--pg-edge' : '--pg-edge-2'})`);
    return out.join(', ') || 'none';
  };
  book.style.setProperty('--stack-l', layers(Math.round(1 + 5 * f), -1));
  book.style.setProperty('--stack-r', layers(Math.round(1 + 5 * (1 - f)), 1));
}

// where the reader is, kept apart from the spread so that re-layouts never drift
let readAt = null;
let layoutV = 0;
function show(s, fade = false, keepPlace = false, at = null, pool = []) {
  cur = clamp(s, 0, maxSpread());
  if (at != null) readAt = pages[at].a;
  else if (!keepPlace || !readAt) readAt = pages[viewPages(cur)[0]].a;
  if (single) placePage(slotR, cur, 'right', pool);
  else {
    placePage(slotL, 2 * cur - 1, 'left', pool);
    placePage(slotR, 2 * cur, 'right', pool);
  }
  if (fade) {
    [slotL, slotR].forEach((el) => {
      el.classList.remove('is-fading');
      void el.offsetWidth;
      el.classList.add('is-fading');
    });
  }
  setClosed(cur);
  setStacks(cur);
  updateUI();
  afterTurn();
}

// saving and fetching photos wait until the page has settled, so they never cost a frame of a turn
let settleTimer = 0;
function afterTurn() {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    const run = () => { save(); preload(cur); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 400 });
    else run();
  }, 120);
}
window.addEventListener('pagehide', () => { if (pages.length) save(); });

/* ---------- the turning leaf ---------- */
let turning = null;
let queued = 0; // further presses in the same direction while a page is still turning
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const easeLinearOut = (k) => 1 - Math.pow(1 - k, 1.6); // for turns that follow straight on from another

function startTurn(dir) {
  const from = cur;
  const to = cur + dir;
  const leaf = document.createElement('div');
  leaf.className = `leaf leaf--${dir > 0 ? 'next' : 'prev'}`;
  leaf.setAttribute('aria-hidden', 'true');
  let front, back;
  if (single) {
    if (dir > 0) { front = pageEl(from, 'right'); back = blankEl(); slotR.replaceChildren(pageEl(to, 'right')); }
    else { front = pageEl(to, 'right'); back = blankEl(); }
  } else if (dir > 0) {
    front = pageEl(2 * from, 'right');
    back = pageEl(2 * to - 1, 'left');
    slotR.replaceChildren(pageEl(2 * to, 'right'));
  } else {
    front = pageEl(2 * from - 1, 'left');
    back = pageEl(2 * to, 'right');
    slotL.replaceChildren(pageEl(2 * to - 1, 'left'));
  }
  const face = (cls, pg) => {
    const f = document.createElement('div');
    f.className = `leaf__face ${cls}`;
    const sh = document.createElement('i');
    sh.className = 'leaf__shade';
    f.append(pg, sh);
    return f;
  };
  const fFace = face('leaf__front', front);
  const bFace = face('leaf__back', back);
  leaf.append(fFace, bFace);
  book.append(leaf);
  const shades = [fFace.lastChild, bFace.lastChild];
  // shadows on the pages beneath: the one being uncovered, and the one about to be covered
  const castOn = (slot) => {
    const c = document.createElement('i');
    c.className = 'cast';
    slot.append(c);
    return c;
  };
  const under = single ? castOn(slotR) : castOn(dir > 0 ? slotR : slotL);
  const dest = single ? null : castOn(dir > 0 ? slotL : slotR);
  setClosed(to);

  const t = {
    dir, from, to, t: 0, raf: 0, target: 0,
    set(v) {
      t.t = v;
      let angle;
      if (single) angle = dir > 0 ? -180 * v : -180 * (1 - v);
      else angle = dir > 0 ? -180 * v : 180 * v;
      const lift = Math.sin(Math.PI * v);
      leaf.style.transform = `rotateY(${angle}deg)`;
      shades[0].style.opacity = lift;
      shades[1].style.opacity = lift;
      under.style.opacity = single ? lift * 0.9 : (1 - v) * lift * 1.6;
      if (dest) dest.style.opacity = v > 0.5 ? lift * 0.9 : 0;
    },
    animateTo(target, ms, ease = easeInOut) {
      cancelAnimationFrame(t.raf);
      t.target = target;
      const t0 = t.t;
      const dt = target - t0;
      const dur = Math.max(140, ms * Math.abs(dt));
      const start = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - start) / dur);
        t.set(t0 + dt * ease(k));
        if (k < 1) t.raf = requestAnimationFrame(step);
        else t.end();
      };
      t.raf = requestAnimationFrame(step);
    },
    end() {
      cancelAnimationFrame(t.raf);
      $$('.cast', book).forEach((c) => c.remove());
      turning = null;
      const landed = t.target >= 1;
      show(landed ? to : from, false, false, null, [front, back]);
      leaf.remove();
      // presses that came during the turn carry straight on, a little quicker
      if (landed && queued > 0 && canGo(dir)) {
        queued--;
        startTurn(dir).animateTo(1, turnMs() * 0.7, queued ? easeLinearOut : easeInOut);
      } else queued = 0;
    },
    // hurry the rest of the way, keeping the page's speed: no jump, no restart
    hurry() { t.animateTo(t.target, turnMs() * 0.5, easeOut); },
    finish() { queued = 0; t.end(); },
  };
  t.set(0);
  turning = t;
  return t;
}

const turnMs = () => (single ? 640 : 900);
const canGo = (dir) => cur + dir >= 0 && cur + dir <= maxSpread();

function nudge(dir) {
  if (reduce) return;
  book.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-dir * 10}px)` }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-out' });
}

function go(dir) {
  if (turning) {
    if (drag?.turn === turning) return; // a finger is holding this page
    const forward = turning.target >= 1;
    if (dir === turning.dir && forward) { queued = Math.min(queued + 1, 2); turning.hurry(); return; }
    if (dir === turning.dir) { turning.animateTo(1, turnMs() * 0.7, easeOut); return; } // was settling back: send it over
    if (forward) { queued = 0; turning.animateTo(0, turnMs() * 0.6, easeOut); return; } // change of mind: bring it back
    turning.finish();
  }
  if (!canGo(dir)) { nudge(dir); return; }
  if (single) setChrome(false);
  if (prefs.turn === 'fade' || reduce) { show(cur + dir, true); return; }
  startTurn(dir).animateTo(1, turnMs());
}

function jump(s, at = null) {
  if (turning) turning.finish();
  queued = 0;
  s = clamp(s, 0, maxSpread());
  if (s !== cur && Math.abs(s - cur) === 1 && at == null) { go(s - cur); return; }
  if (s === cur) { if (at != null) readAt = pages[at].a; return; }
  show(s, true, false, at);
}

/* ---------- input: drag, tap, keys, wheel ---------- */
let drag = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || e.target.closest('a, button, input')) return;
  drag = { x0: e.clientX, y0: e.clientY, id: e.pointerId, turn: null, moved: false, samples: [[e.clientX, performance.now()]] };
});
stage.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x0;
  const dy = e.clientY - drag.y0;
  drag.samples.push([e.clientX, performance.now()]);
  if (drag.samples.length > 6) drag.samples.shift();
  if (!drag.turn) {
    if (drag.moved) return;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      drag.moved = true;
      const dir = dx < 0 ? 1 : -1;
      if (!canGo(dir)) { nudge(dir); return; }
      if (turning) turning.finish();
      if (prefs.turn === 'fade' || reduce) { drag.fadeDir = dir; return; }
      if (single) setChrome(false);
      drag.turn = startTurn(dir);
      try { stage.setPointerCapture(e.pointerId); } catch {}
    } else if (Math.abs(dy) > 14) drag.moved = true;
    return;
  }
  const span = single ? geo.pw * 0.85 : geo.pw * 1.5;
  drag.v = clamp((drag.turn.dir > 0 ? -dx : dx) / span, 0, 1);
  if (!drag.raf) {
    drag.raf = requestAnimationFrame(() => {
      if (!drag?.turn) return;
      drag.raf = 0;
      drag.turn.set(drag.v);
    });
  }
});
function endDrag(e, cancelled) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  cancelAnimationFrame(d.raf);
  if (d.fadeDir) { show(cur + d.fadeDir, true); return; }
  if (d.turn) {
    if (d.v != null) d.turn.set(d.v);
    const [x1, t1] = d.samples[0];
    const [x2, t2] = d.samples[d.samples.length - 1];
    const v = (x2 - x1) / Math.max(1, t2 - t1); // px per ms
    const flick = d.turn.dir > 0 ? v < -0.35 : v > 0.35;
    const complete = !cancelled && (d.turn.t > 0.35 || (flick && d.turn.t > 0.03));
    d.turn.animateTo(complete ? 1 : 0, turnMs() * 0.85, easeOut);
    return;
  }
  if (!d.moved && !cancelled) tap(e);
}
stage.addEventListener('pointerup', (e) => endDrag(e, false));
stage.addEventListener('pointercancel', (e) => endDrag(e, true));
stage.addEventListener('dragstart', (e) => e.preventDefault());

function tap(e) {
  if (single) {
    const x = e.clientX / window.innerWidth;
    if (x < 0.3) go(-1);
    else if (x > 0.7) go(1);
    else setChrome(root.classList.contains('chrome-off'));
    return;
  }
  const spine = slotR.getBoundingClientRect().left;
  go(e.clientX >= spine ? 1 : -1);
}

stage.addEventListener('click', (e) => {
  if (e.target.closest('[data-restart]')) jump(0);
});
$('[data-prev]').addEventListener('click', () => go(-1));
$('[data-next]').addEventListener('click', () => go(1));

document.addEventListener('keydown', (e) => {
  if (toc.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest?.('input, textarea, select, [popover]')) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) { e.preventDefault(); go(1); }
  else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { e.preventDefault(); go(-1); }
  else if (k === 'Home') { e.preventDefault(); jump(0); }
  else if (k === 'End') { e.preventDefault(); jump(maxSpread()); }
});

// a wheel or trackpad gesture turns one page, however long it runs
let wheel = { acc: 0, used: false, timer: 0 };
stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  clearTimeout(wheel.timer);
  wheel.timer = setTimeout(() => { wheel = { acc: 0, used: false, timer: 0 }; }, 220);
  if (wheel.used) return;
  wheel.acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(wheel.acc) > 40) {
    wheel.used = true;
    go(wheel.acc > 0 ? 1 : -1);
  }
}, { passive: false });

/* ---------- chrome ---------- */
let chromeTimer = 0;
function setChrome(on) {
  clearTimeout(chromeTimer);
  root.classList.toggle('chrome-off', !on);
}

const whereEl = $('[data-where]');
const leftEl = $('[data-left]');
const pgnumEl = $('[data-pgnum]');
const pctEl = $('[data-pct]');
const scrub = $('[data-scrub]');
const scrubTip = $('[data-scrub-tip]');
const announce = $('[data-announce]');
const prevBtn = $('[data-prev]');
const nextBtn = $('[data-next]');

const titleOf = (i) => {
  const p = pages[i];
  if (!p) return '';
  if (p.kind === 'cover') return 'Cover';
  if (p.kind === 'end') return 'The end';
  return chapters[p.c].title || site.title;
};

function updateUI() {
  const vp = viewPages(cur);
  const a = vp[0];
  const b = vp[vp.length - 1];
  const total = lastPage();
  const content = [...vp].reverse().find((i) => pages[i].kind === 'text');
  const where = titleOf(content ?? a);
  whereEl.textContent = where;
  document.title = where === 'Cover' || where === site.title ? 'Read Bharat Brahmee' : `${where} · Bharat Brahmee`;

  if (pages[a].kind === 'cover') pgnumEl.textContent = 'Cover';
  else pgnumEl.textContent = a === b ? `Page ${a} of ${total}` : `Pages ${a}–${b} of ${total}`;
  pctEl.textContent = `${Math.round((b / total) * 100)}%`;

  let left = '';
  if (pages[b].kind === 'cover') left = single ? 'Swipe or tap the right edge to open' : 'Click the cover or press → to open';
  else if (pages[b].kind === 'end') left = 'End of the book';
  else {
    const ci = pages[b].c;
    const n = chapterEnd(ci) - b;
    left = n <= 0 ? 'Last page in this chapter' : `${n} ${n === 1 ? 'page' : 'pages'} left in this chapter`;
  }
  leftEl.textContent = left;

  scrub.max = String(total);
  scrub.value = String(a);
  scrub.style.setProperty('--fill', `${(a / total) * 100}%`);
  prevBtn.disabled = cur <= 0;
  nextBtn.disabled = cur >= maxSpread();
  announce.textContent = `${pgnumEl.textContent}. ${where}.`;
  $$('a[data-goto]', tocList).forEach((el) => {
    const ci = +el.dataset.goto;
    const on = chapterStart[ci] <= b && b <= Math.max(chapterStart[ci], chapterEnd(ci));
    if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
  });
}

/* scrubber */
const scrubWrap = scrub.parentElement;
scrub.addEventListener('input', () => {
  const i = +scrub.value;
  const total = lastPage();
  scrub.style.setProperty('--fill', `${(i / total) * 100}%`);
  scrubTip.innerHTML = `<b>${esc(titleOf(i))}</b>${i ? `Page ${i} of ${total}` : 'Cover'}`;
  scrubWrap.style.setProperty('--tip-x', `${(i / total) * 100}%`);
  scrubWrap.classList.add('is-active');
});
scrub.addEventListener('change', () => {
  scrubWrap.classList.remove('is-active');
  jump(spreadOf(+scrub.value), +scrub.value);
});
scrub.addEventListener('blur', () => scrubWrap.classList.remove('is-active'));

/* ---------- contents ---------- */
const toc = $('[data-toc]');
const tocList = $('[data-toc-list]');
function buildToc() {
  let group = '';
  const shown = chapters.map((c, ci) => [c, ci]).filter(([c]) => c.toc !== false);
  tocList.innerHTML = shown.map(([c, ci]) => {
    let head = '';
    if (c.group && c.group !== group) head = `<li class="drawer__group">${esc(c.group)}</li>`;
    group = c.group || '';
    return `${head}<li><a href="read.html?c=${c.id}" data-goto="${ci}">
      <span class="d-num">${c.number}</span>
      <span><span class="d-title">${esc(c.title)}</span>${c.subtitle ? `<span class="d-sub">${esc(c.subtitle)}</span>` : ''}</span>
      <span class="d-page${done.has(c.id) ? ' is-done' : ''}">${done.has(c.id) ? 'Read, ' : ''}p.&nbsp;${chapterStart[ci]}</span>
    </a></li>`;
  }).join('');
  $('[data-toc-meta]').textContent = `${shown.length} chapters, ${lastPage()} pages`;
}
tocList.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-goto]');
  if (!a) return;
  e.preventDefault();
  toc.close();
  const at = chapterStart[+a.dataset.goto];
  jump(spreadOf(at), at);
});
$('[data-open-toc]').addEventListener('click', () => {
  toc.showModal();
  $('a[aria-current]', tocList)?.scrollIntoView({ block: 'center' });
});
$('[data-close-toc]').addEventListener('click', () => toc.close());
toc.addEventListener('click', (e) => { if (e.target === toc) toc.close(); });
$('[data-store]').href = site.storeUrl;

/* ---------- settings ---------- */
const sizeOut = $('[data-size-out]');
function syncSettings() {
  sizeOut.textContent = `${prefs.size + 1} of ${SIZES.length}`;
  $('[data-size="-1"]').disabled = prefs.size <= 0;
  $('[data-size="1"]').disabled = prefs.size >= SIZES.length - 1;
  $$('button[data-spacing]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.spacing === prefs.spacing)));
  $$('[data-theme-btn]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.themeBtn === prefs.theme)));
  $$('[data-turn]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.turn === prefs.turn)));
  store.set('bb:reader', prefs);
}
// buttons only: <html> carries data-spacing too, and a listener on it would re-lay out the book on every click
$$('button[data-size]').forEach((b) => b.addEventListener('click', () => {
  const size = clamp(prefs.size + +b.dataset.size, 0, SIZES.length - 1);
  if (size === prefs.size) return;
  prefs.size = size;
  syncSettings();
  relayout();
}));
$$('button[data-spacing]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.spacing === prefs.spacing) return;
  prefs.spacing = b.dataset.spacing;
  root.dataset.spacing = prefs.spacing;
  syncSettings();
  relayout();
}));
$$('[data-theme-btn]').forEach((b) => b.addEventListener('click', () => {
  prefs.theme = b.dataset.themeBtn;
  root.dataset.theme = prefs.theme;
  syncSettings();
}));
$$('[data-turn]').forEach((b) => b.addEventListener('click', () => {
  prefs.turn = b.dataset.turn;
  syncSettings();
}));

/* ---------- progress ---------- */
let urlChapter = null;
function save() {
  const vp = viewPages(cur);
  const a = vp[0];
  const b = vp[vp.length - 1];
  store.set('bb:pos', { a: readAt, t: Date.now() });

  // chapters whose last page is now open count as read
  chapters.forEach((c, ci) => {
    const end = Math.max(chapterStart[ci], chapterEnd(ci));
    if (end >= a && end <= b && !done.has(c.id)) done.add(c.id);
  });
  store.set('bb:done', [...done]);

  // the home page's "continue reading" works by chapter
  let ci = pages[b].kind === 'text' ? pages[b].c : pages[b].kind === 'end' ? chapters.length - 1 : -1;
  if (ci >= 0) {
    const start = chapterStart[ci];
    const end = Math.max(start, chapterEnd(ci));
    const ratio = end > start ? clamp((b - start) / (end - start), 0, 1) : 1;
    while (ci > 0 && chapters[ci].toc === false) ci--;
    store.set('bb:progress', { id: chapters[ci].id, ratio, t: Date.now() });
    if (urlChapter !== chapters[ci].id) {
      urlChapter = chapters[ci].id;
      history.replaceState(null, '', `read.html?c=${urlChapter}`);
    }
  }
}

/* load the photos of the pages around the reader */
const decoded = new Map(); // src -> Image, held so the browser keeps the decoded picture
function preload(s) {
  const want = [];
  for (let k = s - 1; k <= s + 3; k++) viewPages(clamp(k, 0, maxSpread())).forEach((i) => want.push(i));
  want.forEach((i) => {
    const h = pages[i] && pages[i].html;
    if (!h) return;
    for (const m of h.matchAll(/data-src="([^"]+)"/g)) {
      const src = m[1];
      if (decoded.has(src)) { const img = decoded.get(src); decoded.delete(src); decoded.set(src, img); continue; }
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      img.decode().catch(() => {});
      decoded.set(src, img);
    }
  });
  while (decoded.size > 24) decoded.delete(decoded.keys().next().value);
}

/* ---------- toast ---------- */
const toastEl = $('[data-toast]');
let toastTimer = 0;
function toast(msg, action) {
  toastEl.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
  if (action) toastEl.querySelector('button').addEventListener('click', () => { hideToast(); action.run(); });
  requestAnimationFrame(() => toastEl.classList.add('is-on'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 6500);
}
function hideToast() { toastEl.classList.remove('is-on'); }

/* ---------- layout ---------- */
function relayout() {
  if (turning) turning.finish();
  computeGeometry();
  layoutV++;
  paginate();
  buildToc();
  show(spreadOf(readAt ? pageForAnchor(readAt) : 0), false, true);
}

let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const W = root.clientWidth;
    const H = window.innerHeight;
    // a phone's address bar sliding in and out is not worth a new layout
    if (W === geo.W && Math.abs(H - geo.H) < 120) return;
    relayout();
  }, 180);
});

async function fontsReady() {
  const loads = [
    '400 18px Literata', 'italic 400 18px Literata', '600 18px Literata', '500 18px Literata', 'italic 500 18px Literata',
  ].map((f) => document.fonts.load(f));
  loads.push(document.fonts.load('400 16px "Noto Serif Tamil"', 'அ'));
  await Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 3000))]);
  await document.fonts.ready;
}

async function init() {
  syncSettings();
  await fontsReady();
  computeGeometry();
  paginate();
  buildToc();

  const params = new URLSearchParams(location.search);
  const deep = chapters.findIndex((c) => c.id === params.get('c'));
  const saved = store.get('bb:pos', null);
  let start = 0;
  let resumed = false;
  if (saved && Array.isArray(saved.a)) {
    const i = pageForAnchor(saved.a);
    // resume at the exact page when no other chapter was asked for
    if (deep < 0 || pages[i].c === deep || (chapters[deep].toc !== false && pages[i].c === deep + 1 && chapters[deep + 1]?.toc === false)) {
      start = i;
      resumed = i > 0 && deep < 0;
    } else start = chapterStart[deep];
  } else if (deep >= 0) start = chapterStart[deep];

  show(spreadOf(start), false, false, start);
  book.classList.remove('is-loading');
  $('[data-loading]').hidden = true;

  if (resumed) toast(`Continuing on page ${viewPages(cur)[0]}`, { label: 'Back to the cover', run: () => jump(0) });
  if (single) chromeTimer = setTimeout(() => setChrome(false), 2600);
}

init();
