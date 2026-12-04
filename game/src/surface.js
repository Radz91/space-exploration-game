// Boots on the ground. Landing lays the world's hidden sites out across a fixed arena and drops the
// rover in; from then on you drive — thrust and drift, not teleport — toward the markers, breathing
// suit oxygen the whole time. Roll within reach of a site and it is found. The layout is seeded by
// the world and the run, so a screenshot of a surface is always the same surface. stepSurface moves
// the rover and returns the sites newly reached this step; world.js turns each into a discovery.
import { FIELD, ROVER, O2_PER_SURF_SEC } from './config.js';
import { hashRandom } from './random.js';
import { applyDelta } from './resources.js';

const ARENA = { x0: 70, y0: 170, x1: 892, y1: FIELD.h - 54 };  // right of x1 is the log panel
const ACCEL = 1150;    // how hard the rover accelerates toward the stick
const FRICTION = 3.0;  // drag; low enough that the rover coasts and drifts
const MAXSPD = ROVER.speed * 1.7;

/** Scatter a world's sites across the arena, far enough apart to drive between, seeded for repeat. */
function layoutSites(state, body) {
  const rng = hashRandom(body.id + ':' + state.seed);
  const start = { x: (ARENA.x0 + ARENA.x1) / 2, y: ARENA.y1 - 40 };
  const placed = [];
  for (const s of body.sites) {
    let best = null; let bestD = -1;
    for (let tries = 0; tries < 24; tries += 1) {
      const p = { x: rng.range(ARENA.x0 + 60, ARENA.x1 - 60), y: rng.range(ARENA.y0 + 50, ARENA.y1 - 90) };
      let d = Math.hypot(p.x - start.x, p.y - start.y);
      for (const q of placed) d = Math.min(d, Math.hypot(p.x - q.x, p.y - q.y));
      if (d > bestD) { bestD = d; best = p; }
      if (bestD > 190) break;
    }
    placed.push({ id: s.id, x: best.x, y: best.y, found: s.found, inst: s });
  }
  return { start, placed };
}

export function enterSurface(state, body) {
  const { start, placed } = layoutSites(state, body);
  if (!body.landed) state.stats.bodiesLanded += 1;
  body.landed = true;
  state.atHub = false;                  // on the ground, not docked at a station
  applyDelta(state, 'o2', -3);          // the descent itself costs a little air
  state.clock += 0.2;
  state.surface = {
    bodyId: body.id, biome: body.biome,
    rover: { x: start.x, y: start.y, vx: 0, vy: 0, angle: -Math.PI / 2, thrust: 0 },
    sites: placed, pulse: 0, arena: ARENA,
    message: null, messageT: 0,
  };
}

/** Advance the rover by dt under a direction vector (dx,dy in -1..1). Returns newly reached sites. */
export function stepSurface(state, dt, dx, dy) {
  const s = state.surface;
  if (!s) return [];
  const r = s.rover;
  const mag = Math.hypot(dx, dy) || 1;
  r.vx += (dx / mag) * ACCEL * dt * (dx || dy ? 1 : 0);
  r.vy += (dy / mag) * ACCEL * dt * (dx || dy ? 1 : 0);
  const fr = Math.exp(-FRICTION * dt);
  r.vx *= fr; r.vy *= fr;
  const spd = Math.hypot(r.vx, r.vy);
  if (spd > MAXSPD) { r.vx = (r.vx / spd) * MAXSPD; r.vy = (r.vy / spd) * MAXSPD; }
  r.thrust = (dx || dy) ? Math.min(1, r.thrust + dt * 5) : Math.max(0, r.thrust - dt * 4);
  if (spd > 6) r.angle = Math.atan2(r.vy, r.vx);
  r.x += r.vx * dt; r.y += r.vy * dt;
  if (r.x < s.arena.x0) { r.x = s.arena.x0; r.vx = 0; }
  if (r.x > s.arena.x1) { r.x = s.arena.x1; r.vx = 0; }
  if (r.y < s.arena.y0) { r.y = s.arena.y0; r.vy = 0; }
  if (r.y > s.arena.y1) { r.y = s.arena.y1; r.vy = 0; }

  applyDelta(state, 'o2', -O2_PER_SURF_SEC * state.mods.o2drain * dt);
  state.clock += dt * 0.02;
  s.pulse = Math.max(0, s.pulse - dt);

  const reached = [];
  for (const site of s.sites) {
    if (site.found) continue;
    if (Math.hypot(r.x - site.x, r.y - site.y) <= ROVER.reach + ROVER.radius) {
      site.found = true; site.inst.found = true;
      reached.push(site);
    }
  }
  if (s.messageT > 0) s.messageT -= dt;
  return reached;
}

/** Fire the scan pulse (a ring that reveals nearby site kinds); cosmetic + reveals ids near it. */
export function surfacePulse(state) {
  if (state.surface) state.surface.pulse = 1.0;
}

/** Whether every site on this surface has been found (nudge to take off). */
export function surfaceCleared(state) {
  return state.surface && state.surface.sites.every((s) => s.found);
}

export { ARENA };
