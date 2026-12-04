// The whole run in one object, and the generator that grows it from a seed. newGame builds the
// fourteen worlds from the galaxy skeleton — each world's biome, hazard rating, resource richness
// and the hidden sites it holds — then sets the ship down at the home station with a stock fit and
// a full tank. Everything the rest of the game reads or changes lives here; nothing else keeps
// state. The same seed always grows the same run, which is what makes the screenshot scenes exact.
import { START, CAP0, JUMP_RANGE0 } from './config.js';
import { createRandom } from './random.js';
import { SYSTEMS, HOME_SYSTEM } from './galaxy.js';
import { pickBiome, biome as biomeDef } from './biomes.js';
import { SITES, sitesForBiome } from './sites.js';

/** The ship's fittable stats before any upgrade: their defaults, so a fresh ship is stock. */
function stockMods() {
  return { engineEff: 1, jumpRange: JUMP_RANGE0, o2drain: 1, moraleRegen: 0, hazardResist: 0, scanBonus: 0, scanO2: 1, yield: 1 };
}

/** Grow one world from its skeleton entry and the run's generator. */
function makeBody(skel, system, rng) {
  const biomeId = skel.isHalcyon ? 'ruined' : pickBiome(skel.hint, rng);
  const b = biomeDef(biomeId);
  const hazard = Math.min(1.4, system.danger * rng.range(0.55, 1.15) * b.hazard.bias + 0.05);
  const richness = Math.min(1, 0.25 + system.danger * 0.6 + rng.range(-0.15, 0.25));

  const siteIds = [];
  if (skel.fragment) siteIds.push('beacon_fragment_' + skel.fragment);
  if (skel.isHalcyon) siteIds.push('halcyon_beacon');
  const bag = sitesForBiome(biomeId);
  const extra = rng.int(2, 3) + (system.danger > 0.6 ? 1 : 0);
  let guard = 0;
  while (siteIds.length < extra + (skel.fragment || skel.isHalcyon ? 1 : 0) && bag.length && guard++ < 40) {
    const id = rng.pick(bag);
    if (!siteIds.includes(id)) siteIds.push(id);
  }

  return {
    id: skel.id, name: skel.name, system: system.id, blurb: skel.blurb,
    biome: biomeId, hazardLabel: b.hazard.label, hazard, richness,
    isHalcyon: !!skel.isHalcyon, fragment: skel.fragment || 0,
    scanned: false, landed: false,
    sites: siteIds.map((id) => ({ id, found: false })),
  };
}

export function newGame(seed) {
  const rng = createRandom(seed);
  const bodies = {};
  const systems = {};
  for (const sys of SYSTEMS) {
    systems[sys.id] = { id: sys.id, visited: sys.id === HOME_SYSTEM, charted: sys.id === HOME_SYSTEM };
    for (const skel of sys.bodies) bodies[skel.id] = makeBody(skel, sys, rng);
  }

  return {
    seed, rng,
    screen: 'title', prevScreen: 'starmap', result: null, deathCause: '',
    clock: 0,                                   // days elapsed
    res: { ...START },
    max: { ...CAP0 },
    mods: stockMods(),
    upgradesOwned: {},
    ship: { system: HOME_SYSTEM },
    atHub: true,                                // docked at a station (safe at zero fuel)
    systems, bodies,
    selSystem: HOME_SYSTEM,                      // star-map cursor
    selBody: SYSTEMS[0].bodies[0].id,            // orbit cursor
    surface: null,                               // set on landing
    event: null, eventQueue: [],
    firedOnce: {},                               // scripted once-events already seen
    log: [], foundKinds: {},                     // discovery log and the kinds seen
    fragments: 0, fragmentsHeld: {}, beaconRestored: false,
    stats: { jumps: 0, systemsVisited: 1, bodiesLanded: 0, scans: 0, finds: 0, artifacts: 0 },
    toasts: [],                                  // transient feedback lines
    hotspots: [], pointer: { x: -999, y: -999 }, // UI regions this frame, and the pointer in them
    score: 0, best: 0,
  };
}

/** The current system's skeleton (name, star, danger, bodies, hub). */
export function currentSystem(state) {
  return SYSTEMS.find((s) => s.id === state.ship.system);
}

/** How many distinct kinds of thing have been found, out of the catalogue. */
export function kindsFound(state) {
  return Object.keys(state.foundKinds).length;
}

export const TOTAL_KINDS = Object.keys(SITES).length;
