// Boot, the one loop, and the bridge from input to action. The loop reads the pointer and the one-
// shot keys and clicks, lets world.js advance the only screen that simulates in real time (the
// surface), and paints. handleKey reads the current screen and turns a press into an action;
// handleClick turns a click on a registered hotspot into the same action; handleAction is the one
// place every verb lives. ?seed=N fixes the run; ?shot=NAME stages a scene, paints it and raises
// window.__shotReady (and __shotDataURL) for a screenshot, instead of running the loop.
import { SAVE_KEY } from './config.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { startRun, setScreen, jumpTo, scanSelected, landSelected, takeOff, resolveChoice, update } from './world.js';
import { sellCargo, refuel, buyAir, repairHull, buyUpgrade } from './economy.js';
import { surfacePulse } from './surface.js';
import { SYSTEMS, systemById } from './galaxy.js';
import { canReach } from './travel.js';
import { currentSystem } from './state.js';
import { objectiveShort } from './quest.js';
import { stageShot } from './shots.js';

const SHOT_TIME = 3.2;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function readBest() { try { return parseInt(localStorage.getItem(SAVE_KEY) || '0', 10) || 0; } catch { return 0; } }
function saveBest(v) { try { localStorage.setItem(SAVE_KEY, String(v)); } catch { /* storage off */ } }

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1e9);

let state = startRun(seed, readBest());
let savedBest = state.best;

// ---- screenshot mode: stage a scene, paint it, signal ready ----
if (shot) {
  canvas.width = 1280; canvas.height = 720; renderer.resize();
  stageShot(shot, state);
  state.pointer = { x: -999, y: -999 };
  let painted = 0;
  const paint = () => {
    renderer.draw(state, SHOT_TIME);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else { try { window.__shotDataURL = canvas.toDataURL('image/jpeg', 0.9); } catch (e) { /* tainted? never, all local */ } window.__shotReady = true; }
  };
  requestAnimationFrame(paint);
} else {
  runGame();
}

function runGame() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const fit = () => { canvas.width = Math.round(window.innerWidth * dpr); canvas.height = Math.round(window.innerHeight * dpr); renderer.resize(); };
  fit();
  window.addEventListener('resize', fit);
  const input = createInput(canvas, renderer);
  let last = performance.now(), time = 0, saidScreen = '';

  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1); last = now; time += dt;
    state.pointer = input.pointer;
    for (const code of input.drainKeys()) handleKey(input, code);
    for (const c of input.drainClicks()) handleClick(c);
    const dir = state.screen === 'surface' ? input.direction() : { x: 0, y: 0 };
    update(state, dt, dir);
    if (state.best > savedBest) { savedBest = state.best; saveBest(savedBest); }
    if (state.screen !== saidScreen) { saidScreen = state.screen; announce(); }
    renderer.draw(state, time);
  };
  requestAnimationFrame(frame);
}

function announce() {
  status.textContent = 'Stellar Drift — ' + state.screen + '. ' + objectiveShort(state) + '.';
}

function handleClick(c) {
  for (let i = state.hotspots.length - 1; i >= 0; i -= 1) {
    const h = state.hotspots[i];
    if (c.x >= h.x && c.x <= h.x + h.w && c.y >= h.y && c.y <= h.y + h.h) { handleAction(h.action); return; }
  }
}

function handleKey(input, code) {
  const s = state.screen;
  if (s === 'title') { if (code === 'Space' || code === 'Enter') handleAction('start'); return; }
  if (s === 'win' || s === 'lose') { if (code === 'Space' || code === 'Enter') handleAction('restart'); return; }
  if (s === 'event') { const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[code]; if (n != null && state.event && state.event.def.choices[n]) handleAction('choice:' + n); return; }
  if (code === 'KeyJ') { if (s === 'log') handleAction('closelog'); else if (s === 'starmap' || s === 'orbit' || s === 'surface' || s === 'hub') handleAction('openlog'); return; }
  if (s === 'log') { if (code === 'Space' || code === 'Enter' || code === 'Escape') handleAction('closelog'); return; }
  if (s === 'starmap') {
    if (code === 'Enter' || code === 'Space') { if (state.selSystem === state.ship.system) handleAction('orbit'); else if (canReach(state, state.selSystem)) handleAction('jump:' + state.selSystem); }
    else if (code.startsWith('Arrow')) cycleSystem(code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : 1);
    return;
  }
  if (s === 'orbit') {
    if (code === 'KeyS') handleAction('scan');
    else if (code === 'KeyL' || code === 'Enter') handleAction('land');
    else if (code === 'KeyM') handleAction('map');
    else if (code === 'KeyD') { if (currentSystem(state).hub) handleAction('hub'); }
    else if (code === 'Tab' || code === 'ArrowRight' || code === 'ArrowDown') cycleBody(1);
    else if (code === 'ArrowLeft' || code === 'ArrowUp') cycleBody(-1);
    return;
  }
  if (s === 'surface') { if (code === 'KeyT') handleAction('takeoff'); else if (code === 'Space') surfacePulse(state); return; }
  if (s === 'hub') { if (code === 'KeyM') handleAction('map'); else if (code === 'Enter') handleAction('orbit'); }
}

function cycleSystem(d) {
  const idx = SYSTEMS.findIndex((x) => x.id === state.selSystem);
  state.selSystem = SYSTEMS[(idx + d + SYSTEMS.length) % SYSTEMS.length].id;
}
function cycleBody(d) {
  const bodies = currentSystem(state).bodies;
  const idx = bodies.findIndex((b) => b.id === state.selBody);
  state.selBody = bodies[(idx + d + bodies.length) % bodies.length].id;
}

function handleAction(a) {
  if (!a) return;
  const c = a.indexOf(':');
  const cmd = c === -1 ? a : a.slice(0, c);
  const arg = c === -1 ? '' : a.slice(c + 1);
  switch (cmd) {
    case 'start': setScreen(state, 'starmap'); state.selSystem = state.ship.system; break;
    case 'restart': saveBest(state.best); state = startRun(Math.floor(Math.random() * 1e9), state.best); savedBest = state.best; break;
    case 'sel': state.selSystem = arg; break;
    case 'orbit': setScreen(state, 'orbit'); break;
    case 'map': setScreen(state, 'starmap'); state.selSystem = state.ship.system; break;
    case 'jump': jumpTo(state, arg); break;
    case 'scan': scanSelected(state); break;
    case 'selbody': state.selBody = arg; break;
    case 'land': landSelected(state); break;
    case 'takeoff': takeOff(state); break;
    case 'hub': setScreen(state, 'hub'); break;
    case 'sell': sellCargo(state); break;
    case 'svc': if (arg === 'fuel') refuel(state); else if (arg === 'o2') buyAir(state); else if (arg === 'hull') repairHull(state); break;
    case 'buy': buyUpgrade(state, arg); break;
    case 'choice': resolveChoice(state, parseInt(arg, 10)); break;
    case 'openlog': setScreen(state, 'log'); break;
    case 'closelog': setScreen(state, state.prevScreen); break;
    default: break;
  }
}
