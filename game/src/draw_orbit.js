// In-system orbit: the star and its worlds turning around it, and the dossier of whichever world is
// selected. Scan it (a little air, a little time) and it answers — biome, the hazard that rules it,
// how rich it is, how many sites are down there, and, with a deep scanner, what some of them are.
// Then land, jump back to the chart, or — at a station — dock. Deciding which world is worth the
// descent is the heart of a visit.
import { FIELD, COL } from './config.js';
import { drawStar, drawPlanet, hexA } from './art.js';
import { text, panel, button, rrect } from './ui.js';
import { currentSystem } from './state.js';
import { scanReadout } from './scan.js';
import { biome as biomeDef } from './biomes.js';
import { SITES } from './sites.js';

export function drawOrbit(ctx, state, t) {
  const sys = currentSystem(state);
  text(ctx, sys.name, 24, 140, { size: 22, color: COL.ink, weight: 700 });
  text(ctx, sys.blurb, 24, 164, { size: 13, color: COL.dim });

  const cx = 330, cy = 430;
  drawStar(ctx, cx, cy, 26, sys.star.color);
  text(ctx, sys.star.kind, cx, cy + 70, { size: 12, color: COL.dim, align: 'center' });

  sys.bodies.forEach((skel, i) => {
    const body = state.bodies[skel.id];
    const orbit = 120 + i * 92;
    ctx.strokeStyle = hexA('#3a4a66', 0.4); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, cy, orbit, orbit * 0.62, 0, 0, 7); ctx.stroke();
    const ang = t * (0.25 - i * 0.05) + i * 2.1;
    const bx = cx + Math.cos(ang) * orbit, by = cy + Math.sin(ang) * orbit * 0.62;
    const sel = state.selBody === skel.id;
    drawPlanet(ctx, bx, by, sel ? 26 : 18, body.biome, body.id);
    if (body.fragment && body.scanned) { text(ctx, '◈', bx, by - 34, { size: 16, color: COL.gold, align: 'center' }); }
    if (sel) { ctx.strokeStyle = COL.cyan; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 36, 0, 7); ctx.stroke(); }
    text(ctx, body.name, bx, by + (sel ? 44 : 32), { size: sel ? 14 : 12, color: sel ? COL.ink : COL.dim, align: 'center', weight: sel ? 700 : 400 });
    state.hotspots.push({ x: bx - 30, y: by - 30, w: 60, h: 60, action: 'selbody:' + skel.id });
  });

  drawBodyPanel(ctx, state);

  // action row
  const body = state.bodies[state.selBody];
  const bx = 24, by = FIELD.h - 56, bw = 150, gap = 12;
  button(ctx, state, bx, by, bw, 38, body.scanned ? 'Scanned' : 'SCAN', { action: body.scanned ? '' : 'scan', disabled: body.scanned, key: 'S' });
  button(ctx, state, bx + (bw + gap), by, bw, 38, 'LAND  ↓', { action: 'land', kind: 'primary', key: 'L' });
  button(ctx, state, bx + (bw + gap) * 2, by, bw, 38, 'STAR MAP', { action: 'map', key: 'M' });
  if (sys.hub) button(ctx, state, bx + (bw + gap) * 3, by, bw + 20, 38, '⌂ DOCK AT STATION', { action: 'hub', kind: 'primary', key: 'D' });
}

function drawBodyPanel(ctx, state) {
  const body = state.bodies[state.selBody];
  const px = 760, py = 150, pw = FIELD.w - px - 24, ph = 456;
  panel(ctx, px, py, pw, ph, { glow: hexA(COL.cyan, 0.12) });
  drawPlanet(ctx, px + 70, py + 74, 44, body.biome, body.id);
  text(ctx, body.name, px + 140, py + 54, { size: 22, color: COL.ink, weight: 700 });
  text(ctx, body.blurb, px + 140, py + 80, { size: 13, color: COL.dim });
  if (body.fragment) text(ctx, '◈ A beacon fragment reads from here', px + 140, py + 104, { size: 13, color: COL.gold, weight: 600 });

  const y0 = py + 150;
  if (!body.scanned) {
    text(ctx, 'UNSCANNED', px + 24, y0, { size: 14, color: COL.amber, weight: 700 });
    text(ctx, 'Run a scan to reveal its biome, hazards, richness and sites.', px + 24, y0 + 26, { size: 13, color: COL.dim });
    text(ctx, 'You can land unscanned — but you go in blind.', px + 24, y0 + 46, { size: 13, color: COL.dim });
  } else {
    const rd = scanReadout(state, body);
    const b = biomeDef(body.biome);
    row(ctx, px + 24, y0, 'Biome', rd.biome, b.accent);
    row(ctx, px + 24, y0 + 30, 'Hazard', rd.hazardLevel + ' · ' + rd.hazardLabel, rd.hazardLevel === 'Severe' ? COL.danger : COL.ink);
    row(ctx, px + 24, y0 + 60, 'Resources', rd.richness + ' · ' + b.resource.label, COL.good);
    row(ctx, px + 24, y0 + 90, 'Sites detected', String(rd.sites), COL.cyan);
    if (rd.preview.length) {
      text(ctx, 'Reads:', px + 24, y0 + 124, { size: 13, color: COL.dim });
      text(ctx, rd.preview.map((id) => SITES[id].name).join(', '), px + 90, y0 + 124, { size: 13, color: COL.amber });
    }
    const found = body.sites.filter((s) => s.found).length;
    text(ctx, found + ' / ' + body.sites.length + ' sites explored here', px + 24, y0 + 158, { size: 12, color: COL.dim });
  }
}

function row(ctx, x, y, label, value, color) {
  text(ctx, label, x, y, { size: 13, color: COL.dim });
  text(ctx, value, x + 150, y, { size: 15, color: color || COL.ink, weight: 600 });
}
