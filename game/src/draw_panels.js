// The full-screen and modal panels: the title (how to play, the route, the ship, the objective —
// the cover of the game), the event card with its choices, the station outfit deck where credits
// become range, the whole Discovery Log as a collection of 24 kinds, and the two endings — the
// beacon woken (win) or the ship lost (lose), each with the run in figures. Written so each reads
// at a glance, large and high-contrast, on a shrunken contact sheet.
import { FIELD, COL, RES_ORDER, PRICE } from './config.js';
import { drawStar, drawPlanet, drawShip, hexA } from './art.js';
import { text, panel, button, rrect, bar } from './ui.js';
import { RESOURCES, fraction } from './resources.js';
import { CATEGORIES, UPGRADES, upgradesIn } from './upgrades.js';
import { owns, canBuyUpgrade, costToFull } from './economy.js';
import { objectiveText } from './quest.js';
import { scoreBreakdown } from './score.js';
import { SITES } from './sites.js';
import { recentLog, kindsSeen, TOTAL_KINDS } from './discoverylog.js';
import { SYSTEMS } from './galaxy.js';
import { requireMet } from './world.js';

// ---------------- Title / cover ----------------

export function drawTitle(ctx, state, t) {
  // hero: Halcyon in the far dark, the Meridian inbound
  drawStar(ctx, 1150, 150, 12, '#d06a7a');
  drawPlanet(ctx, 1030, 470, 150, 'ruined', 'halcyon_world');
  drawShip(ctx, past(820, t), 360, 2.4, -0.5, 0.8);

  text(ctx, 'STELLAR DRIFT', 64, 150, { size: 66, color: COL.ink, weight: 800 });
  text(ctx, 'Chart the dark. Restore the beacon of Halcyon.', 68, 190, { size: 22, color: COL.cyan, weight: 500 });

  // objective + how-to
  panel(ctx, 56, 224, 560, 316, { glow: hexA(COL.cyan, 0.12) });
  text(ctx, 'YOUR VOYAGE', 80, 258, { size: 15, color: COL.amber, weight: 700 });
  text(ctx, 'The colony Halcyon fell silent in the far dark. Recover the three', 80, 286, { size: 15, color: COL.ink });
  text(ctx, 'beacon core fragments, carry them to Halcyon, and wake the beacon.', 80, 308, { size: 15, color: COL.ink });

  text(ctx, 'HOW TO PLAY', 80, 344, { size: 15, color: COL.amber, weight: 700 });
  const how = [
    'Jump between systems — distance burns fuel and days.',
    'Scan a world, land, drive the rover to its sites.',
    'Haul cargo & artifacts home to Tethys; sell, refit, reach farther.',
    'Six systems live or die on: fuel, air, hull, cargo, credits, morale.',
    'Win by waking the beacon. Lose if fuel, air or hull run out.',
  ];
  how.forEach((l, i) => { text(ctx, '‣', 80, 372 + i * 24, { size: 15, color: COL.cyan, weight: 700 }); text(ctx, l, 96, 372 + i * 24, { size: 14, color: COL.dim }); });

  // ship status (a resource figure on the cover)
  panel(ctx, 636, 300, 300, 240, { glow: hexA(COL.cyan, 0.1) });
  text(ctx, 'S.V. MERIDIAN', 656, 332, { size: 15, color: COL.ink, weight: 700 });
  text(ctx, 'survey scout · stock fit', 656, 352, { size: 12, color: COL.dim });
  RES_ORDER.forEach((k, i) => {
    const y = 372 + i * 26;
    text(ctx, RESOURCES[k].label, 656, y + 6, { size: 12, color: COL.dim });
    bar(ctx, 740, y, 150, 9, fraction(state, k), RESOURCES[k].color);
    text(ctx, Math.round(state.res[k]) + (RESOURCES[k].unit || ''), 916, y + 7, { size: 12, color: RESOURCES[k].color, align: 'right', weight: 700 });
  });

  // the route, a mini star chart across the foot
  text(ctx, 'THE ROUTE', 64, 596, { size: 13, color: COL.amber, weight: 700 });
  const y = 632;
  SYSTEMS.forEach((s, i) => {
    const x = 120 + i * ((FIELD.w - 240) / (SYSTEMS.length - 1));
    if (i > 0) { const px = 120 + (i - 1) * ((FIELD.w - 240) / (SYSTEMS.length - 1)); ctx.strokeStyle = hexA('#3a4a66', 0.6); ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px + 14, y); ctx.lineTo(x - 14, y); ctx.stroke(); ctx.setLineDash([]); }
    drawStar(ctx, x, y, 7, s.star.color);
    text(ctx, s.name, x, y + 30, { size: 13, color: i === 0 ? COL.cyan : i === SYSTEMS.length - 1 ? COL.gold : COL.dim, align: 'center', weight: 600 });
    const dots = Math.round(s.danger * 5);
    for (let k = 0; k < 5; k += 1) { ctx.fillStyle = k < dots ? COL.danger : '#2a3346'; ctx.beginPath(); ctx.arc(x - 12 + k * 6, y - 22, 2, 0, 7); ctx.fill(); }
  });

  const blink = 0.5 + 0.5 * Math.sin(t * 3);
  ctx.globalAlpha = blink;
  button(ctx, state, FIELD.w / 2 - 150, 676, 300, 40, 'BEGIN VOYAGE — SPACE', { action: 'start', kind: 'primary' });
  ctx.globalAlpha = 1;
}

