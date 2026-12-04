// The star map: the whole voyage on one screen. Five systems strung left (home) to right (the far
// dark), a faint danger gradient deepening as you go, the known star-lanes, and — from where the
// ship sits now — the jumps actually in reach, each labelled with the fuel and days it would cost.
// Selecting a system opens its dossier and, when the drive can make it, a Jump button. This is
// where fuel and range become a route you have to choose. It reads as a navigator's chart.
import { FIELD, COL } from './config.js';
import { drawStar, drawShip, drawPlanet, hexA } from './art.js';
import { text, panel, button, rrect, pointerIn } from './ui.js';
import { SYSTEMS, systemById } from './galaxy.js';
import { distance, fuelFor, daysFor, canReach } from './travel.js';

const M = { x0: 95, y0: 150, x1: FIELD.w - 95, y1: FIELD.h - 60 };

function mapPos(sys) {
  return { x: M.x0 + (sys.x / 100) * (M.x1 - M.x0), y: M.y0 + (sys.y / 100) * (M.y1 - M.y0) };
}

export function drawStarmap(ctx, state, t) {
  // danger gradient wash
  const g = ctx.createLinearGradient(0, 0, FIELD.w, 0);
  g.addColorStop(0, hexA(COL.teal, 0.06));
  g.addColorStop(0.55, 'rgba(0,0,0,0)');
  g.addColorStop(1, hexA(COL.danger, 0.12));
  ctx.fillStyle = g; ctx.fillRect(0, 110, FIELD.w, FIELD.h - 110);
  text(ctx, 'STAR CHART', 24, 138, { size: 13, color: COL.dim, weight: 700 });
  text(ctx, 'SAFE', M.x0, FIELD.h - 30, { size: 12, color: hexA(COL.teal, 0.8), weight: 700 });
  text(ctx, 'THE DEEP', M.x1, FIELD.h - 30, { size: 12, color: hexA(COL.danger, 0.9), align: 'right', weight: 700 });

  const here = systemById(state.ship.system);
  const hp = mapPos(here);

  // lanes between near systems; reachable ones brighter, with cost labels
  for (let i = 0; i < SYSTEMS.length; i += 1) {
    for (let j = i + 1; j < SYSTEMS.length; j += 1) {
      const a = SYSTEMS[i], b = SYSTEMS[j];
      if (distance(a.id, b.id) > 42) continue;
      const pa = mapPos(a), pb = mapPos(b);
      ctx.strokeStyle = hexA('#2a3a52', 0.5); ctx.lineWidth = 1; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const s of SYSTEMS) {
    if (s.id === here.id) continue;
    const d = distance(here.id, s.id);
    if (d > state.mods.jumpRange) continue;
    const p = mapPos(s);
    const reach = canReach(state, s.id);
    ctx.strokeStyle = hexA(reach ? COL.cyan : COL.danger, reach ? 0.8 : 0.5);
    ctx.lineWidth = reach ? 2 : 1.5; ctx.setLineDash(reach ? [] : [3, 5]);
    ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.setLineDash([]);
    const mx = (hp.x + p.x) / 2, my = (hp.y + p.y) / 2;
    const label = fuelFor(state, d) + ' fuel · ' + Math.round(daysFor(d)) + 'd';
    const lw = label.length * 6.6 + 14;
    rrect(ctx, mx - lw / 2, my - 11, lw, 20, 10); ctx.fillStyle = hexA('#0a1322', 0.9); ctx.fill();
    ctx.strokeStyle = hexA(reach ? COL.cyan : COL.danger, 0.6); ctx.lineWidth = 1; ctx.stroke();
    text(ctx, label, mx, my, { size: 12, color: reach ? COL.cyan : COL.danger, align: 'center', baseline: 'middle', weight: 600 });
  }

  // systems
  for (const s of SYSTEMS) {
    const p = mapPos(s);
    const known = state.systems[s.id].charted;
    const sel = state.selSystem === s.id;
    // orbit rings + tiny planets
    ctx.strokeStyle = hexA('#3a4a66', 0.4); ctx.lineWidth = 1;
    for (let k = 0; k < s.bodies.length; k += 1) {
      const rr = 20 + k * 11;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, rr, rr * 0.5, 0, 0, 7); ctx.stroke();
      const ang = t * (0.2 + k * 0.05) + k * 2 + s.x;
      ctx.fillStyle = known ? COL.dim : '#3a4660';
      ctx.beginPath(); ctx.arc(p.x + Math.cos(ang) * rr, p.y + Math.sin(ang) * rr * 0.5, 2.3, 0, 7); ctx.fill();
    }
    drawStar(ctx, p.x, p.y, 7, known ? s.star.color : '#5a6480');
    if (sel) { ctx.strokeStyle = COL.cyan; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, 7); ctx.stroke(); state.hotspots.push({ x: p.x - 34, y: p.y - 34, w: 68, h: 68, action: 'orbit' }); }
    else state.hotspots.push({ x: p.x - 30, y: p.y - 30, w: 60, h: 60, action: 'sel:' + s.id });
    text(ctx, known ? s.name : '??? Unknown', p.x, p.y - 44, { size: 14, color: sel ? COL.ink : known ? COL.dim : '#5a6480', align: 'center', weight: sel ? 700 : 500 });
    // danger dots
    const dots = Math.round(s.danger * 5);
    for (let k = 0; k < 5; k += 1) { ctx.fillStyle = k < dots ? COL.danger : '#2a3346'; ctx.beginPath(); ctx.arc(p.x - 12 + k * 6, p.y + 48, 2, 0, 7); ctx.fill(); }
    if (s.hub) text(ctx, '⌂ ' + s.hub, p.x, p.y + 64, { size: 11, color: hexA(COL.cyan, 0.8), align: 'center' });
  }

  // the ship at current system
  drawShip(ctx, hp.x + 28, hp.y - 20, 1.1, -0.5, 0.3);

  drawSelPanel(ctx, state);
  text(ctx, 'Click a system or ← → to select · Enter = jump/orbit · the deeper you go, the richer and more dangerous', FIELD.w / 2, FIELD.h - 16, { size: 12, color: COL.dim, align: 'center' });
}

