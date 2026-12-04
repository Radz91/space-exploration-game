// The conductor. Every action the player takes passes through here: plotting a jump, scanning a
// world, landing, driving over a site, choosing an event's outcome. It spends and grants resources
// in one place (applyGive), decides what greets a jump (an event, scaled by danger, or the colony's
// own scripted echo), turns a reached site into a logged discovery, and after every action asks
// whether the run is won or lost. It holds no drawing and no input reading — only the rules of the
// voyage. The screen it leaves in state tells render.js what to paint next.
import { newGame, currentSystem } from './state.js';
import { applyDelta, deathCheck } from './resources.js';
import { applyJump, canReach } from './travel.js';
import { scanBody } from './scan.js';
import { enterSurface, stepSurface, surfaceCleared } from './surface.js';
import { recordDiscovery } from './discoverylog.js';
import { computeScore } from './score.js';
import { tryRestoreBeacon, fragmentsNeeded } from './quest.js';
import { EVENTS, randomEventIds } from './events.js';
import { SITES } from './sites.js';
import { SYSTEMS, systemById } from './galaxy.js';
import { sellCargo } from './economy.js';
import { toast, stepToasts } from './util.js';

export function startRun(seed, best = 0) {
  const s = newGame(seed);
  s.best = best;
  return s;
}

export function setScreen(state, screen) {
  if (state.screen !== 'event' && state.screen !== 'log') state.prevScreen = state.screen;
  state.screen = screen;
}

// ---- resource grants shared by sites and events ----

/** Apply a give-map: resource deltas (site gains scale with the mining yield) plus special flags. */
export function applyGive(state, give, opts = {}) {
  if (!give) return;
  const resKeys = ['fuel', 'o2', 'hull', 'cargo', 'credits', 'morale'];
  for (const k of resKeys) {
    if (!(k in give)) continue;
    let amt = give[k];
    if (opts.scaleYield && amt > 0 && (k === 'cargo' || k === 'credits' || k === 'o2')) amt = Math.round(amt * state.mods.yield);
    applyDelta(state, k, amt);
  }
  if (give.fragment) { state.fragmentsHeld[give.fragment] = true; state.fragments = Object.keys(state.fragmentsHeld).length; }
  if (give.chart) chartNext(state);
  if (give.revealHalcyon) { state.systems.halcyon.charted = true; toast(state, 'Halcyon route charted', 'find'); }
  if (give.reveal && state.surface) { state.surface.revealAll = true; }
  if (give.trade_sell) sellCargo(state, give.trade_sell);
}

/** Mark the nearest uncharted system as charted (a found chart's reward); a little coin if none left. */
function chartNext(state) {
  const here = systemById(state.ship.system);
  const uncharted = SYSTEMS.filter((s) => !state.systems[s.id].charted);
  if (uncharted.length === 0) { applyDelta(state, 'credits', 8); toast(state, 'Chart adds nothing new (+8¢)', 'info'); return; }
  uncharted.sort((a, b) => Math.hypot(a.x - here.x, a.y - here.y) - Math.hypot(b.x - here.x, b.y - here.y));
  state.systems[uncharted[0].id].charted = true;
  toast(state, 'Route charted: ' + uncharted[0].name, 'find');
}

// ---- jumping ----

export function jumpTo(state, targetId) {
  if (!canReach(state, targetId)) { toast(state, 'Out of range or out of fuel', 'bad'); return false; }
  const r = applyJump(state, targetId);
  const sys = systemById(targetId);
  toast(state, 'Arrived at ' + sys.name + '  (-' + r.fuel + ' fuel' + (r.hull ? ', -' + r.hull + ' hull' : '') + ')', r.hull ? 'bad' : 'info');
  if (endIfDead(state)) return true;
  if (!maybeScriptedEvent(state) && !maybeRandomEvent(state)) setScreen(state, 'orbit');
  return true;
}

/** The colony's beacon echoes once, the first time you reach a genuinely dangerous system. */
function maybeScriptedEvent(state) {
  const sys = systemById(state.ship.system);
  if (!state.firedOnce.beacon_echo && sys.danger >= 0.5 && state.fragments < 3) {
    state.firedOnce.beacon_echo = true;
    openEvent(state, 'beacon_echo', 'orbit');
    return true;
  }
  return false;
}

