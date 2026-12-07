/*
  Canvas artwork for the book: leather cover with gold foil, spine,
  endpapers and printed pages. Each foil element is drawn three times
  (colour, metalness mask, roughness mask) so WebGL can render real
  metallic gold. Pure 2D canvas: also used for the no-WebGL fallback.
*/
import { drawStar, rng } from './star.js';

export const PAL = {
  cloth: '#0E3A2B',   // deep green of the cover title
  deep: '#0D1830',    // night-sky navy of the cover, for endpapers
  gold: '#C29545',
  paper: '#F3E8D2',
  ink: '#2A1A14',
  inkSoft: '#5B4637',
  brown: '#2A1C16',
};

const F = {
  display: '"Rozha One", serif',
  sans: 'Geist, "Arial Narrow", sans-serif',
  text: 'Literata, Georgia, serif',
  brahmi: '"Noto Sans Brahmi", sans-serif',
};

export const COVER_W = 1024;
export const COVER_H = 1502;

function make(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function noise(ctx, w, h, amount, seed = 3) {
  const r = rng(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = (r() - 0.5) * amount;
    d[i] += v;
    d[i + 1] += v;
    d[i + 2] += v;
  }
  ctx.putImageData(img, 0, 0);
}

function leather(ctx, w, h, base = PAL.cloth, seed = 5) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const r = rng(seed);
  // mottling
  for (let i = 0; i < 260; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() < 0.5;
    g.addColorStop(0, dark ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.035)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // edge wear
  const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(15,0,4,0.45)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  noise(ctx, w, h, 22, seed);
}

function foilGradient(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#8E6A2B');
  g.addColorStop(0.38, '#D9B970');
  g.addColorStop(0.55, '#B8893B');
  g.addColorStop(0.8, '#E6CB8C');
  g.addColorStop(1, '#8E6A2B');
  return g;
}

/** mode: 'color' | 'metal' | 'rough' */
export function coverCanvas(site, mode = 'color', img = null) {
  const w = COVER_W, h = COVER_H;
  const [c, x] = make(w, h);
  if (img) {
    // The printed cover artwork: matte laminate, no foil.
    if (mode === 'color') {
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
      x.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
      // hinge groove near the spine
      const g = x.createLinearGradient(0, 0, 70, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.28)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 70, h);
    } else {
      x.fillStyle = mode === 'metal' ? '#000' : '#8a8a8a';
      x.fillRect(0, 0, w, h);
    }
    return c;
  }
  let foil;
  if (mode === 'color') {
    leather(x, w, h);
    foil = foilGradient(x, w, h);
  } else {
    x.fillStyle = mode === 'metal' ? '#000' : '#d2d2d2';
    x.fillRect(0, 0, w, h);
    foil = mode === 'metal' ? '#fff' : '#4a4a4a';
  }
  x.strokeStyle = foil;
  x.fillStyle = foil;

  // double frame
  x.lineWidth = 7;
  x.strokeRect(58, 58, w - 116, h - 116);
  x.lineWidth = 2.5;
  x.strokeRect(80, 80, w - 160, h - 160);

  // corner stars
  for (const [cx, cy] of [[80, 80], [w - 80, 80], [80, h - 80], [w - 80, h - 80]])
    drawStar(x, { x: cx, y: cy, r: 30, color: foil });

  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';

  x.font = `400 40px ${F.text}`;
  x.fillText(site.author, w / 2, 214);
  x.fillRect(w / 2 - 28, 244, 56, 3);

  // medallion
  x.lineWidth = 3;
  x.beginPath();
  x.arc(w / 2, 540, 228, 0, Math.PI * 2);
  x.stroke();
  x.lineWidth = 1.5;
  x.beginPath();
  x.arc(w / 2, 540, 242, 0, Math.PI * 2);
  x.stroke();
  drawStar(x, { x: w / 2, y: 540, r: 170, color: foil });

  x.font = `400 178px ${F.display}`;
  x.fillText('Bharat', w / 2, 958);
  x.fillText('Brahmee', w / 2, 1122);

  x.font = `400 60px ${F.brahmi}`;
  x.fillText(site.brahmi, w / 2, 1222);

  x.font = `italic 300 33px ${F.text}`;
  x.fillText('My life. My experiences. My thoughts.', w / 2, 1352);

  if (mode === 'color') noise(x, w, h, 10, 9);
  return c;
}

