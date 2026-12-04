// The screenshot scenes behind ?shot=NAME. Each stages a real, valid game state from the run's seed
// — the same world, the same ship, the same panels the game draws in play — set to a telling moment:
// the title and its route, a mid-voyage star chart with a plotted jump, a surface discovery with the
// log filling, the station outfit deck, and the two endings. Nothing here draws; it only arranges
// state, so every screenshot is a true render of the game's own code, and the same seed repeats it.
import { enterSurface } from './surface.js';
import { recordDiscovery } from './discoverylog.js';
import { applyUpgradeEffect } from './economy.js';
import { computeScore } from './score.js';
import { SITES } from './sites.js';
import { UPGRADES } from './upgrades.js';

const ALIAS = { cover: 'title', discovery: 'surface', upgrade: 'outfit', outfitting: 'outfit', end: 'win', ending: 'win' };

export function stageShot(rawName, state) {
  const name = ALIAS[rawName] || rawName || 'title';
  state.pointer = { x: -999, y: -999 };
  if (name === 'title') { state.screen = 'title'; return; }
  if (name === 'starmap') return stageStarmap(state);
  if (name === 'surface') return stageSurface(state);
  if (name === 'outfit') return stageOutfit(state);
  if (name === 'win') return stageWin(state);
  if (name === 'lose') return stageLose(state);
  state.screen = name;
}

function own(state, id) { if (UPGRADES[id]) { state.upgradesOwned[id] = true; applyUpgradeEffect(state, UPGRADES[id].effect); } }
function chart(state, ids) { for (const id of ids) { state.systems[id].charted = true; state.systems[id].visited = true; } }
function logFinds(state, pairs) { for (const [sid, bid] of pairs) if (state.bodies[bid] && SITES[sid]) recordDiscovery(state, sid, state.bodies[bid]); }
function finish(state) { state.score = computeScore(state); if (state.score > state.best) state.best = state.score; }

function stageStarmap(state) {
  own(state, 'jump_drive'); own(state, 'fuel_tanks'); own(state, 'ion_thrusters'); own(state, 'cargo_hold'); own(state, 'deep_scanner');
  chart(state, ['kepler', 'cinder', 'glacius', 'thornwilds']);
  state.ship.system = 'glacius'; state.atHub = false;
  state.selSystem = 'thornwilds';
  state.selBody = 'sable';
  state.res = { fuel: 98, o2: 118, hull: 58, cargo: 14, credits: 162, morale: 64 };
  state.clock = 15.3;
  state.stats.systemsVisited = 3; state.stats.bodiesLanded = 5; state.stats.jumps = 7; state.stats.scans = 6;
  logFinds(state, [
    ['mineral_vein', 'keran'], ['crashed_probe', 'vell'], ['ancient_monolith', 'vell'], ['crystal_formation', 'pyrae'],
    ['derelict_freighter', 'ashfall'], ['geothermal_vent', 'dros'], ['ice_core', 'sable'], ['beacon_fragment_1', 'sable'],
    ['stasis_pod', 'mirren'], ['meteorite', 'fenn'], ['fuel_depot', 'ashfall'],
  ]);
  state.fragmentsHeld = { 1: true }; state.fragments = 1;
  state.screen = 'starmap';
  finish(state);
}

function stageSurface(state) {
  own(state, 'deep_scanner'); own(state, 'cargo_hold'); own(state, 'o2_recycler');
  chart(state, ['kepler', 'cinder', 'glacius']);
  state.ship.system = 'glacius';
  const body = state.bodies['sable'];
  body.biome = 'ice'; body.scanned = true;
  body.sites = [{ id: 'beacon_fragment_1', found: false }, { id: 'ancient_monolith', found: false }, { id: 'ice_core', found: false }, { id: 'crashed_probe', found: false }, { id: 'stasis_pod', found: false }];
  enterSurface(state, body);
  state.res = { fuel: 104, o2: 96, hull: 61, cargo: 12, credits: 148, morale: 68 };
  state.clock = 16.0;
  state.stats.systemsVisited = 3; state.stats.bodiesLanded = 5; state.stats.scans = 7;
  // find everything but the fragment, and log it; the fragment stays a glowing goal
  for (const m of state.surface.sites) {
    if (SITES[m.id].kind === 'fragment') continue;
    m.found = true; m.inst.found = true;
    recordDiscovery(state, m.id, body);
  }
  state.fragmentsHeld = {}; state.fragments = 0;
  const frag = state.surface.sites.find((m) => SITES[m.id].kind === 'fragment');
  const r = state.surface.rover;
  r.x = frag.x - 52; r.y = frag.y + 30; r.angle = Math.atan2(frag.y - r.y, frag.x - r.x); r.thrust = 0.8;
  state.surface.message = 'Ancient Monolith'; state.surface.messageT = 2.6; state.surface.pulse = 0.35;
  state.screen = 'surface';
  finish(state);
}