function past(x0, t) { return x0 + Math.sin(t * 0.6) * 8; }

// ---------------- Event ----------------

export function drawEvent(ctx, state) {
  ctx.fillStyle = hexA('#05070f', 0.72); ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  const ev = state.event; if (!ev) return;
  const def = ev.def;
  const pw = 680, n = def.choices.length, ph = 240 + n * 58;
  const px = (FIELD.w - pw) / 2, py = (FIELD.h - ph) / 2;
  panel(ctx, px, py, pw, ph, { glow: hexA(COL.violet, 0.25) });
  text(ctx, 'EVENT', px + 28, py + 36, { size: 13, color: COL.violet, weight: 700 });
  text(ctx, def.title, px + 28, py + 70, { size: 30, color: COL.ink, weight: 700 });
  wrap(ctx, def.text, px + 28, py + 104, pw - 56, 20, { size: 16, color: COL.dim });

  let y = py + 150;
  def.choices.forEach((c, i) => {
    const ok = requireMet(state, c.require);
    button(ctx, state, px + 28, y, pw - 56, 46, c.label, { action: ok ? 'choice:' + i : '', disabled: !ok, key: String(i + 1), size: 16, kind: i === 0 ? 'primary' : 'ghost' });
    if (!ok) text(ctx, 'need more', px + pw - 48, y + 23, { size: 11, color: COL.danger, align: 'right', baseline: 'middle' });
    y += 58;
  });
}

// ---------------- Station outfit ----------------

