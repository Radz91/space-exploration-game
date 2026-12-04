// What a jump costs and whether you can make it. Fuel scales with distance and your engine's
// efficiency; a jump also takes days (oxygen breathed, morale drifting), and arriving anywhere but
// a station strips hull by the system's danger. This is where range becomes a decision: the stock
// drive reaches only the nearest system, and every world farther out wants a fuller tank, a
// thriftier burn or a longer jump drive before it is yours. applyJump moves the ship and spends
// the cost; world.js decides what greets you on the far side.
import { FUEL_PER_UNIT, DAYS_PER_UNIT, O2_PER_DAY, HAZARD_HULL, MORALE_DRIFT } from './config.js';
import { SYSTEMS, systemById, systemDistance } from './galaxy.js';
import { applyDelta } from './resources.js';

/** Map distance between two system ids. */
export function distance(aId, bId) {
  return systemDistance(systemById(aId), systemById(bId));
}

/** Fuel a jump of this distance would burn, with the ship's current engine efficiency. */
export function fuelFor(state, dist) {
  return Math.round((dist * FUEL_PER_UNIT) / state.mods.engineEff);
}

/** Days a jump of this distance takes. */
export function daysFor(dist) {
  return dist * DAYS_PER_UNIT;
}

/** Can the ship jump to this system now: in range of the drive and with fuel to spare. */
export function canReach(state, targetId) {
  if (targetId === state.ship.system) return false;
  const d = distance(state.ship.system, targetId);
  return d <= state.mods.jumpRange && state.res.fuel >= fuelFor(state, d);
}

/** Systems within jump-drive range of where the ship is now (ignoring fuel), nearest first. */
export function inRange(state) {
  const here = state.ship.system;
  return SYSTEMS
    .filter((s) => s.id !== here && distance(here, s.id) <= state.mods.jumpRange)
    .sort((a, b) => distance(here, a.id) - distance(here, b.id))
    .map((s) => s.id);
}

/** Move the ship to targetId and spend the jump's cost; returns what the jump cost and did. */
export function applyJump(state, targetId) {
  const sys = systemById(targetId);
  const dist = distance(state.ship.system, targetId);
  const fuel = fuelFor(state, dist);
  const days = daysFor(dist);

  applyDelta(state, 'fuel', -fuel);
  const o2 = -days * O2_PER_DAY * state.mods.o2drain;
  applyDelta(state, 'o2', o2);
  applyDelta(state, 'morale', days * (MORALE_DRIFT + state.mods.moraleRegen));
  state.clock += days;

  state.ship.system = targetId;
  state.atHub = !!sys.hub;
  state.selBody = sys.bodies[0].id;

  let hull = 0;
  if (!sys.hub) {
    hull = Math.round(sys.danger * HAZARD_HULL * (1 - state.mods.hazardResist) * state.rng.range(0.3, 1));
    applyDelta(state, 'hull', -hull);
  }

  const first = !state.systems[targetId].visited;
  state.systems[targetId].visited = true;
  state.systems[targetId].charted = true;
  state.stats.jumps += 1;
  if (first) state.stats.systemsVisited += 1;

  return { dist, fuel, days, o2: Math.round(o2), hull, first };
}