function stageOutfit(state) {
  own(state, 'ion_thrusters'); own(state, 'o2_recycler'); own(state, 'cargo_hold');
  chart(state, ['kepler', 'cinder', 'glacius']);
  state.ship.system = 'kepler'; state.atHub = true;
  state.res = { fuel: 68, o2: 92, hull: 60, cargo: 16, credits: 238, morale: 72 };
  state.clock = 12.4;
  state.stats.systemsVisited = 3; state.stats.bodiesLanded = 4; state.stats.scans = 5;
  logFinds(state, [
    ['mineral_vein', 'keran'], ['ancient_monolith', 'vell'], ['crystal_formation', 'pyrae'], ['derelict_freighter', 'ashfall'],
    ['ice_core', 'sable'], ['beacon_fragment_1', 'sable'], ['fossil_bed', 'dros'],
  ]);
  state.fragmentsHeld = { 1: true }; state.fragments = 1;
  state.screen = 'hub';
  finish(state);
}

function stageWin(state) {
  own(state, 'jump_drive'); own(state, 'fuel_tanks'); own(state, 'ion_thrusters'); own(state, 'o2_recycler'); own(state, 'rad_shielding'); own(state, 'mining_drill'); own(state, 'cargo_hold');
  chart(state, ['kepler', 'cinder', 'glacius', 'thornwilds', 'halcyon']);
  state.ship.system = 'halcyon';
  state.res = { fuel: 74, o2: 120, hull: 52, cargo: 8, credits: 184, morale: 88 };
  state.clock = 41.2;
  state.stats.systemsVisited = 5; state.stats.bodiesLanded = 12; state.stats.jumps = 19; state.stats.scans = 16;
  logFinds(state, [
    ['mineral_vein', 'keran'], ['ancient_monolith', 'vell'], ['crystal_formation', 'pyrae'], ['derelict_freighter', 'ashfall'],
    ['geothermal_vent', 'dros'], ['ice_core', 'sable'], ['beacon_fragment_1', 'sable'], ['stasis_pod', 'mirren'],
    ['fossil_bed', 'solace'], ['beacon_fragment_2', 'greel'], ['ai_shard', 'verdant'], ['alien_garden', 'verdant'],
    ['beacon_fragment_3', 'umbra'], ['obelisk', 'dim'], ['abandoned_outpost', 'halcyon_world'], ['supply_drop', 'halcyon_world'],
  ]);
  state.fragmentsHeld = { 1: true, 2: true, 3: true }; state.fragments = 3;
  state.beaconRestored = true; state.result = 'win';
  state.screen = 'win';
  finish(state);
}

function stageLose(state) {
  chart(state, ['kepler', 'cinder', 'glacius']);
  state.ship.system = 'glacius';
  state.res = { fuel: 0, o2: 28, hull: 12, cargo: 9, credits: 44, morale: 40 };
  state.clock = 22.8;
  state.stats.systemsVisited = 3; state.stats.bodiesLanded = 6; state.stats.jumps = 9; state.stats.scans = 8;
  logFinds(state, [
    ['mineral_vein', 'keran'], ['crashed_probe', 'vell'], ['crystal_formation', 'pyrae'], ['derelict_freighter', 'ashfall'],
    ['ice_core', 'sable'], ['beacon_fragment_1', 'sable'], ['stasis_pod', 'mirren'],
  ]);
  state.fragmentsHeld = { 1: true }; state.fragments = 1;
  state.result = 'lose';
  state.deathCause = 'Out of fuel — the Meridian drifted dark between the stars.';
  state.screen = 'lose';
  finish(state);
}
