/*
  The four-point gold star from the cover's night sky: the site's one ornament.
  Canvas and SVG versions, plus a small seeded random generator.
*/

/** Seeded PRNG (mulberry32), so generated textures look the same on every visit. */
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Path of a four-point star centred on (cx, cy) with outer radius r. */
function starPath(ctx, cx, cy, r, waist = 0.22) {
  const k = r * waist;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + k * 0.35, cy - k * 0.35, cx + r, cy);
  ctx.quadraticCurveTo(cx + k * 0.35, cy + k * 0.35, cx, cy + r);
  ctx.quadraticCurveTo(cx - k * 0.35, cy + k * 0.35, cx - r, cy);
  ctx.quadraticCurveTo(cx - k * 0.35, cy - k * 0.35, cx, cy - r);
  ctx.closePath();
}

/** Fill a four-point star on a 2D canvas. */
export function drawStar(ctx, { x, y, r, color = '#C29545', waist = 0.22 }) {
  ctx.save();
  ctx.fillStyle = color;
  starPath(ctx, x, y, r, waist);
  ctx.fill();
  ctx.restore();
}

/** Inline SVG star (24-unit box), coloured by currentColor. */
export const starSVG = (className = '') =>
  `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5Q13 11 22.5 12Q13 13 12 22.5Q11 13 1.5 12Q11 11 12 1.5Z"/></svg>`;
