// The six resources the HUD shows and the whole game turns on, and the rules that bind them:
// how a change is clamped to its cap, when a resource runs out, and what ending that forces.
// fuel strands you, oxygen suffocates the crew, hull loss destroys the ship; cargo, credits and
// morale shape what you can do but never end the run on their own.
import { COL } from './config.js';

/** Each resource: its HUD label, bar colour, whether it has a cap, and whether hitting zero is fatal. */
export const RESOURCES = {
  fuel: { label: 'Fuel', color: COL.fuel, capped: true, fatal: true, unit: '' },
  o2: { label: 'Oxygen', color: COL.o2, capped: true, fatal: true, unit: '' },
  hull: { label: 'Hull', color: COL.hull, capped: true, fatal: true, unit: '' },
  cargo: { label: 'Cargo', color: COL.cargo, capped: true, fatal: false, unit: '' },
  credits: { label: 'Credits', color: COL.credit, capped: false, fatal: false, unit: '¢' },
  morale: { label: 'Morale', color: COL.morale, capped: true, fatal: false, unit: '' },
};

/** Add amount (may be negative) to a resource, clamped to [0, cap]; returns the amount actually applied. */
export function applyDelta(state, key, amount) {
  const before = state.res[key];
  const cap = RESOURCES[key].capped ? state.max[key] : Infinity;
  state.res[key] = Math.max(0, Math.min(cap, before + amount));
  return state.res[key] - before;
}

/** Apply a map of {key: delta} at once (what most events and actions return). */
export function applyAll(state, deltas) {
  const applied = {};
  for (const key in deltas) applied[key] = applyDelta(state, key, deltas[key]);
  return applied;
}

/** Fraction full, 0..1, for a bar (credits, uncapped, scale against a soft 400 for the bar only). */
export function fraction(state, key) {
  const cap = RESOURCES[key].capped ? state.max[key] : 400;
  return Math.max(0, Math.min(1, state.res[key] / cap));
}

/** Whether a fatal resource has run out, and the ending text if so. Checked after every action. */
export function deathCheck(state) {
  if (state.res.hull <= 0) return { dead: true, cause: 'Hull breach — the Meridian came apart in the dark.' };
  if (state.res.o2 <= 0) return { dead: true, cause: 'Life support failed — the crew ran out of air.' };
  if (state.res.fuel <= 0 && !canStillMove(state)) return { dead: true, cause: 'Out of fuel — the Meridian is adrift, too far from any port.' };
  return { dead: false, cause: '' };
}

/** Stranded only counts as fatal when no reachable port can refuel: at a hub you are safe at zero fuel. */
function canStillMove(state) {
  return state.atHub === true;
}

/** A resource is "low" (shown in warning colour, nudges morale) below a quarter of its cap. */
export function isLow(state, key) {
  return RESOURCES[key].capped && RESOURCES[key].fatal && fraction(state, key) < 0.25;
}
