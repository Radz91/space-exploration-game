// Boots on the ground, drawn: the biome spread out as a mapped plain (its own colours and motif —
// boulders, lava cracks, rime, fronds, dunes, waves, ruins), the rover you drive with its thrust
// and track, the site markers you steer toward, and — down the right side — the Discovery Log
// filling in real time with what you have found and where. This is the screenshot that shows a
// rover on a surface, sites worth reaching and a log of what was found, all in one frame.
import { FIELD, COL, ROVER } from './config.js';
import { biome as biomeDef } from './biomes.js';
import { drawRover, hexA } from './art.js';
import { text, panel, rrect, button } from './ui.js';
import { hashRandom } from './random.js';
import { SITES } from './sites.js';
import { recentLog, kindsSeen, TOTAL_KINDS } from './discoverylog.js';

export function drawSurface(ctx, state) {
  const s = state.surface;
  if (!s) return;
  const body = state.bodies[s.bodyId];
  const b = biomeDef(s.biome);

  // ground
  const g = ctx.createLinearGradient(0, 100, 0, FIELD.h);
  g.addColorStop(0, b.ground); g.addColorStop(1, b.ground2);
  ctx.fillStyle = g; ctx.fillRect(0, 100, FIELD.w, FIELD.h - 100);
  terrain(ctx, s.biome, b, body.id);

  // play-area frame
  ctx.strokeStyle = hexA(b.accent, 0.3); ctx.lineWidth = 1;
  ctx.strokeRect(s.arena.x0, s.arena.y0, s.arena.x1 - s.arena.x0, s.arena.y1 - s.arena.y0);

  // rover track
  const r = s.rover;
  // sites
  for (const site of s.sites) marker(ctx, state, site, s);

  // scan pulse
  if (s.pulse > 0) { ctx.strokeStyle = hexA(COL.cyan, s.pulse * 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, (1 - s.pulse) * 240 + 20, 0, 7); ctx.stroke(); }

  drawRover(ctx, r.x, r.y, 1.25, r.angle, r.thrust);
  if (s.messageT > 0 && s.message) {
    ctx.globalAlpha = Math.min(1, s.messageT);
    text(ctx, s.message, r.x, r.y - 34, { size: 16, color: COL.amber, align: 'center', weight: 700 });
    ctx.globalAlpha = 1;
  }

  // header
  text(ctx, 'SURFACE · ' + body.name, s.arena.x0 + 4, 134, { size: 15, color: COL.ink, weight: 700 });
  text(ctx, b.name + '  ·  Hazard: ' + b.hazard.label + '  ·  ' + b.resource.label, s.arena.x0 + 4, 156, { size: 12, color: hexA(b.accent, 0.95) });

  drawLogPanel(ctx, state);

  // controls + take off
  text(ctx, 'WASD / Arrows to drive · reach the markers · [Space] pulse scan', s.arena.x0 + 4, FIELD.h - 26, { size: 12, color: hexA('#ffffff', 0.7) });
  button(ctx, state, s.arena.x1 - 150, FIELD.h - 44, 150, 34, 'TAKE OFF  ↑', { action: 'takeoff', kind: 'primary', key: 'T' });
}

