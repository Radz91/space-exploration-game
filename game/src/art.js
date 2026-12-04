// The game's whole visual vocabulary, all original: a parallax starfield and drifting nebulae for
// every backdrop, glowing stars, a planet disc that reads as its biome at a glance (ice caps, lava
// cracks, ocean bands, a ruined city's dying lights), the Meridian's own ship silhouette, and the
// surface rover with its thrust. These are shared so every screen is unmistakably the same game.
// Nothing imitates a real or trademarked design; the shapes are the game's own.
import { FIELD, COL } from './config.js';
import { hashRandom } from './random.js';
import { biome as biomeDef } from './biomes.js';

// A fixed starfield, generated once, so the backdrop is stable and screenshots reproduce.
const LAYERS = (() => {
  const rng = hashRandom('stellar-drift-sky');
  const layers = [];
  const specs = [[70, 0.6, 1.4], [60, 1.0, 1.0], [40, 1.6, 0.7]];
  for (const [n, size, par] of specs) {
    const stars = [];
    for (let i = 0; i < n; i += 1) stars.push({ x: rng() * FIELD.w, y: rng() * FIELD.h, r: rng.range(0.4, size), a: rng.range(0.3, 1), tw: rng.range(0, 6.28), par });
    layers.push(stars);
  }
  const neb = [];
  const tints = ['#2a3a6a', '#3a2a5a', '#1e4a5a'];
  for (let i = 0; i < 4; i += 1) neb.push({ x: rng() * FIELD.w, y: rng() * FIELD.h, r: rng.range(160, 340), c: rng.pick(tints), a: rng.range(0.05, 0.12) });
  return { layers, neb };
})();

/** Fill the backdrop and paint the parallax starfield and nebulae. pan shifts layers; tint warms it. */
export function drawSpace(ctx, t, pan = 0, tint = null) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.h);
  g.addColorStop(0, COL.space0);
  g.addColorStop(1, COL.space1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);

  for (const n of LAYERS.neb) {
    const rg = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    rg.addColorStop(0, n.c);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = n.a;
    ctx.fillStyle = rg;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  ctx.globalAlpha = 1;
  if (tint) { ctx.fillStyle = tint; ctx.globalAlpha = 0.10; ctx.fillRect(0, 0, FIELD.w, FIELD.h); ctx.globalAlpha = 1; }

  for (const layer of LAYERS.layers) {
    for (const s of layer) {
      const x = (s.x + pan * s.par) % FIELD.w;
      const tw = 0.55 + 0.45 * Math.sin(t * 1.5 + s.tw);
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = '#eaf2ff';
      ctx.fillRect(x, s.y, s.r, s.r);
    }
  }
  ctx.globalAlpha = 1;
}

/** A glowing star with a soft corona. */
export function drawStar(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4.5);
  g.addColorStop(0, color);
  g.addColorStop(0.18, color);
  g.addColorStop(0.5, hexA(color, 0.35));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 4.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}

/** A planet or moon disc, lit from the upper-left, its biome legible in the surface. */
export function drawPlanet(ctx, x, y, r, biomeId, seedStr, opts = {}) {
  const b = biomeDef(biomeId);
  const rng = hashRandom((seedStr || biomeId) + ':planet');
  ctx.save();
  // atmosphere halo
  const halo = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.35);
  halo.addColorStop(0, hexA(b.haze, 0.35));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, 7); ctx.fill();
  // disc
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, b.ground); g.addColorStop(1, b.ground2);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  surfaceFeatures(ctx, x, y, r, biomeId, b, rng);
  // terminator shadow
  const sh = ctx.createLinearGradient(x - r, y - r, x + r * 1.2, y + r * 1.2);
  sh.addColorStop(0, 'rgba(0,0,0,0)');
  sh.addColorStop(0.62, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,8,0.72)');
  ctx.fillStyle = sh;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  // rim light
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(b.accent, 0.5); ctx.stroke();
  if (opts.ring) drawRing(ctx, x, y, r, b.accent);
}

