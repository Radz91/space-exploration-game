// One number for a run, so a voyage can be compared with the last. It rewards what the game is
// about: finding things, hauling home rare artifacts, pushing into new systems, recovering the
// beacon fragments, and — far above all — restoring the beacon and winning. Credits add a little,
// so a well-run economy shows, but exploration is worth more than money.
import { SCORE } from './config.js';

export function computeScore(state) {
  const s = state.stats;
  let total = 0;
  total += s.finds * SCORE.perFind;
  total += s.artifacts * SCORE.perArtifact;
  total += s.systemsVisited * SCORE.perSystem;
  total += state.fragments * SCORE.perFragment;
  total += Math.floor(state.res.credits / SCORE.creditDiv);
  if (state.beaconRestored) total += SCORE.win;
  return Math.max(0, Math.round(total));
}

/** The lines a result screen shows beside the score: the run in figures. */
export function scoreBreakdown(state) {
  const s = state.stats;
  return [
    ['Systems charted', s.systemsVisited + ' / 5'],
    ['Worlds landed', s.bodiesLanded],
    ['Discoveries logged', s.finds],
    ['Rare artifacts', s.artifacts],
    ['Beacon fragments', state.fragments + ' / 3'],
    ['Days adrift', Math.round(state.clock)],
  ];
}