export function spineCanvas(site, mode = 'color') {
  const w = 220, h = COVER_H;
  const [c, x] = make(w, h);
  let foil;
  if (mode === 'color') {
    leather(x, w, h, PAL.cloth, 8);
    // raised bands
    for (const y of [150, 210, h - 210, h - 150]) {
      const g = x.createLinearGradient(0, y - 10, 0, y + 10);
      g.addColorStop(0, 'rgba(0,0,0,0.35)');
      g.addColorStop(0.5, 'rgba(255,220,200,0.10)');
      g.addColorStop(1, 'rgba(0,0,0,0.35)');
      x.fillStyle = g;
      x.fillRect(0, y - 10, w, 20);
    }
    foil = foilGradient(x, w, h);
  } else {
    x.fillStyle = mode === 'metal' ? '#000' : '#d2d2d2';
    x.fillRect(0, 0, w, h);
    foil = mode === 'metal' ? '#fff' : '#4a4a4a';
  }
  x.fillStyle = foil;
  x.strokeStyle = foil;
  x.fillRect(30, 260, w - 60, 3);
  x.fillRect(30, h - 263, w - 60, 3);
  x.save();
  x.translate(w / 2, h / 2);
  x.rotate(Math.PI / 2);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `700 84px ${F.sans}`;
  x.fillText('BHARAT BRAHMEE', -90, 8);
  x.font = `400 34px ${F.text}`;
  x.fillText(site.author, 470, 6);
  x.restore();
  return c;
}

export function backCanvas() {
  const w = 512, h = 751;
  const [c, x] = make(w, h);
  leather(x, w, h, PAL.cloth, 12);
  return c;
}

export function endpaperCanvas() {
  const w = 1024, h = COVER_H;
  const [c, x] = make(w, h);
  x.fillStyle = PAL.deep;
  x.fillRect(0, 0, w, h);
  const step = 128;
  for (let i = 0; i * step < w + step; i++)
    for (let j = 0; j * step < h + step; j++) {
      const off = j % 2 ? step / 2 : 0;
      drawStar(x, { x: i * step - off + step / 2, y: j * step + step / 2, r: 10 + ((i * 7 + j * 3) % 4) * 4, color: 'rgba(214,170,80,0.75)' });
    }
  noise(x, w, h, 14, 2);
  return c;
}

/* ---------- pages ---------- */