function terrain(ctx, id, b, seedStr) {
  const rng = hashRandom(seedStr + ':surf');
  ctx.save();
  if (id === 'ocean' || id === 'waves') {
    ctx.strokeStyle = hexA(b.accent, 0.3); ctx.lineWidth = 2;
    for (let y = 180; y < FIELD.h; y += 26) { ctx.beginPath(); for (let x = 0; x <= FIELD.w; x += 18) ctx.lineTo(x, y + Math.sin((x + y) * 0.03) * 5); ctx.stroke(); }
  } else if (b.motif === 'dunes') {
    for (let i = 0; i < 9; i += 1) { ctx.fillStyle = hexA(b.accent, 0.1); ctx.beginPath(); const y = 160 + i * 64; ctx.moveTo(0, y); for (let x = 0; x <= FIELD.w; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 18); ctx.lineTo(FIELD.w, y + 40); ctx.lineTo(0, y + 40); ctx.fill(); }
  } else if (b.motif === 'lava') {
    ctx.strokeStyle = b.accent; ctx.lineWidth = 2.5; ctx.shadowColor = b.accent; ctx.shadowBlur = 10;
    for (let i = 0; i < 14; i += 1) { ctx.globalAlpha = rng.range(0.4, 0.9); ctx.beginPath(); let x = rng() * FIELD.w, y = 140 + rng() * 520; ctx.moveTo(x, y); for (let k = 0; k < 4; k += 1) { x += rng.range(-40, 40); y += rng.range(20, 50); ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  } else if (b.motif === 'fronds') {
    for (let i = 0; i < 46; i += 1) { ctx.strokeStyle = hexA(b.accent, rng.range(0.3, 0.7)); ctx.lineWidth = 2; const x = rng() * FIELD.w, y = 170 + rng() * 500; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + rng.range(-8, 8), y - 18, x + rng.range(-12, 12), y - 30); ctx.stroke(); }
  } else if (b.motif === 'rime') {
    for (let i = 0; i < 30; i += 1) { ctx.fillStyle = hexA(b.accent, rng.range(0.12, 0.3)); const x = rng() * FIELD.w, y = 150 + rng() * 540, rr = rng.range(14, 50); ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.5, 0, 0, 7); ctx.fill(); }
  } else if (b.motif === 'ruins') {
    ctx.strokeStyle = hexA('#000', 0.25);
    for (let gx = 0; gx < FIELD.w; gx += 54) { ctx.beginPath(); ctx.moveTo(gx, 120); ctx.lineTo(gx, FIELD.h); ctx.stroke(); }
    for (let i = 0; i < 20; i += 1) { ctx.fillStyle = hexA(b.ground2, 0.9); const x = rng() * FIELD.w, y = 180 + rng() * 460, w = rng.range(18, 60), h = rng.range(20, 80); ctx.fillRect(x, y, w, h); ctx.strokeStyle = hexA(b.accent, 0.4); ctx.strokeRect(x, y, w, h); if (rng.chance(0.4)) { ctx.fillStyle = COL.amber; ctx.globalAlpha = 0.5; ctx.fillRect(x + 4, y + 6, 3, 3); ctx.globalAlpha = 1; } }
  } else { // boulders / craters
    for (let i = 0; i < 26; i += 1) { const x = rng() * FIELD.w, y = 150 + rng() * 540, rr = rng.range(8, 34); ctx.fillStyle = hexA('#000', 0.18); ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); ctx.fillStyle = hexA(b.accent, 0.22); ctx.beginPath(); ctx.arc(x - rr * 0.2, y - rr * 0.2, rr * 0.7, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}

function marker(ctx, state, site, s) {
  const def = SITES[site.id];
  const special = def.kind === 'fragment' || def.kind === 'beacon';
  const reveal = site.found || s.revealAll || special;
  const col = site.found ? COL.amber : special ? COL.gold : COL.cyan;
  ctx.save();
  if (!site.found) {
    const t = (state.clock * 4 + site.x) % 1;
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(state.clock * 6 + site.x);
    ctx.strokeStyle = hexA(col, 0.8); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(site.x, site.y, ROVER.reach, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // diamond marker
  ctx.beginPath(); ctx.moveTo(site.x, site.y - 11); ctx.lineTo(site.x + 10, site.y); ctx.lineTo(site.x, site.y + 11); ctx.lineTo(site.x - 10, site.y); ctx.closePath();
  ctx.fillStyle = site.found ? hexA(col, 0.9) : special ? hexA(col, 0.85) : hexA('#0b1626', 0.9);
  ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  const glyph = special ? '◈' : site.found ? '✓' : '?';
  text(ctx, glyph, site.x, site.y + 1, { size: 12, color: site.found || special ? '#06202a' : col, align: 'center', baseline: 'middle', weight: 700 });
  if (reveal) text(ctx, def.name, site.x, site.y + 26, { size: 12, color: col, align: 'center', weight: 600 });
  ctx.restore();
}

function drawLogPanel(ctx, state) {
  const px = 912, py = 118, pw = FIELD.w - px - 16, ph = FIELD.h - py - 16;
  panel(ctx, px, py, pw, ph, { fill: hexA('#0a1120', 0.9), glow: hexA(COL.amber, 0.1) });
  text(ctx, 'DISCOVERY LOG', px + 16, py + 28, { size: 16, color: COL.amber, weight: 700 });
  text(ctx, kindsSeen(state) + ' / ' + TOTAL_KINDS + ' kinds · ' + state.stats.finds + ' finds', px + pw - 16, py + 28, { size: 12, color: COL.dim, align: 'right' });
  ctx.strokeStyle = COL.line; ctx.beginPath(); ctx.moveTo(px + 14, py + 40); ctx.lineTo(px + pw - 14, py + 40); ctx.stroke();

  const entries = recentLog(state, 11);
  if (entries.length === 0) text(ctx, 'Nothing logged yet. Reach a marker.', px + 16, py + 70, { size: 13, color: COL.dim });
  let y = py + 60;
  for (const e of entries) {
    const art = e.kind === 'artifact' || e.kind === 'fragment' || e.kind === 'beacon';
    ctx.fillStyle = art ? COL.gold : COL.cyan; ctx.beginPath(); ctx.arc(px + 20, y + 4, 3, 0, 7); ctx.fill();
    text(ctx, e.name, px + 32, y + 8, { size: 13, color: art ? COL.gold : COL.ink, weight: art ? 700 : 500 });
    text(ctx, e.where + '  ·  Day ' + e.day, px + 32, y + 26, { size: 11, color: COL.dim });
    y += 40;
  }
}