function maybeRandomEvent(state) {
  const sys = systemById(state.ship.system);
  const p = 0.26 + sys.danger * 0.4;
  if (state.rng() > p) return false;
  const bag = [];
  for (const id of randomEventIds()) {
    const def = EVENTS[id];
    if ((def.danger || 0) > sys.danger) continue;
    if (def.moraleBelow !== undefined && state.res.morale >= def.moraleBelow) continue;
    if (def.once && state.firedOnce[id]) continue;
    for (let i = 0; i < (def.weight || 1); i += 1) bag.push(id);
  }
  if (bag.length === 0) return false;
  openEvent(state, bag[Math.floor(state.rng() * bag.length)], 'orbit');
  return true;
}

// ---- events ----

export function openEvent(state, id, returnTo) {
  state.event = { id, def: EVENTS[id], returnTo: returnTo || 'orbit' };
  state.firedOnce[id] = true;
  setScreen(state, 'event');
}

export function requireMet(state, req) {
  if (!req) return true;
  if (req === 'credits30') return state.res.credits >= 30;
  if (req === 'credits20') return state.res.credits >= 20;
  if (req === 'cargo3') return state.res.cargo >= 3;
  if (req === 'cargo6') return state.res.cargo >= 6;
  return true;
}

export function resolveChoice(state, idx) {
  const ev = state.event;
  if (!ev) return;
  const c = ev.def.choices[idx];
  if (!c || !requireMet(state, c.require)) return;
  let give = c.give || {};
  let text = c.text || '';
  if (c.roll) {
    const win = state.rng() < c.roll.p;
    const branch = win ? c.roll.win : c.roll.lose;
    give = branch; text = branch.text || '';
  }
  applyGive(state, give);
  if (give.artifact) state.stats.artifacts += 1;
  if (text) toast(state, text, give.hull < 0 || give.morale < 0 ? 'bad' : 'find');
  const back = ev.returnTo;
  state.event = null;
  if (!endIfDead(state)) setScreen(state, back);
}

// ---- orbit / scan / land ----

export function scanSelected(state) {
  const body = state.bodies[state.selBody];
  scanBody(state, body);
  endIfDead(state);
}

export function landSelected(state) {
  const body = state.bodies[state.selBody];
  enterSurface(state, body);
  setScreen(state, 'surface');
  endIfDead(state);
}

export function takeOff(state) {
  state.surface = null;
  state.atHub = !!currentSystem(state).hub;   // a hub system is safe again once you're back in orbit
  setScreen(state, 'orbit');
  toast(state, 'Back in orbit', 'info');
}

// ---- surface discoveries ----

/** Turn a site the rover has reached into a logged discovery (or the winning beacon). */
export function reachSite(state, marker) {
  const def = SITES[marker.id];
  if (def.kind === 'beacon') {
    if (fragmentsNeeded(state) > 0) {
      marker.found = false; marker.inst.found = false;   // leave it for a later return
      toast(state, 'The beacon needs the full core — ' + fragmentsNeeded(state) + ' fragment(s) still missing', 'bad');
      return;
    }
    tryRestoreBeacon(state);
    finalize(state);
    toast(state, 'THE HALCYON BEACON WAKES', 'find');
    setScreen(state, 'win');
    return;
  }
  recordDiscovery(state, marker.id, state.bodies[state.surface.bodyId]);
  applyGive(state, def.give, { scaleYield: true });
  const label = def.kind === 'fragment' ? def.name + '  —  ' + state.fragments + '/3'
    : def.kind === 'artifact' ? 'Artifact: ' + def.name : 'Found: ' + def.name;
  toast(state, label, 'find');
  if (state.surface) { state.surface.message = def.name; state.surface.messageT = 3.0; }
}

// ---- per-frame update (only the surface simulates; everything else is turn-based) ----

export function update(state, dt, dir) {
  stepToasts(state, dt);
  if (state.screen === 'surface') {
    const reached = stepSurface(state, dt, dir.x, dir.y);
    for (const m of reached) reachSite(state, m);
    endIfDead(state);
  }
}

// ---- endings ----

export function endIfDead(state) {
  const d = deathCheck(state);
  if (d.dead && state.result === null) {
    state.result = 'lose';
    state.deathCause = d.cause;
    finalize(state);
    setScreen(state, 'lose');
    return true;
  }
  return false;
}

function finalize(state) {
  state.score = computeScore(state);
  if (state.score > state.best) state.best = state.score;
}

export { currentSystem };