export function drawHub(ctx, state) {
  text(ctx, 'TETHYS STATION', 40, 146, { size: 24, color: COL.ink, weight: 800 });
  text(ctx, 'Trade, refit, and reach farther. Credits: ' + Math.round(state.res.credits) + '¢', 40, 170, { size: 15, color: COL.gold, weight: 600 });

  // services (left)
  const sx = 40, sy = 196, sw = 360;
  panel(ctx, sx, sy, sw, 300);
  text(ctx, 'SERVICES', sx + 18, sy + 28, { size: 14, color: COL.amber, weight: 700 });
  svc(ctx, state, sx + 18, sy + 48, sw - 36, 'Sell cargo', state.res.cargo + ' held  →  +' + Math.round(state.res.cargo * PRICE.sell) + '¢', 'sell');
  svc(ctx, state, sx + 18, sy + 100, sw - 36, 'Refuel to full', costToFull(state, 'fuel', PRICE.fuel) + '¢', 'svc:fuel');
  svc(ctx, state, sx + 18, sy + 152, sw - 36, 'Oxygen to full', costToFull(state, 'o2', PRICE.o2) + '¢', 'svc:o2');
  svc(ctx, state, sx + 18, sy + 204, sw - 36, 'Repair hull', costToFull(state, 'hull', PRICE.hull) + '¢', 'svc:hull');

  // ship stats
  panel(ctx, sx, sy + 312, sw, 136);
  text(ctx, 'SHIP', sx + 18, sy + 340, { size: 14, color: COL.amber, weight: 700 });
  stat(ctx, sx + 18, sy + 366, 'Jump range', Math.round(state.mods.jumpRange) + ' ly');
  stat(ctx, sx + 18, sy + 390, 'Fuel capacity', Math.round(state.max.fuel));
  stat(ctx, sx + 190, sy + 366, 'Cargo hold', Math.round(state.max.cargo));
  stat(ctx, sx + 190, sy + 390, 'Fuel / jump', '×' + (1 / state.mods.engineEff).toFixed(2));

  // upgrades (right), three columns
  const ux = 420, uw = FIELD.w - ux - 24;
  const colW = (uw - 24) / 3;
  CATEGORIES.forEach((cat, ci) => {
    const cx = ux + ci * (colW + 12);
    text(ctx, cat.name.toUpperCase(), cx + 4, sy + 14, { size: 14, color: COL.cyan, weight: 700 });
    text(ctx, cat.blurb, cx + 4, sy + 32, { size: 11, color: COL.dim });
    const ids = upgradesIn(cat.id);
    ids.forEach((id, i) => {
      const u = UPGRADES[id];
      const cardY = sy + 46 + i * 136, cardH = 124;
      const bought = owns(state, id), can = canBuyUpgrade(state, id);
      panel(ctx, cx, cardY, colW, cardH, { fill: bought ? hexA(COL.good, 0.08) : COL.panel, stroke: bought ? hexA(COL.good, 0.5) : COL.line });
      text(ctx, u.name, cx + 12, cardY + 24, { size: 14, color: COL.ink, weight: 700 });
      wrap(ctx, u.desc, cx + 12, cardY + 46, colW - 24, 16, { size: 12, color: COL.dim });
      if (bought) text(ctx, '✓ FITTED', cx + 12, cardY + cardH - 16, { size: 13, color: COL.good, weight: 700 });
      else button(ctx, state, cx + 12, cardY + cardH - 38, colW - 24, 28, u.cost + '¢  FIT', { action: can ? 'buy:' + id : '', disabled: !can, kind: can ? 'primary' : 'ghost', size: 13 });
    });
  });

  button(ctx, state, 40, FIELD.h - 50, 200, 36, 'LAUNCH  →', { action: 'orbit', kind: 'primary', key: '↵' });
  button(ctx, state, 252, FIELD.h - 50, 160, 36, 'STAR MAP', { action: 'map', key: 'M' });
}

function svc(ctx, state, x, y, w, label, detail, action) {
  text(ctx, label, x, y + 14, { size: 14, color: COL.ink });
  text(ctx, detail, x, y + 32, { size: 12, color: COL.dim });
  button(ctx, state, x + w - 92, y + 2, 92, 30, 'BUY', { action, kind: 'ghost', size: 13 });
}

function stat(ctx, x, y, label, value) {
  text(ctx, label, x, y, { size: 12, color: COL.dim });
  text(ctx, String(value), x + 160, y, { size: 13, color: COL.ink, align: 'right', weight: 600 });
}

// ---------------- Discovery Log (full) ----------------