function drawSelPanel(ctx, state) {
  const s = systemById(state.selSystem);
  const known = state.systems[s.id].charted;
  const px = 24, py = 436, pw = 372, ph = 196;
  panel(ctx, px, py, pw, ph, { glow: hexA(COL.cyan, 0.15) });
  text(ctx, known ? s.name : 'Uncharted System', px + 18, py + 30, { size: 20, color: COL.ink, weight: 700 });
  text(ctx, s.star.kind + ' star', px + pw - 18, py + 30, { size: 13, color: s.star.color, align: 'right' });
  text(ctx, known ? s.blurb : 'No survey data. Chart a route to learn more.', px + 18, py + 54, { size: 13, color: COL.dim });

  if (known) {
    text(ctx, s.bodies.length + ' worlds:', px + 18, py + 84, { size: 13, color: COL.cyan, weight: 600 });
    text(ctx, s.bodies.map((b) => b.name).join('  ·  '), px + 18, py + 104, { size: 13, color: COL.dim });
  }

  const here = state.ship.system;
  if (s.id === here) {
    button(ctx, state, px + 18, py + ph - 46, pw - 36, 34, 'ENTER ORBIT  →', { action: 'orbit', kind: 'primary', key: '↵' });
  } else {
    const d = distance(here, s.id);
    const inRange = d <= state.mods.jumpRange;
    const reach = canReach(state, s.id);
    const label = reach ? 'JUMP  (' + fuelFor(state, d) + ' fuel · ' + Math.round(daysFor(d)) + ' days)'
      : inRange ? 'Not enough fuel (' + fuelFor(state, d) + ' needed)' : 'Out of range — fit a longer jump drive';
    button(ctx, state, px + 18, py + ph - 46, pw - 36, 34, label, { action: reach ? 'jump:' + s.id : '', kind: reach ? 'primary' : 'ghost', disabled: !reach, key: reach ? '↵' : '' });
  }
}

export { mapPos };
