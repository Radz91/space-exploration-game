// The Discovery Log: the running record of everything the voyage has turned up, in the order it was
// found. Each find is one line — what it was, where, and on what day — and the log is what the
// screenshots show filling as the run goes on. It also tracks which distinct kinds have been seen,
// so the ship's log reads "17 of 26 kinds" and rewards exploring widely, not just deeply.
import { SITES, TOTAL_SITE_KINDS } from './sites.js';
import { systemById } from './galaxy.js';

/** Record a find in the log and the kind tally. Applying its effects is world.applyGive's job. */
export function recordDiscovery(state, siteId, body) {
  const def = SITES[siteId];
  const sys = systemById(body.system);
  const entry = {
    siteId, name: def.name, blurb: def.blurb, kind: def.kind,
    where: body.name + ' · ' + sys.name, day: Math.round(state.clock),
    firstKind: !state.foundKinds[siteId],
  };
  state.log.push(entry);
  state.foundKinds[siteId] = true;
  state.stats.finds += 1;
  if (def.give && def.give.artifact) state.stats.artifacts += 1;
  return entry;
}

/** The most recent n entries, newest last (as the log panel scrolls them). */
export function recentLog(state, n) {
  return state.log.slice(Math.max(0, state.log.length - n));
}

export function kindsSeen(state) {
  return Object.keys(state.foundKinds).length;
}

export const TOTAL_KINDS = TOTAL_SITE_KINDS;