function paper(x, w, h, gutter = 'left') {
  x.fillStyle = PAL.paper;
  x.fillRect(0, 0, w, h);
  const gx = gutter === 'left' ? 0 : w;
  const g = x.createLinearGradient(gx, 0, gutter === 'left' ? 140 : w - 140, 0);
  g.addColorStop(0, 'rgba(70,40,20,0.30)');
  g.addColorStop(1, 'rgba(70,40,20,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  noise(x, w, h, 9, 4);
}

function wrapLines(x, text, widthFor) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const wd of words) {
    const t = line ? `${line} ${wd}` : wd;
    if (x.measureText(t).width > widthFor(lines.length) && line) {
      lines.push(line);
      line = wd;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function justify(x, line, left, y, width, last) {
  const words = line.split(' ');
  if (last || words.length < 2) {
    x.fillText(line, left, y);
    return;
  }
  const total = words.reduce((n, wd) => n + x.measureText(wd).width, 0);
  const gap = (width - total) / (words.length - 1);
  let cx = left;
  for (const wd of words) {
    x.fillText(wd, cx, y);
    cx += x.measureText(wd).width + gap;
  }
}

/** Right-hand page showing the opening of a chapter. */
export function chapterPageCanvas(chapter) {
  const w = 1024, h = COVER_H;
  const [c, x] = make(w, h);
  paper(x, w, h, 'left');
  const cx = w / 2 + 20;
  const left = 150, right = w - 110, width = right - left;
  const bottom = h - 170;

  x.textAlign = 'center';
  x.fillStyle = PAL.inkSoft;
  x.font = `italic 400 32px ${F.text}`;
  x.fillText(chapter.number ? `Chapter ${chapter.number}` : chapter.theme, cx, 210);
  x.fillStyle = PAL.cloth;
  let ts = 86;
  do { x.font = `400 ${ts}px ${F.display}`; ts -= 2; } while (x.measureText(chapter.title).width > width && ts > 40);
  x.fillText(chapter.title, cx, 312);
  let y = 312;
  if (chapter.subtitle) {
    x.fillStyle = PAL.inkSoft;
    x.font = `italic 400 34px ${F.text}`;
    x.fillText(chapter.subtitle, cx, 372);
    y = 372;
  }
  drawStar(x, { x: cx, y: y + 58, r: 24, color: PAL.gold });
  y += 170;

  const lh = 48;
  const fits = () => y < bottom;
  const wrapped = (text, font, indent = 0) => {
    x.font = font;
    return wrapLines(x, text, () => width - indent);
  };

  for (const [bi, b] of chapter.body.entries()) {
    if (!fits() || b.lang) break; // the page ends where the Tamil begins
    if (typeof b === 'string') {
      x.textAlign = 'left';
      x.fillStyle = PAL.ink;
      let text = b, indent = 0;
      if (bi === 0) {
        x.save();
        x.fillStyle = PAL.cloth;
        x.font = `400 140px ${F.display}`;
        x.fillText(b[0], left - 4, y + 2 * lh - 6);
        indent = x.measureText(b[0]).width + 14;
        x.restore();
        text = b.slice(1);
      }
      x.font = `400 30px ${F.text}`;
      const lines = wrapLines(x, text, (i) => (i < 3 ? width - indent : width));
      lines.forEach((ln, li) => {
        if (!fits()) return;
        const lx = li < 3 ? left + indent : left;
        justify(x, ln, lx, y, li < 3 ? width - indent : width, li === lines.length - 1);
        y += lh;
      });
      y += 14;
    } else if (b.verse) {
      x.textAlign = 'center';
      x.fillStyle = PAL.ink;
      x.font = `italic 400 34px ${F.text}`;
      for (const ln of b.verse) { if (!fits()) break; x.fillText(ln, cx, y); y += 54; }
      y += 26;
    } else if (b.meaning) {
      x.textAlign = 'center';
      x.fillStyle = PAL.inkSoft;
      x.font = `400 29px ${F.text}`;
      for (const ln of b.meaning) { if (!fits()) break; x.fillText(ln, cx, y); y += 46; }
      y += 22;
    } else if (b.h) {
      y += 12;
      x.textAlign = 'left';
      x.fillStyle = PAL.cloth;
      x.font = `600 31px ${F.text}`;
      x.fillText(b.h, left, y);
      y += 56;
    } else if (b.ul || b.ol) {
      x.textAlign = 'left';
      (b.ul || b.ol).forEach((it, k) => {
        const text = Array.isArray(it) ? `${it[0]}: ${it[1]}` : it;
        wrapped(text, `400 30px ${F.text}`, 40).forEach((ln, li) => {
          if (!fits()) return;
          if (li === 0) {
            x.save();
            x.fillStyle = PAL.gold;
            if (b.ol) { x.font = `600 26px ${F.text}`; x.fillText(`${k + 1}.`, left, y); }
            else x.fillRect(left + 6, y - 14, 9, 9);
            x.restore();
          }
          x.fillStyle = PAL.ink;
          x.fillText(ln, left + 40, y);
          y += lh;
        });
      });
      y += 14;
    } else if (b.q || b.call) {
      x.textAlign = 'center';
      x.fillStyle = PAL.cloth;
      wrapped(b.q || b.call, `italic 400 34px ${F.text}`).forEach((ln) => { if (fits()) { x.fillText(ln, cx, y); y += 52; } });
      y += 14;
    }
  }
  x.textAlign = 'center';
  x.fillStyle = PAL.inkSoft;
  x.font = `400 26px ${F.text}`;
  x.fillText('1', cx, h - 90);
  return c;
}

export function textPageCanvas(kind, site) {
  const w = 1024, h = COVER_H;
  const gutter = kind.startsWith('back') ? 'right' : 'left';
  const [c, x] = make(w, h);
  paper(x, w, h, gutter);
  const cx = w / 2 + (gutter === 'left' ? 20 : -20);
  x.textAlign = 'center';
  if (kind === 'halftitle') {
    x.fillStyle = PAL.cloth;
    x.font = `400 96px ${F.display}`;
    x.fillText('Bharat Brahmee', cx, 680);
    x.fillStyle = PAL.gold;
    x.font = `400 52px ${F.brahmi}`;
    x.fillText(site.brahmi, cx, 790);
  } else if (kind === 'dedication') {
    x.fillStyle = PAL.inkSoft;
    x.font = `italic 300 40px ${F.text}`;
    x.fillText('Om Asato Ma Sadgamaya,', cx, 650);
    x.fillText('Tamaso Ma Jyotirgamaya.', cx, 710);
  } else if (kind === 'epigraph') {
    x.fillStyle = PAL.ink;
    x.font = `italic 400 40px ${F.text}`;
    const lines = wrapLines(x, '“Lead me from darkness to light.”', () => 640);
    lines.forEach((ln, i) => x.fillText(ln, cx, 640 + i * 60));
  } else if (kind === 'back-frontis') {
    drawStar(x, { x: cx, y: 620, r: 150, color: PAL.gold });
    x.fillStyle = PAL.inkSoft;
    x.font = `400 28px ${F.text}`;
    x.fillText('Manickam Books', cx, h - 200);
    x.font = `italic 300 26px ${F.text}`;
    x.fillText('www.manickambooks.com', cx, h - 156);
  }
  return c;
}

export function edgeCanvas(dir = 'v') {
  // stacked page edges: stripes vary along u ('v' texture) or along v ('h')
  const n = 512;
  const [c, x] = dir === 'v' ? make(n, 8) : make(8, n);
  const r = rng(dir === 'v' ? 3 : 4);
  for (let i = 0; i < n; i++) {
    const t = 228 + r() * 18;
    x.fillStyle = `rgb(${t},${t - 14},${t - 40})`;
    if (dir === 'v') x.fillRect(i, 0, 1, 8);
    else x.fillRect(0, i, 8, 1);
  }
  return c;
}