function surfaceFeatures(ctx, x, y, r, id, b, rng) {
  ctx.globalAlpha = 0.9;
  if (id === 'ice') {
    ctx.fillStyle = b.accent;
    ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.8, r * 0.9, r * 0.35, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.85, r * 0.8, r * 0.3, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = hexA('#2a4a6a', 0.5); ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.moveTo(x - r + rng() * r * 2, y - r + rng() * r * 2); ctx.lineTo(x - r + rng() * r * 2, y - r + rng() * r * 2); ctx.stroke(); }
  } else if (id === 'volcanic') {
    ctx.strokeStyle = b.accent; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      ctx.globalAlpha = rng.range(0.4, 0.9);
      ctx.beginPath(); ctx.moveTo(x - r + rng() * 2 * r, y - r + rng() * 2 * r);
      ctx.lineTo(x - r + rng() * 2 * r, y - r + rng() * 2 * r); ctx.stroke();
    }
  } else if (id === 'ocean') {
    ctx.strokeStyle = hexA(b.accent, 0.5); ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.ellipse(x, y - r * 0.6 + i * r * 0.28, r * 0.95, r * 0.12, 0, 0, 7); ctx.stroke(); }
  } else if (id === 'desert') {
    for (let i = 0; i < 6; i += 1) { ctx.fillStyle = hexA(b.accent, 0.18 + 0.05 * i); ctx.fillRect(x - r, y - r + i * r * 0.34, r * 2, r * 0.18); }
  } else if (id === 'toxic') {
    for (let i = 0; i < 9; i += 1) { ctx.fillStyle = hexA(b.accent, rng.range(0.15, 0.45)); const rr = rng.range(r * 0.12, r * 0.4); ctx.beginPath(); ctx.arc(x - r + rng() * 2 * r, y - r + rng() * 2 * r, rr, 0, 7); ctx.fill(); }
  } else if (id === 'ruined') {
    ctx.fillStyle = COL.amber;
    for (let i = 0; i < 24; i += 1) { ctx.globalAlpha = rng.range(0.2, 0.8); ctx.fillRect(x - r + rng() * 2 * r, y - r * 0.2 + rng() * r * 1.1, 1.6, 1.6); }
  } else { // rocky / cratered
    for (let i = 0; i < 8; i += 1) {
      const cx = x - r + rng() * 2 * r, cy = y - r + rng() * 2 * r, cr = rng.range(r * 0.08, r * 0.26);
      ctx.fillStyle = hexA('#000000', 0.18); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 7); ctx.fill();
      ctx.fillStyle = hexA(b.accent, 0.25); ctx.beginPath(); ctx.arc(cx - cr * 0.2, cy - cr * 0.2, cr * 0.7, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawRing(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.4); ctx.scale(1, 0.32);
  ctx.strokeStyle = hexA(color, 0.6); ctx.lineWidth = r * 0.14;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.6, 0, 7); ctx.stroke();
  ctx.restore();
}

/**
 * The Meridian: a lean survey scout — a central fuselage, swept delta wings, a cockpit blister and
 * twin engines that flare when thrusting. Drawn pointing along +x; caller rotates by angle.
 */
export function drawShip(ctx, x, y, scale, angle, thrust = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  if (thrust > 0) {
    const fl = 10 + thrust * 22;
    const g = ctx.createLinearGradient(-14, 0, -14 - fl, 0);
    g.addColorStop(0, COL.cyan); g.addColorStop(0.5, COL.amber); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-13, -5); ctx.lineTo(-13 - fl, 0); ctx.lineTo(-13, 5); ctx.closePath(); ctx.fill();
  }
  // wings
  ctx.fillStyle = '#39506e';
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-14, -13); ctx.lineTo(-2, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-14, 13); ctx.lineTo(-2, 4); ctx.closePath(); ctx.fill();
  // fuselage
  ctx.fillStyle = '#c9d6e8';
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -6); ctx.lineTo(-13, 0); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fa4bf';
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, 6); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
  // cockpit
  ctx.fillStyle = COL.cyan;
  ctx.beginPath(); ctx.ellipse(4, 0, 4, 2.6, 0, 0, 7); ctx.fill();
  ctx.restore();
}

/** The surface rover: a hover-buggy with a dome cockpit, sensor dish and a thrust glow when moving. */
export function drawRover(ctx, x, y, scale, angle, thrust = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  if (thrust > 0) {
    ctx.fillStyle = hexA(COL.cyan, 0.5 * thrust);
    ctx.beginPath(); ctx.ellipse(-16, 0, 10 + thrust * 10, 5, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#2a3b52';
  ctx.beginPath(); ctx.ellipse(-6, 6, 14, 5, 0, 0, 7); ctx.fill();   // skid shadow
  ctx.fillStyle = '#c9d6e8';
  ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(6, -7); ctx.lineTo(-12, -6); ctx.lineTo(-14, 0); ctx.lineTo(-12, 6); ctx.lineTo(6, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fa4bf';
  ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(6, 7); ctx.lineTo(-12, 6); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COL.cyan;
  ctx.beginPath(); ctx.ellipse(2, -1, 4.5, 3, 0, 0, 7); ctx.fill();    // dome
  ctx.strokeStyle = COL.amber; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(16, -8); ctx.stroke();  // sensor
  ctx.fillStyle = COL.amber; ctx.beginPath(); ctx.arc(16, -8, 1.8, 0, 7); ctx.fill();
  ctx.restore();
}

/** A hex color plus an alpha, as an rgba() string. */
export function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