export function drawLog(ctx, state) {
  ctx.fillStyle = hexA('#05070f', 0.8); ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  const px = 80, py = 70, pw = FIELD.w - 160, ph = FIELD.h - 140;
  panel(ctx, px, py, pw, ph, { glow: hexA(COL.amber, 0.14) });
  text(ctx, 'DISCOVERY LOG', px + 28, py + 40, { size: 26, color: COL.amber, weight: 800 });
  text(ctx, kindsSeen(state) + ' of ' + TOTAL_KINDS + ' kinds found · ' + state.stats.finds + ' discoveries · ' + state.stats.artifacts + ' artifacts', px + pw - 28, py + 40, { size: 14, color: COL.dim, align: 'right' });

  // catalogue grid (lit = found)
  const ids = Object.keys(SITES);
  const cols = 4, cellW = (pw - 56) / cols;
  ids.forEach((id, i) => {
    const def = SITES[id];
    const cx = px + 28 + (i % cols) * cellW, cy = py + 72 + Math.floor(i / cols) * 34;
    const found = !!state.foundKinds[id];
    const special = def.kind === 'fragment' || def.kind === 'beacon' || def.kind === 'artifact';
    ctx.fillStyle = found ? (special ? COL.gold : COL.cyan) : '#273246';
    ctx.beginPath(); ctx.arc(cx + 4, cy, 4, 0, 7); ctx.fill();
    text(ctx, def.name, cx + 16, cy + 5, { size: 12.5, color: found ? (special ? COL.gold : COL.ink) : '#4a5566', weight: found ? 600 : 400 });
  });

  button(ctx, state, FIELD.w / 2 - 110, FIELD.h - 60, 220, 36, 'CLOSE LOG  (J)', { action: 'closelog', kind: 'ghost', key: 'J' });
}

// ---------------- Endings ----------------

export function drawWin(ctx, state) {
  drawPlanet(ctx, FIELD.w / 2, 300, 150, 'ruined', 'halcyon_world');
  drawStar(ctx, FIELD.w / 2, 300, 20, COL.gold);
  for (let i = 0; i < 18; i += 1) { const a = i / 18 * 7; ctx.strokeStyle = hexA(COL.gold, 0.25); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(FIELD.w / 2 + Math.cos(a) * 160, 300 + Math.sin(a) * 160); ctx.lineTo(FIELD.w / 2 + Math.cos(a) * 320, 300 + Math.sin(a) * 320); ctx.stroke(); }
  ending(ctx, state, 'THE HALCYON BEACON WAKES', COL.gold, 'The colony’s light reaches home. You charted the dark and brought it back.');
}

export function drawLose(ctx, state) {
  drawPlanet(ctx, FIELD.w / 2, 290, 120, 'cratered', 'lost');
  ending(ctx, state, 'LOST TO THE DARK', COL.danger, state.deathCause);
}

function ending(ctx, state, title, color, line) {
  ctx.fillStyle = hexA('#05070f', 0.55); ctx.fillRect(0, 0, FIELD.w, FIELD.h);
  text(ctx, title, FIELD.w / 2, 470, { size: 52, color, align: 'center', weight: 800 });
  wrap(ctx, line, FIELD.w / 2 - 340, 508, 680, 24, { size: 17, color: COL.dim, align: 'center', center: true });

  const score = state.score;
  text(ctx, 'FINAL SCORE', FIELD.w / 2, 556, { size: 14, color: COL.dim, align: 'center', weight: 700 });
  text(ctx, String(score), FIELD.w / 2, 596, { size: 44, color: COL.ink, align: 'center', weight: 800 });

  const rows = scoreBreakdown(state);
  const bw = 760, bx = (FIELD.w - bw) / 2, by = 616;
  rows.forEach((r, i) => {
    const cx = bx + (i % 3) * (bw / 3);
    const cy = by + Math.floor(i / 3) * 30;
    text(ctx, r[0], cx, cy, { size: 12, color: COL.dim });
    text(ctx, String(r[1]), cx + bw / 3 - 20, cy, { size: 13, color: COL.ink, align: 'right', weight: 600 });
  });

  button(ctx, state, FIELD.w / 2 - 150, 686, 300, 38, 'NEW VOYAGE — SPACE', { action: 'restart', kind: 'primary' });
}

// ---------------- helpers ----------------

function wrap(ctx, str, x, y, maxW, lh, opts) {
  const words = str.split(' ');
  let line = '', yy = y;
  const lines = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    ctx.font = (opts.size || 16) + 'px sans-serif';
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  for (const l of lines) { text(ctx, l, opts.center ? x + maxW / 2 : x, yy, { size: opts.size, color: opts.color, weight: opts.weight, align: opts.center ? 'center' : (opts.align || 'left') }); yy += lh; }
  return yy;
}
