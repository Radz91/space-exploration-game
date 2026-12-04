// The spine of the run: recover the three beacon core fragments scattered through the deep systems,
// carry them to Halcyon in the far dark, and wake the beacon. This file owns the objective line the
// HUD always shows, the hint of where the fragments read, and the two endings — the beacon restored
// (win) or the ship lost (handled in resources.deathCheck, surfaced here for the result screen).
import { systemById } from './galaxy.js';

/** The fragment-bearing systems, for a gentle hint in the objective. */
export const FRAGMENT_SYSTEMS = ['glacius', 'thornwilds', 'halcyon'];

/** The one line that tells the player what to do next, by how far the quest has come. */
export function objectiveText(state) {
  if (state.beaconRestored) return 'The Halcyon beacon shines again. You won the dark.';
  const f = state.fragments;
  if (f < 3) {
    const names = FRAGMENT_SYSTEMS.map((id) => systemById(id).name).join(', ');
    return 'Recover the beacon core — ' + f + '/3 fragments. They read from: ' + names + '.';
  }
  return 'Core whole. Reach Halcyon in the far dark and wake the beacon.';
}

/** A shorter objective for tight HUD space. */
export function objectiveShort(state) {
  if (state.beaconRestored) return 'BEACON RESTORED';
  if (state.fragments < 3) return 'Fragments ' + state.fragments + '/3';
  return 'Reach Halcyon — wake the beacon';
}

/** Try to wake the beacon: only the full core will do it. Returns true on the winning restore. */
export function tryRestoreBeacon(state) {
  if (state.fragments >= 3) {
    state.beaconRestored = true;
    state.result = 'win';
    return true;
  }
  return false;
}

/** How many more fragments are needed before the beacon will wake. */
export function fragmentsNeeded(state) {
  return Math.max(0, 3 - state.fragments);
}
